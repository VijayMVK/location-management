import { NgClass } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, UntypedFormGroup } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { isScheduleDisabledByIs24Hours } from 'app/shared/constants/binary-options.constants';
import { WORKING_DAYS_COLS } from 'app/shared/constants/location-management-form-fields.constants';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { IMainPickers } from 'app/shared/models/main-pickers.model';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import {
	LocationScheduleAddEditFormField
} from '../../../costants/location-management-form-sections/location-schedule-section';
import { LocationManagementTrackByService } from '../../../services/location-management-track-by.service';
import { WorkingDaysService } from '../../../services/working-days.service';
import { LocationManagementAddEditStoreService } from '../../location-management-add-edit/location-management-add-edit.store.service';
import { WorkingDaysMainSchedulerComponent } from '../../working-days-main-scheduler/working-days-main-scheduler.component';

@Component({
	selector: 'app-working-days-table',
	standalone: true,
	imports: [
		NgClass,
		MatIconModule,
		MatTableModule,
		MatSlideToggleModule,
		NgxMaterialTimepickerModule,
		ReactiveFormsModule,
		WorkingDaysMainSchedulerComponent,
	],
	templateUrl: './working-days-table.component.html',
	styleUrls: ['./working-days-table.component.scss'],
})
export class WorkingDaysTableComponent implements OnInit {
	WORKING_DAYS_COLS = WORKING_DAYS_COLS;
	isScheduleDisabledByIs24Hours = isScheduleDisabledByIs24Hours;

	@Input() field: LocationScheduleAddEditFormField;
	@Input() addEditForm: UntypedFormGroup;
	@Input() workingDaysDataSource!: MatTableDataSource<any>;

	@Input() isFieldDisabled: (field: LocationAddEditFormField) => boolean;

	@Output() fieldChange = new EventEmitter<{ field: any; eventValue: any }>();

	workingDaysDisplayedColumns: string[] = [];
	isWorkingDaysFixedAttribute = false;

	get fieldFormGroup(): FormGroup {
		return this.field.formControl as FormGroup;
	}
	get fieldControls(): any {
		return this.fieldFormGroup.controls;
	}

	private mainPickersValue: IMainPickers;
	private workingDaysMainTogglerActive: boolean;

	readonly locationManagementTrackByService = inject(LocationManagementTrackByService);
	private readonly workingDaysService = inject(WorkingDaysService);

	readonly store = inject(LocationManagementAddEditStoreService);

	ngOnInit(): void {
		this.setTimePickersEditability();
		this.mapWorkingDaysTableColumns();
	}

	public setTimePickersEditability(): void {
		const workingDaysCtrl = this.addEditForm.controls['workingDays'];
		const rows = workingDaysCtrl['controls'] as UntypedFormGroup[];
		for (let index = 0; index < rows.length; index++) {
			this.setTimePickersEditabilityForRow(index);
		}

		this.isWorkingDaysFixedAttribute = this.store.isControlFixed('workingDays');
	}

	public mapWorkingDaysTableColumns() {
		this.workingDaysDisplayedColumns = WORKING_DAYS_COLS.map(col => col.field);
	}

	setPickersAvailabilityByMainToggler(mainTogglerActive: boolean): void {
		if (this.store.isControlFixed('workingDays')) {
			return;
		}
		this.workingDaysMainTogglerActive = mainTogglerActive;
		this.setTimePickersEditability();
		this.addEditForm.markAsDirty();
	}

	onSlideToggleChange($event, i, col): void {
		this.onCheckBoxChange(i);
		this.fieldChange.emit({
			field: col,
			eventValue: $event,
		});
	}

	onTimeChanged($event, field): void {
		this.checkOpeningHourToBeLowerThanCloseHour();
		this.fieldChange.emit({
			field: field,
			eventValue: $event,
		});
	}

	setOpenedWorkingDaysByMainPickerValues(pickerValues: IMainPickers): void {
		if (this.store.isControlFixed('workingDays')) {
			return;
		}
		this.mainPickersValue = pickerValues;
		const workingDays: FormArray = this.addEditForm.get('workingDays') as FormArray;
		workingDays.controls
			.filter((f: FormGroup) => this.isWorkingDayOpen(f))
			.forEach((f: FormGroup) => {
				this.setPickerValues(f, pickerValues);

				const openingHourCtrl = f.get('openingHour') as FormControl;
				const closingHourCtrl = f.get('closingHour') as FormControl;
				const nextDayCtrl = f.get('nextDay') as FormControl;

				this.workingDaysService.setNextDayByPickers(openingHourCtrl, closingHourCtrl, nextDayCtrl);
			});
		this.addEditForm.markAsDirty();
	}

	isWorkingDayTimePickerDisabled(rowIndex: number, workingDaysField: LocationAddEditFormField): boolean {
		if (this.isFieldDisabled(workingDaysField) || this.isWorkingDaysFixedAttribute) {
			return true;
		}
		if (isScheduleDisabledByIs24Hours(this.addEditForm?.get('is24HoursValue')?.value) || this.store.isLocationStatusClosed()) {
			return true;
		}
		const rowCtrl = (this.addEditForm.get('workingDays') as FormArray)?.at(rowIndex) as FormGroup;
		if (!rowCtrl?.get('open')?.value) {
			return true;
		}
		return rowCtrl.get('openingHour')?.disabled || rowCtrl.get('closingHour')?.disabled;
	}

	private onCheckBoxChange(index: number): void {
		this.checkOpeningHourToBeLowerThanCloseHour();
		this.setTimePickersEditabilityForRow(index);
		if (this.mainPickersValue) {
			this.setOpenedWorkingDaysByMainPickerValues(this.mainPickersValue);
		}
	}

	private checkOpeningHourToBeLowerThanCloseHour(): void {
		const selectedWorkingDays = this.addEditForm
			.get('workingDays')
			['controls']?.filter(control => control?.get('open')?.value === true);
		selectedWorkingDays?.forEach((formGroup: FormGroup) => {
			const openingHourCtrl = formGroup.get('openingHour') as FormControl;
			const closingHourCtrl = formGroup.get('closingHour') as FormControl;
			const nextDayCtrl = formGroup.get('nextDay') as FormControl;

			this.workingDaysService.setNextDayByPickers(openingHourCtrl, closingHourCtrl, nextDayCtrl);
		});
	}

	private setTimePickersEditabilityForRow(index: number): void {
		const workingDaysCtrl = this.addEditForm.controls['workingDays'];
		const is24HoursField = this.addEditForm.controls['is24HoursValue'].value;
		const rowCtrl = workingDaysCtrl['controls'][index];
		const openingHourCtrl = rowCtrl.controls['openingHour'];
		const closingHourCtrl = rowCtrl.controls['closingHour'];
		const isEnabledCtrl = rowCtrl.controls['open'];
		const nextDayCtrl = rowCtrl.controls['nextDay'];

		if (isScheduleDisabledByIs24Hours(is24HoursField) || this.store.isLocationStatusClosed()) {
			isEnabledCtrl.setValue(false);
			isEnabledCtrl.disable();
		} else {
			isEnabledCtrl.enable();
		}
		if (isEnabledCtrl.value) {
			openingHourCtrl.enable();
			closingHourCtrl.enable();
			openingHourCtrl.setValue(this.formatTime(openingHourCtrl.value));
			closingHourCtrl.setValue(this.formatTime(closingHourCtrl.value));
		} else {
			openingHourCtrl.setValue(this.formatTime(openingHourCtrl.value), { emitEvent: false });
			closingHourCtrl.setValue(this.formatTime(closingHourCtrl.value), { emitEvent: false });
			openingHourCtrl.disable();
			closingHourCtrl.disable();
			nextDayCtrl.setValue(false);
		}
		if (this.workingDaysMainTogglerActive) {
			openingHourCtrl.disable();
			closingHourCtrl.disable();
		}
	}

	private formatTime(value: string): string {
		if (!value) return '';
		const parts = value.split(':');
		return parts?.length >= 2 ? `${parts[0]}:${parts[1]}` : value;
	}

	private setPickerValues(f: FormGroup, pickerValues: IMainPickers): void {
		f.get('openingHour').setValue(pickerValues.openingHour);
		f.get('closingHour').setValue(pickerValues.closingHour);
	}

	private isWorkingDayOpen(f: FormGroup): boolean {
		return f.get('open').value;
	}
}
