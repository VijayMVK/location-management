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
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, UntypedFormGroup } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import {
	OnClearFieldPayload,
	OnFieldBlurPayload,
	OnFieldChangePayload,
	OnFieldPastePayload,
	OnOpenHistoryPopUpPayload,
	OnSubFieldChangePayload,
} from 'app/core/features/location-management/models/location-management-output-payloads.model';
import { HelperService } from 'app/core/services/helper.service';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { IBackOffice } from 'app/shared/models/back-office.model';
import { IBranch } from 'app/shared/models/branch.model';
import { IManagementCountry } from 'app/shared/models/country.model';
import { merge } from 'rxjs';
import { HasLocationCellErrorPipe } from '../../../../../shared/pipes/has-location-cell-error.pipe';
import { LocationFieldTooltipPipe } from '../../../../../shared/pipes/location-field-tooltip.pipe';
import { LocationReportingAttributesAddEditFormField } from '../../costants/location-management-form-sections/location-reporting-attributes-section';
import { LocationFormService } from '../../services/location-form.service';
import { LocationManagementApplicabilityService } from '../../services/location-management-applicability.service';
import { LocationManagementFormDataService } from '../../services/location-management-form-data.service';
import { LocationManagementTrackByService } from '../../services/location-management-track-by.service';
import { LocationManagementVisibilityService } from '../../services/location-management-visibility.service';
import { DateFieldComponent } from '../field-components/date-field/date-field.component';
import { DefaultInputFieldComponent } from '../field-components/default-input-field/default-input-field.component';
import { DropdownFieldComponent } from '../field-components/dropdown-field/dropdown-field.component';
import { FieldErrorMessageComponent } from '../field-components/field-error-message/field-error-message.component';
import { FieldLabelColumnComponent } from '../field-components/field-label-column/field-label-column.component';
import { RadioGroupFieldComponent } from '../field-components/radio-group-field/radio-group-field.component';
import { Wsrl3FieldsComponent } from '../field-components/wsrl3-fields/wsrl3-fields.component';
import { LocationDetailsWithFlattenedRelations } from '../location-management-add-edit/location-management-add-edit.component';
import { LocationManagementAddEditStoreService } from '../location-management-add-edit/location-management-add-edit.store.service';

const WSRL3_1_REQUIRED_FIELD =
	'WSRL3 value is invalid, the first component is not set. Ex. of valid values: A;; or A;;C or A;B; or A;B;C';

@Component({
	selector: 'app-lm-reporting-attributes',
	standalone: true,
	imports: [
		NgClass,
		MatFormFieldModule,
		MatTooltipModule,
		MatIconModule,
		MatButtonModule,
		DropdownFieldComponent,
		Wsrl3FieldsComponent,
		DefaultInputFieldComponent,
		RadioGroupFieldComponent,
		DateFieldComponent,
		ReactiveFormsModule,
		FaIconComponent,
		FieldErrorMessageComponent,
		HasLocationCellErrorPipe,
		HasLocationCellErrorPipe,
		LocationFieldTooltipPipe,
		FieldLabelColumnComponent,
	],
	templateUrl: './lm-reporting-attributes.component.html',
	styleUrl: './lm-reporting-attributes.component.scss',
})
export class LmReportingAttributesComponent implements OnChanges {
	@Input() addEditForm: UntypedFormGroup;

	@Input() isFieldDisabled: (field: LocationReportingAttributesAddEditFormField) => boolean;

	@Output() openHistoryPopUp = new EventEmitter<OnOpenHistoryPopUpPayload>();
	@Output() fieldChange = new EventEmitter<OnFieldChangePayload>();

	@Output() fieldBlur = new EventEmitter<OnFieldBlurPayload>();
	@Output() subFieldChange = new EventEmitter<OnSubFieldChangePayload>();
	@Output() fieldPaste = new EventEmitter<OnFieldPastePayload>();
	@Output() clearField = new EventEmitter<OnClearFieldPayload>();
	@Output() reportingAttributesReady = new EventEmitter();

	@Input() fields: LocationReportingAttributesAddEditFormField[] = [];

	unitOfMeasure: string;

	readonly helperService = inject(HelperService);
	readonly locationFormService = inject(LocationFormService);
	readonly locationManagementVisibilityService = inject(LocationManagementVisibilityService);
	readonly locationManagementTrackByService = inject(LocationManagementTrackByService);
	readonly locationManagementFormDataService = inject(LocationManagementFormDataService);
	readonly store = inject(LocationManagementAddEditStoreService);

	private readonly locationManagementApplicabilityService = inject(LocationManagementApplicabilityService);

	private readonly unitsOfMeasureService = inject(UnitsOfMeasureService);
	private readonly destroyRef = inject(DestroyRef);

	constructor() {
		this.unitsOfMeasureService.unitOfMeasureChanges$
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(unitOfMeasure => this.onUnitOfMeasureChange(unitOfMeasure));
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (!changes) return;

		if (changes['fields'] && this.fields) {
			this.updateWSRL3MainField();
		}

		if (changes['addEditForm'] && this.addEditForm) {
			this.listenToWSRL3Changes();
			this.listenToLocationMisCodeChanges();

			this.setContractEndDateEditability();
			this.setFranchiseEditability();
			this.setWsrl1Editability();
			this.setWsrl2Editability();

			this.locationManagementVisibilityService.wsrl3FieldsVisible = false;
			this.onWsrl3FieldsVisibleChanged();

			this.reportingAttributesReady.emit();
		}
	}

	public setWsrl1Editability(): void {
		const wsrl1Ctrl = this.addEditForm.get('wsrl1');
		const wsrl1Field = this.fields.find(f => f.field === 'wsrl1');
		if (this.store.isFixedAttributeField(wsrl1Field)) {
			return;
		}

		if (this.store.isMarkedAsDisabledInProfile(wsrl1Field)) {
			wsrl1Ctrl.disable();
			return;
		}

		if (this.locationManagementApplicabilityService.isWsrl1Applicable(this.store.requestData())) {
			wsrl1Ctrl.enable();
		} else {
			wsrl1Ctrl.disable();
		}
	}

	public setWsrl2Editability(): void {
		const wsrl2Ctrl = this.addEditForm.get('wsrl2');
		const wsrl2Field = this.fields.find(f => f.field === 'wsrl2');
		if (this.store.isFixedAttributeField(wsrl2Field)) {
			return;
		}

		if (this.store.isMarkedAsDisabledInProfile(wsrl2Field)) {
			wsrl2Ctrl.disable();
			return;
		}

		if (this.locationManagementApplicabilityService.isWsrl2Applicable(this.store.requestData())) {
			wsrl2Ctrl.enable();
		} else {
			wsrl2Ctrl.disable();
		}
	}

	public getReportingAttributesForSave(data: LocationDetailsWithFlattenedRelations) {
		return {
			wsrl1: data.wsrl1,
			wsrl2: data.wsrl2,
			wsrl3: data.wsrl3.wsrl3Main,
			reportingActiveStatus: data.reportingActiveStatus,
			contractEndDate: data.contractEndDate,
			isFranchise: data.isFranchise,
		};
	}

	public updateActiveStatusValue(): void {
		const reportingActiveStatusCtrl = this.addEditForm.controls['reportingActiveStatus'];
		if (
			reportingActiveStatusCtrl.disabled &&
			this.store.requestData().reportingActiveStatus &&
			!reportingActiveStatusCtrl.value
		) {
			reportingActiveStatusCtrl.setValue(this.store.requestData().reportingActiveStatus);
		}
	}

	public setContractEndDateEditability(): void {
		const contractEndDateFieldCheck = this.fields.find(f => f.field === 'contractEndDate');
		if (this.store.isFixedAttributeField(contractEndDateFieldCheck)) {
			return;
		}
		const contractEndDateCtrl = this.addEditForm.controls['contractEndDate'];
		const contractEndDateField = this.fields.find(f => f.field === 'contractEndDate');

		if (this.store.isMarkedAsDisabledInProfile(contractEndDateField)) {
			contractEndDateCtrl.disable();
			return;
		}

		if (
			this.locationManagementApplicabilityService.isContractEndDateApplicable(this.store.requestData())
		) {
			contractEndDateCtrl.enable();
		} else {
			contractEndDateCtrl.disable();
		}
	}

	public setFranchiseDefaultValue(): void {
		const isFranchiseCtrl = this.addEditForm.get('isFranchise');
		const isFranchiseField = this.fields.find(f => f.field === 'isFranchise');
		if (!this.store.isFixedAttributeField(isFranchiseField)) {
			isFranchiseCtrl.setValue(isFranchiseField?.defaultValue);
		}
	}

	public setFranchiseEditability(): void {
		const isFranchiseFieldCheck = this.fields.find(f => f.field === 'isFranchise');
		if (this.store.isFixedAttributeField(isFranchiseFieldCheck)) {
			return;
		}
		const isFranchiseCtrl = this.addEditForm.controls['isFranchise'];
		const isFranchiseField = this.fields.find(f => f.field === 'isFranchise');

		if (this.store.isMarkedAsDisabledInProfile(isFranchiseField)) {
			isFranchiseCtrl.disable();
			return;
		}

		if (this.locationManagementApplicabilityService.isFranchiseApplicable(this.store.requestData())) {
			isFranchiseCtrl.enable();
		} else {
			isFranchiseCtrl.disable();
			this.setFranchiseDefaultValue();
		}
	}

	public updateMisCodes(): void {
		const misCodes = this.store.requestData().misCodes;
		this.addEditForm.get('locationMisCode').setValue(misCodes ? misCodes.locationMisCode : null);
		this.addEditForm.get('countryMisCode').setValue(misCodes ? misCodes.countryMisCode : null);
		this.addEditForm.get('branchMisCode').setValue(misCodes ? misCodes.branchMisCode : null);
		this.addEditForm.get('backofficeMisCode').setValue(misCodes ? misCodes.backofficeMisCode : null);
	}

	toggleWsrl3FieldsVisibility(): void {
		this.locationManagementVisibilityService.wsrl3FieldsVisible
			= !this.locationManagementVisibilityService.wsrl3FieldsVisible;
		this.onWsrl3FieldsVisibleChanged();
	}

	onWsrl3FieldsChange(event?: OnSubFieldChangePayload): void {
		const wsrl3Group = this.addEditForm.get('wsrl3') as FormGroup;
		const errorsWithoutWsrl3 = this.store.formErrors().filter(e => e.fieldName !== 'wsrl3');
		const hasError = LocationFormService.hasWsrl3RequiredError(
			wsrl3Group,
			this.locationManagementVisibilityService.wsrl3FieldsVisible,
		);

		const existingError = this.store.formErrors().find(e => e.fieldName === 'wsrl3');
		const newError = existingError ?? { fieldName: 'wsrl3', errorMessage: WSRL3_1_REQUIRED_FIELD };

		this.store.setFormErrors(hasError ? [...errorsWithoutWsrl3, newError] : errorsWithoutWsrl3);

		if (event) {
			this.subFieldChange.emit({
				subfield: event.subfield,
				event: event.event,
			});
		}
	}

	preventTypingOverMaxSize(
		$event: KeyboardEvent,
		field: LocationReportingAttributesAddEditFormField,
	): void {
		if (!$event || !field?.maxSizeTypeLimit) {
			return;
		}
	}

	removeZero(
		$event: any,
		field: LocationReportingAttributesAddEditFormField,
		subfield?: LocationReportingAttributesAddEditFormField | null,
	): void {
		if (field?.readonly || subfield?.readonly) {
			return;
		}
		LocationFormService.filterZeros($event, this.addEditForm, field, subfield);
	}

	private listenToWSRL3Changes(): void {
		const wsrl3FormGroup: FormGroup = this.addEditForm.get('wsrl3') as FormGroup;
		const wsrl3_1: FormControl = wsrl3FormGroup.get('wsrl3_1') as FormControl;
		const wsrl3_2: FormControl = wsrl3FormGroup.get('wsrl3_2') as FormControl;
		const wsrl3_3: FormControl = wsrl3FormGroup.get('wsrl3_3') as FormControl;

		merge(wsrl3_1.valueChanges, wsrl3_2.valueChanges, wsrl3_3.valueChanges)
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(resp => {
				this.updateWSRL3MainField();
			});
	}

	private listenToLocationMisCodeChanges(): void {
		this.addEditForm.controls['locationMisCode'].valueChanges
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(resp => {
				const countryFormControl = this.addEditForm.get('country');
				const countryValue: IManagementCountry = countryFormControl.value;
				this.addEditForm.get('countryMisCode').setValue(resp ? countryValue?.codeAlternative : null);

				const branchFormControl = this.addEditForm.get('branch');
				const branchValue: IBranch = branchFormControl.value;
				this.addEditForm.get('branchMisCode').setValue(resp ? branchValue?.code : null);

				const backOfficeControl = this.addEditForm.get('backOffice');
				const backOfficeValue: IBackOffice = backOfficeControl.value;
				this.addEditForm.get('backofficeMisCode').setValue(resp ? backOfficeValue?.codeSmall : null);
			});
	}

	private updateWSRL3MainField(): void {
		const wsrl3FormGroup: FormGroup = this.addEditForm.get('wsrl3') as FormGroup;
		const wsrl3Main: FormControl = wsrl3FormGroup.get('wsrl3Main') as FormControl;
		const wsrl3_1: FormControl = wsrl3FormGroup.get('wsrl3_1') as FormControl;
		const wsrl3_2: FormControl = wsrl3FormGroup.get('wsrl3_2') as FormControl;
		const wsrl3_3: FormControl = wsrl3FormGroup.get('wsrl3_3') as FormControl;

		const wsrl3Value = [wsrl3_1.value, wsrl3_2.value, wsrl3_3.value].join(';');
		wsrl3Main.setValue(wsrl3Value);
	}

	private onUnitOfMeasureChange(unitOfMeasure: string): void {
		if (!unitOfMeasure) return;
		this.unitOfMeasure = unitOfMeasure;
	}

	private onWsrl3FieldsVisibleChanged(): void {
		if (!this.locationManagementVisibilityService.wsrl3FieldsVisible) this.onWsrl3FieldsChange();

		const wsrl3FormGroup: UntypedFormGroup = this.addEditForm.get('wsrl3') as FormGroup;
		wsrl3FormGroup.get('wsrl3_1').updateValueAndValidity();
	}
}
