import { ComponentType } from '@angular/cdk/portal';
import { NgClass } from '@angular/common';
import {
	Component,
	DestroyRef,
	EventEmitter,
	inject,
	Input,
	OnChanges,
	Output,
	SimpleChanges,
	ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, UntypedFormGroup } from '@angular/forms';
import { MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { HelperService } from 'app/core/services/helper.service';
import { resetTime } from 'app/shared/constants/datepicker-formats.constants';
import { LOCATION_STATUS } from 'app/shared/constants/location-management-form.constants';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { DropdownOption } from 'app/shared/models/lookup.model';
import { IRowError } from 'app/shared/models/row-error.model';
import { Moment, moment } from 'app/shared/services/moment-util';
import { blurActiveElement } from 'app/shared/utils/focus.util';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { distinctUntilChanged, skip, startWith, Subscription } from 'rxjs';
import { HasLocationCellErrorPipe } from '../../../../../shared/pipes/has-location-cell-error.pipe';
import { LocationFieldTooltipPipe } from '../../../../../shared/pipes/location-field-tooltip.pipe';
import {
	LOCATION_STATUS_FIELD,
	LocationScheduleAddEditFormField,
	LocationScheduleSectionField,
} from '../../costants/location-management-form-sections/location-schedule-section';
import {
	OnAutocompleteSearchPayload,
	OnClearFieldPayload,
	OnFieldChangePayload,
	OnOpenHistoryPopUpPayload,
} from '../../models/location-management-output-payloads.model';
import { LocationFormService } from '../../services/location-form.service';
import { LocationManagementApplicabilityService } from '../../services/location-management-applicability.service';
import { LocationManagementFormDataService } from '../../services/location-management-form-data.service';
import { LocationManagementOptionsEditabilityService } from '../../services/location-management-options-editability.service';
import { LocationManagementTrackByService } from '../../services/location-management-track-by.service';
import { LocationManagementVisibilityService } from '../../services/location-management-visibility.service';
import { WorkingDaysService } from '../../services/working-days.service';
import { AutocompleteFieldComponent } from '../field-components/autocomplete-field/autocomplete-field.component';
import { DateFieldComponent } from '../field-components/date-field/date-field.component';
import { FieldErrorMessageComponent } from '../field-components/field-error-message/field-error-message.component';
import { FieldLabelColumnComponent } from '../field-components/field-label-column/field-label-column.component';
import { RadioGroupFieldComponent } from '../field-components/radio-group-field/radio-group-field.component';
import { WARNING_DIALOG_WIDTH } from '../location-management-add-edit/location-management-add-edit.component';
import { LocationManagementAddEditStoreService } from '../location-management-add-edit/location-management-add-edit.store.service';
import { TransitionWarningDialogComponent } from '../transition-warning-dialog/transition-warning-dialog.component';
import { WorkingDaysWarningDialogComponent } from '../working-days-warning-dialog/working-days-warning-dialog.component';
import { WorkingDaysTableComponent } from './working-days-table/working-days-table.component';

const WORKING_DAYS_WARNING_DIALOG_WIDTH = '640px';

@Component({
	selector: 'app-location-schedule-section',
	standalone: true,
	imports: [
		NgClass,
		ReactiveFormsModule,
		//
		MatTooltipModule,
		MatIconModule,
		MatFormFieldModule,
		MatTableModule,
		MatSlideToggleModule,
		NgxMaterialTimepickerModule,
		RadioGroupFieldComponent,
		WorkingDaysTableComponent,
		DateFieldComponent,
		AutocompleteFieldComponent,
		FieldErrorMessageComponent,
		HasLocationCellErrorPipe,
		HasLocationCellErrorPipe,
		LocationFieldTooltipPipe,
		FieldLabelColumnComponent,
	],
	templateUrl: './location-schedule-section.component.html',
	styleUrl: './location-schedule-section.component.scss',
})
export class LocationScheduleSectionComponent implements OnChanges {
	@ViewChild('workingDaysTableRef') public workingDaysTableRef: WorkingDaysTableComponent;

	@Input() addEditForm: UntypedFormGroup;

	@Input() isFieldDisabled: (field: LocationAddEditFormField) => boolean;

	@Input() workingDaysDataSource!: MatTableDataSource<any>;

	@Output() openHistoryPopUp = new EventEmitter<OnOpenHistoryPopUpPayload>();
	@Output() fieldChange = new EventEmitter<OnFieldChangePayload>();
	@Output() clearField = new EventEmitter<OnClearFieldPayload>();
	@Output() clearFieldIfHidden = new EventEmitter<string>();

	@Output() locationScheduleReady = new EventEmitter();

	@Input() fields: LocationScheduleAddEditFormField[] = [];

	private locationStatusSubscription?: Subscription;

	readonly helperService = inject(HelperService);
	readonly locationFormService = inject(LocationFormService);
	readonly locationManagementVisibilityService = inject(LocationManagementVisibilityService);
	readonly locationManagementTrackByService = inject(LocationManagementTrackByService);
	readonly locationManagementFormDataService = inject(LocationManagementFormDataService);
	private readonly locationManagementApplicabilityService = inject(LocationManagementApplicabilityService);
	private readonly locationManagementOptionsEditabilityService = inject(
		LocationManagementOptionsEditabilityService,
	);
	private readonly workingDaysService = inject(WorkingDaysService);
	private readonly dialog = inject(MatDialog);
	private readonly destroyRef = inject(DestroyRef);
	readonly store = inject(LocationManagementAddEditStoreService);

	constructor() {
		this.store.requestDataChanged$
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(() => this.setFieldEditability());
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (!changes) return;

		if (changes['addEditForm'] && this.addEditForm) {
			this.setFieldEditability();
			this.setIs24HoursDefaultValueIfEmpty();
			this.listenToLocationStatusChanges();

			this.locationScheduleReady.emit();
		}
	}

	public setIs24HoursDefaultValue(): void {
		const is24HoursCtrl = this.addEditForm.controls['is24HoursValue'];
		const is24HoursField = this.fields.find(f => f.field === 'is24HoursValue');
		if (!this.store.isFixedAttributeField(is24HoursField)) {
			is24HoursCtrl.setValue(is24HoursField?.defaultValue);
		}
	}

	// The form is rebuilt from the loaded location, so only fill in the default when no value was persisted.
	private setIs24HoursDefaultValueIfEmpty(): void {
		const is24HoursValue = this.addEditForm.controls['is24HoursValue'].value;
		if (is24HoursValue === null || is24HoursValue === undefined) {
			this.setIs24HoursDefaultValue();
		}
	}

	public listenToLocationStatusChanges(): void {
		if (!this.addEditForm) return;

		if (this.locationStatusSubscription) {
			this.locationStatusSubscription.unsubscribe();
		}

		const locationStatusCtrl = this.addEditForm.controls[LOCATION_STATUS_FIELD];
		this.locationStatusSubscription = locationStatusCtrl.valueChanges
			.pipe(
				startWith(locationStatusCtrl.value),
				distinctUntilChanged(
					(prev, curr) => this.helperService.getCode(prev) === this.helperService.getCode(curr),
				),
				skip(1),
				takeUntilDestroyed(this.destroyRef),
			)
			.subscribe(value => {
				const formControlNames: LocationScheduleSectionField[] = [
					'openingDate',
					'closingDate',
					'reopeningDate',
					'temporaryClosingDate',
				];
				const formControls = formControlNames.map(ctrlName => this.addEditForm.controls[ctrlName]);
				for (const ctrl of formControls) {
					ctrl.updateValueAndValidity();
				}
				const event: OnFieldChangePayload = {
					field: this.fields.find(f => f.field === LOCATION_STATUS_FIELD),
					eventValue: value,
				};
				this.fieldChange.emit(event);
				this.onLocationStatusChange(value?.code);
				this.displayWorkingDaysWarningDialog(value?.code);
			});
	}

	public setFieldEditability(): void {
		this.setLocationStatusEditability();
		this.setOpeningDateEditability();
		this.setClosingDateEditability();
		this.setReopeningDateEditability();
		this.setTemporaryClosingDateEditability();
		this.setStatusChangeReasonEditability();
		this.workingDaysTableRef?.setTimePickersEditability();
		this.setIs24HoursEditability();
	}

	public computeRemainingWorkingDaysErrors(
		fieldName: string,
		fieldCtrl: FormControl,
		isMandatory: boolean,
	): IRowError[] {
		const workingDaysCtrl = this.addEditForm.controls['workingDays'] as any;
		const isWorkingDaysField =
			!!workingDaysCtrl?.controls?.length && !!workingDaysCtrl.controls[0]?.get?.(fieldName);

		if (!isWorkingDaysField) {
			if (!fieldCtrl || (!fieldCtrl.value && fieldCtrl.value !== false && isMandatory)) {
				return this.store.formErrors();
			}
		}

		let remainingErrors = this.store.formErrors() || [];
		if (isWorkingDaysField) {
			return remainingErrors?.filter(err => {
				const name = String(err?.fieldName || '')?.toLowerCase();
				return !(
					name === 'workingdays' ||
					name === 'locationworkingdays' ||
					name?.includes('workingdays')
				);
			});
		}

		return remainingErrors?.filter(err => err?.fieldName !== fieldName);
	}

	public buildWorkingDaysForSave(dataForm: ILocationDetails): Array<{
		id?: number;
		workingDay: string;
		open: boolean;
		openingHour: string;
		closingHour: string;
	}> {
		type WorkingDayRaw = {
			id?: number;
			workingDay: string;
			open: boolean;
			openingHour: string;
			closingHour: string;
			[key: string]: unknown;
		};

		const locationWorkingDays =
			(dataForm as unknown as { workingDays?: WorkingDayRaw[] })?.workingDays ??
			(dataForm.locationWorkingDays as unknown as WorkingDayRaw[] | undefined);
		const openDays = (locationWorkingDays || []).filter(day => !!day?.open);

		return openDays.map(day => {
			const existingId =
				this.store
					.requestData()
					.locationWorkingDays?.find(
						locationWorkingDay => locationWorkingDay?.workingDay === day.workingDay,
					)?.id ?? null;

			return {
				...day,
				...(existingId ? { id: existingId } : null),
				openingHour: this.workingDaysService.convertTo24(day.openingHour),
				closingHour: this.workingDaysService.convertTo24(day.closingHour),
			};
		});
	}

	onAutocompleteSearch(payload: OnAutocompleteSearchPayload): void {
		const { field, event } = payload;
		if (!field?.onSearch) {
			return;
		}

		const handler = this[field.onSearch] as
			| ((field: LocationAddEditFormField, event: any) => void)
			| undefined;
		if (typeof handler !== 'function') {
			console.error(`[LocationScheduleSectionComponent] Missing onSearch handler: ${field.onSearch}`);
			return;
		}

		try {
			handler.call(this, field, event);
			// we can call: onLocationStatusSearch or onStatusChangeReasonSearch
		} catch (error) {
			console.error(
				`[LocationScheduleSectionComponent] Error while executing onSearch handler: ${field.onSearch}`,
				error,
			);
		}
	}

	// Autocomplete `onSearch` functions

	onLocationStatusSearch(field: LocationScheduleAddEditFormField, event: any): void {
		this.locationManagementFormDataService.loadLocationStatuses(event.target.value);
	}

	onStatusChangeReasonSearch(field: LocationScheduleAddEditFormField, event: any): void {
		this.locationManagementFormDataService.loadStatusChangeReasons(
			this.store.requestData(),
			event.target.value,
		);
	}

	getFilteredOptions(field: LocationScheduleAddEditFormField): any[] {
		const options = this.locationManagementFormDataService.getOptions(
			this.fields.find(f => f.field === field.field),
		) as DropdownOption[];

		if (!options?.length) return [];

		if (field.field === LOCATION_STATUS_FIELD) {
			const filteredOptions = options.map(it => {
				const optionCode = this.helperService.getCode(it);
				return {
					...it,
					disabled: this.locationManagementOptionsEditabilityService.isLocationStatusOptionDisabled(
						this.store.requestData(),
						optionCode,
					),
				};
			});
			return filteredOptions;
		}

		return options;
	}

	// on change functions
	onLocationStatusChange(locationStatus: string): void {
		this.clearFieldIfHidden.emit('temporaryClosingDate');
		this.clearFieldIfHidden.emit('reopeningDate');
		this.clearFieldIfHidden.emit('locationStatusReason');

		this.setIs24HoursEditability();
		this.checkTransitionWarning(locationStatus);
		this.setTimePickersByLocationStatus();
	}

	private setIs24HoursEditability(): void {
		const is24HoursFieldCheck = this.fields.find(f => f.field === 'is24HoursValue');
		if (this.store.isFixedAttributeField(is24HoursFieldCheck)) {
			return;
		}
		const is24HoursCtrl = this.addEditForm.controls['is24HoursValue'];
		if (this.store.isLocationStatusClosed()) {
			this.setIs24HoursDefaultValue();
			is24HoursCtrl.disable();
		} else {
			is24HoursCtrl.enable();
		}
	}

	openingDateFilter = (value: Moment): boolean => {
		if (!value) {
			return true;
		}
		const date = value.toDate();
		resetTime(date);

		let closingDate = this.addEditForm.controls['closingDate'].value;

		if (closingDate) {
			closingDate = moment(closingDate).toDate();
			resetTime(closingDate);
			return date < closingDate;
		}

		return true;
	};

	closingDateFilter = (value: Moment): boolean => {
		if (!value) {
			return;
		}
		const date = value.toDate();
		resetTime(date);

		let openingDate = this.addEditForm.controls['openingDate'].value;

		if (openingDate) {
			openingDate = moment(openingDate).toDate();
			resetTime(openingDate);
			return date > openingDate;
		}

		return true;
	};

	isFieldTable(field: LocationAddEditFormField): boolean {
		return !!field.table;
	}

	private checkTransitionWarning(locationStatus: string): void {
		const lastLocationStatus = this.helperService.getCode(this.store.requestData().lastLocationStatus);
		const showTransitionWarning =
			LOCATION_STATUS.OPEN === locationStatus &&
			LOCATION_STATUS.TEMPORARY_CLOSED === lastLocationStatus;
		if (showTransitionWarning) {
			this.openTransitionWarningDialog();
		}
	}

	private setTimePickersByLocationStatus(): void {
		const locationStatusCtrl = this.addEditForm.get(LOCATION_STATUS_FIELD);
		const locationStatusValue = locationStatusCtrl?.value;

		switch (locationStatusValue?.code) {
			case LOCATION_STATUS.CLOSED:
				this.toggleWorkingDaysOnClosed();
				break;
			case LOCATION_STATUS.OPEN:
			case LOCATION_STATUS.EVENT_SHOP:
			case LOCATION_STATUS.SEASONAL:
				this.toggleWorkingDaysOnOpen();
				break;
		}
	}

	private openTransitionWarningDialog(): void {
		this.dialog.open(TransitionWarningDialogComponent, {
			width: WARNING_DIALOG_WIDTH,
			autoFocus: false,
			restoreFocus: false,
		});
	}

	private toggleWorkingDaysOnClosed(): void {
		const workingDays: FormArray = this.addEditForm.get('workingDays') as FormArray;
		workingDays.controls.forEach((f: FormGroup) => {
			this.workingDaysService.closeDay(f);
			this.workingDaysService.disablePickers(f);
		});
	}

	private toggleWorkingDaysOnOpen(): void {
		const workingDays: FormArray = this.addEditForm.get('workingDays') as FormArray;
		workingDays.controls.forEach((f: FormGroup) => {
			this.workingDaysService.openDay(f);
			this.workingDaysService.enablePickers(f);
		});
	}

	private displayWorkingDaysWarningDialog(locationStatus: string): void {
		const lastLocationStatus = this.helperService.getCode(this.store.requestData().lastLocationStatus);
		const showWarning =
			LOCATION_STATUS.OPEN === locationStatus &&
			[LOCATION_STATUS.CLOSED, LOCATION_STATUS.PLANNED].includes(lastLocationStatus);
		if (showWarning) {
			this.openMatDialog(WorkingDaysWarningDialogComponent, {
				width: WORKING_DAYS_WARNING_DIALOG_WIDTH,
				autoFocus: false,
				restoreFocus: false,
			});
		}
	}

	private setLocationStatusEditability(): void {
		const locationStatusCtrl = this.addEditForm.controls[LOCATION_STATUS_FIELD];
		const locationStatusField = this.fields.find(f => f.field === LOCATION_STATUS_FIELD);

		if (this.store.isMarkedAsDisabledInProfile(locationStatusField)) {
			locationStatusCtrl.disable();
			return;
		}

		if (
			this.locationManagementApplicabilityService.isLocationStatusApplicable(this.store.requestData())
		) {
			locationStatusCtrl.enable({ emitEvent: false });
		} else {
			locationStatusCtrl.disable({ emitEvent: false });
		}
	}

	private setOpeningDateEditability(): void {
		const openingDateFieldCheck = this.fields.find(f => f.field === 'openingDate');
		if (this.store.isFixedAttributeField(openingDateFieldCheck)) {
			return;
		}
		const openingDateCtrl = this.addEditForm.controls['openingDate'];
		const openingDateField = this.fields.find(f => f.field === 'openingDate');

		if (this.store.isMarkedAsDisabledInProfile(openingDateField)) {
			openingDateCtrl.disable();
			return;
		}

		if (this.locationManagementApplicabilityService.isOpeningDateApplicable(this.store.requestData())) {
			openingDateCtrl.enable();
		} else {
			openingDateCtrl.disable();
		}
	}

	private setTemporaryClosingDateEditability(): void {
		const temporaryClosingDateFieldCheck = this.fields.find(f => f.field === 'temporaryClosingDate');
		if (this.store.isFixedAttributeField(temporaryClosingDateFieldCheck)) {
			return;
		}
		const temporaryClosingDateCtrl = this.addEditForm.controls['temporaryClosingDate'];
		const temporaryClosingDateField = this.fields.find(f => f.field === 'temporaryClosingDate');

		if (this.store.isMarkedAsDisabledInProfile(temporaryClosingDateField)) {
			temporaryClosingDateCtrl.disable();
			return;
		}

		if (
			this.locationManagementApplicabilityService.isTemporaryClosingDateApplicable(
				this.store.requestData(),
			)
		) {
			temporaryClosingDateCtrl.enable();
		} else {
			temporaryClosingDateCtrl.reset();
			temporaryClosingDateCtrl.disable();
		}
	}

	private setReopeningDateEditability(): void {
		const reopeningDateFieldCheck = this.fields.find(f => f.field === 'reopeningDate');
		if (this.store.isFixedAttributeField(reopeningDateFieldCheck)) {
			return;
		}
		const reopeningDateCtrl = this.addEditForm.controls['reopeningDate'];
		const reopeningDateField = this.fields.find(f => f.field === 'reopeningDate');

		if (this.store.isMarkedAsDisabledInProfile(reopeningDateField)) {
			reopeningDateCtrl.disable();
			return;
		}

		if (this.locationManagementVisibilityService.isReopeningDateVisible(this.store.requestData())) {
			reopeningDateCtrl.enable();
		} else {
			reopeningDateCtrl.reset();
			reopeningDateCtrl.disable();
		}
	}

	private setClosingDateEditability(): void {
		const closingDateFieldCheck = this.fields.find(f => f.field === 'closingDate');
		if (this.store.isFixedAttributeField(closingDateFieldCheck)) {
			return;
		}
		const closingDateCtrl = this.addEditForm.controls['closingDate'];
		const closingDateField = this.fields.find(f => f.field === 'closingDate');

		if (this.store.isMarkedAsDisabledInProfile(closingDateField)) {
			closingDateCtrl.disable();
			return;
		}
		if (this.locationManagementApplicabilityService.isClosingDateApplicable(this.store.requestData())) {
			closingDateCtrl.enable();
		} else {
			closingDateCtrl.reset();
			closingDateCtrl.disable();
		}
	}

	private setStatusChangeReasonEditability(): void {
		const locationStatusReasonFieldCheck = this.fields.find(f => f.field === 'locationStatusReason');
		if (this.store.isFixedAttributeField(locationStatusReasonFieldCheck)) {
			return;
		}
		const locationStatusReasonCtrl = this.addEditForm.controls['locationStatusReason'];
		const locationStatusReasonField = this.fields.find(f => f.field === 'locationStatusReason');

		if (this.store.isMarkedAsDisabledInProfile(locationStatusReasonField)) {
			locationStatusReasonCtrl.disable();
			return;
		}

		if (
			this.locationManagementVisibilityService.isStatusChangeReasonVisible(
				this.store.requestData(),
				this.store.isFormInFinalStatus(),
			)
		) {
			locationStatusReasonCtrl.enable();
		} else {
			locationStatusReasonCtrl.reset();
			locationStatusReasonCtrl.disable();
		}
	}

	private openMatDialog<T, D = unknown, R = unknown>(
		component: ComponentType<T>,
		config?: MatDialogConfig<D>,
	): MatDialogRef<T, R> {
		blurActiveElement();
		return this.dialog.open(component, config);
	}
}
