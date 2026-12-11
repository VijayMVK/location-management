import {
	ChangeDetectionStrategy,
	Component,
	DestroyRef,
	effect,
	HostBinding,
	inject,
	input,
	output,
	ViewEncapsulation,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { Button } from '@avolta-ag/ng-library/components/button';
import { Datepicker, FormField } from '@avolta-ag/ng-library/components/form-field';
import {
	GridBodyCell,
	GridBodyRow,
	GridFieldType,
	GridModule,
	IGridColumn,
} from '@avolta-ag/ng-library/components/grid';
import { Icon } from '@avolta-ag/ng-library/components/icon';
import { Switch } from '@avolta-ag/ng-library/components/switch';
import dayjs from 'dayjs/esm';
import utc from 'dayjs/esm/plugin/utc';
import { map, merge, startWith, Subject } from 'rxjs';
import {
	AIRPORT_OPERATING_HOURS_VALUE,
	IS_24_HOURS_NO_VALUE,
	IS_24_HOURS_YES_VALUE,
	Is24HoursValue,
} from 'app/shared/constants/binary-options.constants';
import { LocationWorkingDay } from '../../../models';

dayjs.extend(utc);

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

type Weekday = (typeof WEEKDAYS)[number];

interface WeekTimeSettingRow {
	id: Weekday;
	dayName: Weekday;
	nextDay: boolean;
	open: FormControl<boolean>;
	fromTime: FormControl<Date | null>;
	toTime: FormControl<Date | null>;
}

@Component({
	selector: 'app-week-time-setting',
	standalone: true,
	imports: [
		ReactiveFormsModule,
		FormField,
		GridModule,
		GridBodyRow,
		GridBodyCell,
		Switch,
		Datepicker,
		MatIconModule,
		Icon,
		Button,
	],
	templateUrl: './week-time-setting.component.html',
	styleUrl: './week-time-setting.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class WeekTimeSettingComponent {
	@HostBinding('class') readonly hostClass = 'week-time-setting';
	readonly disabled = input(false);
	readonly is24HoursValue = input<Is24HoursValue>(IS_24_HOURS_NO_VALUE);
	readonly is24HoursValueChange = output<Is24HoursValue>();
	readonly locationWorkingDays = input<LocationWorkingDay[] | null>(null);
	readonly workingDaysChange = output<LocationWorkingDay[]>();
	readonly workingDaysEdited = output<void>();
	readonly open247Control = new FormControl(false, { nonNullable: true });
	readonly airportHoursControl = new FormControl(false, { nonNullable: true });
	readonly unifiedHoursControl = new FormControl(false, { nonNullable: true });
	readonly unifiedHoursEnabled = toSignal(this.unifiedHoursControl.valueChanges, {
		initialValue: this.unifiedHoursControl.value,
	});
	readonly unifiedFromTime = new FormControl<Date | null>(this.createTime(9), Validators.required);
	readonly unifiedToTime = new FormControl<Date | null>(this.createTime(17), Validators.required);
	private readonly destroyRef = inject(DestroyRef);
	private readonly scheduleChanges = new Subject<void>();

	readonly columns: IGridColumn<WeekTimeSettingRow>[] = [
		{
			field: 'dayName',
			name: 'Name of the day',
			width: '156px',
			fieldType: GridFieldType.String,
			hideable: false,
		},
		{
			field: 'open',
			name: 'Closed/Open',
			width: '156px',
			fieldType: GridFieldType.Boolean,
			hideable: false,
		},
		{
			field: 'fromTime',
			name: 'From Time',
			width: '156px',
			fieldType: GridFieldType.String,
			hideable: false,
		},
		{
			field: 'toTime',
			name: 'To Time',
			width: '156px',
			fieldType: GridFieldType.String,
			hideable: false,
		},
	];

	readonly rows: WeekTimeSettingRow[] = WEEKDAYS.map((dayName, index) => {
		const isOpen = index < 5;
		const row: WeekTimeSettingRow = {
			id: dayName,
			dayName,
			nextDay: false,
			open: new FormControl(isOpen, { nonNullable: true }),
			fromTime: new FormControl<Date | null>(this.createTime(9), Validators.required),
			toTime: new FormControl<Date | null>(this.createTime(17), Validators.required),
		};

		if (!isOpen) {
			row.fromTime.disable({ emitEvent: false });
			row.toTime.disable({ emitEvent: false });
		}

		return row;
	});

	readonly totalWeeklyMinutes = toSignal(
		this.scheduleChanges.pipe(
			startWith(null),
			map(() => this.calculateWeeklyMinutes()),
		),
		{ initialValue: this.calculateWeeklyMinutes() },
	);

	constructor() {
		effect(
			() => {
				const value = this.is24HoursValue();
				this.open247Control.setValue(value === IS_24_HOURS_YES_VALUE, { emitEvent: false });
				this.airportHoursControl.setValue(value === AIRPORT_OPERATING_HOURS_VALUE, {
					emitEvent: false,
				});
			},
			{ allowSignalWrites: true },
		);
		this.open247Control.valueChanges
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(checked => {
				if (checked) {
					this.airportHoursControl.setValue(false, { emitEvent: false });
					this.is24HoursValueChange.emit(IS_24_HOURS_YES_VALUE);
				} else {
					this.is24HoursValueChange.emit(
						this.airportHoursControl.value
							? AIRPORT_OPERATING_HOURS_VALUE
							: IS_24_HOURS_NO_VALUE,
					);
				}
			});
		this.airportHoursControl.valueChanges
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(checked => {
				if (checked) {
					this.open247Control.setValue(false, { emitEvent: false });
					this.is24HoursValueChange.emit(AIRPORT_OPERATING_HOURS_VALUE);
				} else {
					this.is24HoursValueChange.emit(
						this.open247Control.value ? IS_24_HOURS_YES_VALUE : IS_24_HOURS_NO_VALUE,
					);
				}
			});
		effect(
			() => {
				const savedWorkingDays = this.locationWorkingDays();
				if (savedWorkingDays !== null) {
					this.restoreWorkingDays(savedWorkingDays);
				}
				this.emitWorkingDays();
			},
			{ allowSignalWrites: true },
		);
		effect(
			() => {
				const disabled = this.disabled();
				if (disabled) {
					this.unifiedHoursControl.disable({ emitEvent: false });
					this.disableUnifiedTimeInputs();
				} else {
					this.unifiedHoursControl.enable({ emitEvent: false });
					if (this.unifiedHoursEnabled()) {
						this.enableUnifiedTimeInputs();
					} else {
						this.disableUnifiedTimeInputs();
					}
				}
				this.rows.forEach(row => this.setRowAvailability(row, disabled));
			},
			{ allowSignalWrites: true },
		);

		this.disableUnifiedTimeInputs();

		this.unifiedHoursControl.valueChanges
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(enabled => this.onUnifiedHoursChange(enabled));
		for (const row of this.rows) {
			row.open.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
				this.setRowAvailability(row, this.disabled());
				this.emitWorkingDays(true);
			});
			merge(row.fromTime.valueChanges, row.toTime.valueChanges)
				.pipe(takeUntilDestroyed(this.destroyRef))
				.subscribe(() => this.emitWorkingDays(true));
		}
	}

	/** Opens a unified-hours draft without changing the schedule. */
	startUnifyingHours(): void {
		this.unifiedHoursControl.setValue(true);
	}

	/** Discards the unified-hours draft and restores daily editing. */
	cancelUnifiedHours(): void {
		this.unifiedHoursControl.setValue(false);
	}

	/** Applies the draft hours to every day and closes unified editing. */
	confirmUnifiedHours(): void {
		if (
			!this.unifiedHoursControl.value ||
			this.disabled() ||
			this.unifiedFromTime.invalid ||
			this.unifiedToTime.invalid
		) {
			return;
		}
		this.applyUnifiedHours();
		this.cancelUnifiedHours();
	}

	private onUnifiedHoursChange(enabled: boolean): void {
		if (enabled) {
			const firstOpenRow = this.rows.find(row => row.open.value);
			this.unifiedFromTime.setValue(firstOpenRow?.fromTime.value ?? this.createTime(9), {
				emitEvent: false,
			});
			this.unifiedToTime.setValue(firstOpenRow?.toTime.value ?? this.createTime(17), {
				emitEvent: false,
			});
		}
		if (enabled && !this.disabled()) {
			this.enableUnifiedTimeInputs();
		} else {
			this.disableUnifiedTimeInputs();
		}
		this.rows.forEach(row => this.setRowAvailability(row, this.disabled()));
	}

	private applyUnifiedHours(): void {
		if (!this.unifiedHoursControl.value || this.disabled()) {
			return;
		}

		for (const row of this.rows) {
			row.fromTime.setValue(this.unifiedFromTime.value, { emitEvent: false });
			row.toTime.setValue(this.unifiedToTime.value, { emitEvent: false });
		}
		this.emitWorkingDays(true);
	}

	private setRowAvailability(row: WeekTimeSettingRow, disabled: boolean): void {
		if (disabled) {
			row.open.disable({ emitEvent: false });
			row.fromTime.disable({ emitEvent: false });
			row.toTime.disable({ emitEvent: false });
			return;
		}

		row.open.enable({ emitEvent: false });
		if (row.open.value && !this.unifiedHoursControl.value) {
			row.fromTime.enable({ emitEvent: false });
			row.toTime.enable({ emitEvent: false });
			return;
		}

		row.fromTime.disable({ emitEvent: false });
		row.toTime.disable({ emitEvent: false });
	}

	private restoreWorkingDays(workingDays: LocationWorkingDay[]): void {
		const savedByDay = new Map(workingDays.map(workingDay => [workingDay.workingDay, workingDay]));
		const useDefaultSchedule = workingDays.length === 0;
		for (const [index, row] of this.rows.entries()) {
			const saved = savedByDay.get(row.dayName);
			const defaultOpen = useDefaultSchedule && index < 5;
			row.open.setValue(saved?.open ?? defaultOpen, { emitEvent: false });
			row.fromTime.setValue(
				useDefaultSchedule ? this.createTime(9) : this.parseTime(saved?.openingHour),
				{
					emitEvent: false,
				},
			);
			row.toTime.setValue(
				useDefaultSchedule ? this.createTime(17) : this.parseTime(saved?.closingHour),
				{
					emitEvent: false,
				},
			);
			this.setRowAvailability(row, this.disabled());
		}
	}

	private parseTime(value: string | undefined): Date | null {
		const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value ?? '');
		if (!match) {
			return null;
		}

		const [, hours, minutes, seconds = '0'] = match;
		const hourValue = Number(hours);
		const minuteValue = Number(minutes);
		const secondValue = Number(seconds);
		if (hourValue > 23 || minuteValue > 59 || secondValue > 59) {
			return null;
		}

		const parsed = dayjs.utc().hour(hourValue).minute(minuteValue).second(secondValue);
		return parsed.isValid() ? parsed.toDate() : null;
	}

	private emitWorkingDays(userEdited = false): void {
		this.workingDaysChange.emit(
			this.rows.map(row => {
				const openingHour = row.fromTime.value ? dayjs.utc(row.fromTime.value) : null;
				const closingHour = row.toTime.value ? dayjs.utc(row.toTime.value) : null;
				const startMinutes = openingHour ? openingHour.hour() * 60 + openingHour.minute() : 0;
				const endMinutes = closingHour ? closingHour.hour() * 60 + closingHour.minute() : 0;
				row.nextDay = Boolean(
					row.open.value &&
					openingHour?.isValid() &&
					closingHour?.isValid() &&
					endMinutes < startMinutes,
				);
				return {
					workingDay: row.dayName,
					openingHour: openingHour?.isValid() ? openingHour.format('HH:mm:ss') : '',
					closingHour: closingHour?.isValid() ? closingHour.format('HH:mm:ss') : '',
					open: row.open.value,
					nextDay: row.nextDay,
				};
			}),
		);
		this.scheduleChanges.next();
		if (userEdited) {
			this.workingDaysEdited.emit();
		}
	}

	formatDuration(totalMinutes: number): string {
		const hours = Math.floor(totalMinutes / 60);
		const minutes = totalMinutes % 60;
		return `${hours} h ${minutes} min`;
	}

	private createTime(hour: number): Date {
		return dayjs.utc().hour(hour).minute(0).second(0).millisecond(0).toDate();
	}

	private calculateWeeklyMinutes(): number {
		return this.rows.reduce((total, row) => {
			const fromTime = row.fromTime.value;
			const toTime = row.toTime.value;
			if (!row.open.value || !fromTime || !toTime) {
				return total;
			}

			const start = dayjs.utc(fromTime);
			const end = dayjs.utc(toTime);
			const startMinutes = start.hour() * 60 + start.minute();
			const endMinutes = end.hour() * 60 + end.minute();
			const duration =
				endMinutes >= startMinutes ? endMinutes - startMinutes : endMinutes + 1440 - startMinutes;
			return total + duration;
		}, 0);
	}

	private enableUnifiedTimeInputs(): void {
		this.unifiedFromTime.enable({ emitEvent: false });
		this.unifiedToTime.enable({ emitEvent: false });
	}

	private disableUnifiedTimeInputs(): void {
		this.unifiedFromTime.disable({ emitEvent: false });
		this.unifiedToTime.disable({ emitEvent: false });
	}
}
