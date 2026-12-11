import { ComponentType } from '@angular/cdk/portal';
import { NgClass } from '@angular/common';
import {
	Component,
	DestroyRef,
	EnvironmentInjector,
	EventEmitter,
	inject,
	Input,
	OnChanges,
	Output,
	SimpleChanges,
	ViewChild,
	ViewContainerRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, UntypedFormGroup } from '@angular/forms';
import { MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { BUSINESS_TYPE } from 'app/shared/constants/location-management-form.constants';
import { SQFT_VALUE, SQM_VALUE } from 'app/shared/constants/units-of-measure.constants';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import {
	ILocationOperationalSize,
	IShopSize,
	ITotalOperationDialog,
	ITotalOperationDialogClosePayload,
} from 'app/shared/models/shop-size.model';
import { blurActiveElement } from 'app/shared/utils/focus.util';
import { buildShopSizeSavePair, formatShopSizeDisplay } from 'app/shared/utils/shop-size-unit.utils';
import { take } from 'rxjs';
import { HasLocationCellErrorPipe } from '../../../../../shared/pipes/has-location-cell-error.pipe';
import { LocationFieldTooltipPipe } from '../../../../../shared/pipes/location-field-tooltip.pipe';
import { LocationCharacteristicsAddEditFormField } from '../../costants/location-management-form-sections/location-characteristics-section';
import {
	OnFieldBlurPayload,
	OnFieldChangePayload,
	OnFieldPastePayload,
	OnOpenHistoryPopUpPayload,
	OnSubFieldChangePayload,
} from '../../models/location-management-output-payloads.model';
import { LocationFormService } from '../../services/location-form.service';
import { LocationManagementFormHelper as FormHelper } from '../../services/location-management-form.helper';
import { LocationManagementTrackByService } from '../../services/location-management-track-by.service';
import { LocationManagementVisibilityService } from '../../services/location-management-visibility.service';
import { DefaultInputFieldComponent } from '../field-components/default-input-field/default-input-field.component';
import { FieldErrorMessageComponent } from '../field-components/field-error-message/field-error-message.component';
import { FieldLabelColumnComponent } from '../field-components/field-label-column/field-label-column.component';
import { GpsInformationFieldComponent } from '../field-components/gps-information-field/gps-information-field.component';
import { PhoneInputFieldComponent } from '../field-components/phone-input-field/phone-input-field.component';
import { ShopSizeFieldComponent } from '../field-components/shop-size-field/shop-size-field.component';
import { LocationDetailsWithFlattenedRelations } from '../location-management-add-edit/location-management-add-edit.component';
import { LocationManagementAddEditStoreService } from '../location-management-add-edit/location-management-add-edit.store.service';
import { LocationManagementTotalOperationDialogComponent } from '../location-management-add-edit/location-management-total-operation-dialog/location-management-total-operation-dialog.component';

export const LOCATION_SIZE_DIALOG_WIDTH = '1000px';
export const TOTAL_OPERATION_DIALOG_WIDTH = '800px';

@Component({
	selector: 'app-location-characteristics-section',
	standalone: true,
	imports: [
		NgClass,
		MatFormFieldModule,
		MatTooltipModule,
		MatIconModule,
		PhoneInputFieldComponent,
		GpsInformationFieldComponent,
		ShopSizeFieldComponent,
		DefaultInputFieldComponent,
		ReactiveFormsModule,
		FieldErrorMessageComponent,
		HasLocationCellErrorPipe,
		LocationFieldTooltipPipe,
		FieldLabelColumnComponent,
	],
	templateUrl: './location-characteristics-section.component.html',
	styleUrl: './location-characteristics-section.component.scss',
})
export class LocationCharacteristicsSectionComponent implements OnChanges {
	FormHelper = FormHelper;

	@ViewChild('shopSizeFieldRef') shopSizeFieldRef: ShopSizeFieldComponent;
	@ViewChild('phoneInputFieldRef') phoneInputFieldRef: PhoneInputFieldComponent;

	@Input() addEditForm: UntypedFormGroup;

	unitOfMeasure: string;

	@Input() isFieldDisabled: (field: LocationAddEditFormField) => boolean;

	@Output() openHistoryPopUp = new EventEmitter<OnOpenHistoryPopUpPayload>();
	@Output() fieldChange = new EventEmitter<OnFieldChangePayload>();

	@Output() fieldBlur = new EventEmitter<OnFieldBlurPayload>();
	@Output() subFieldChange = new EventEmitter<OnSubFieldChangePayload>();
	@Output() fieldPaste = new EventEmitter<OnFieldPastePayload>();
	@Output() locationCharacteristicsReady = new EventEmitter();

	@Input() fields: LocationCharacteristicsAddEditFormField[] = [];

	disableTotalOperationalSpace: boolean;

	readonly locationFormService = inject(LocationFormService);
	readonly locationManagementVisibilityService = inject(LocationManagementVisibilityService);
	readonly locationManagementTrackByService = inject(LocationManagementTrackByService);
	private readonly environmentInjector = inject(EnvironmentInjector);
	private readonly viewContainerRef = inject(ViewContainerRef);

	private readonly unitsOfMeasureService = inject(UnitsOfMeasureService);
	readonly store = inject(LocationManagementAddEditStoreService);

	private readonly dialog = inject(MatDialog);
	private readonly destroyRef = inject(DestroyRef);

	constructor() {
		this.unitsOfMeasureService.unitOfMeasureChanges$
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(unitOfMeasure => {
				if (!unitOfMeasure) return;

				this.unitOfMeasure = unitOfMeasure;

				this.shopSizeFieldRef?.onUnitOfMeasureChange(unitOfMeasure);
			});

		this.store.locationStatusChanged$
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(_ => this.setTotalOperationalSpaceEditability());
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (!changes) return;

		if (changes['addEditForm'] && this.addEditForm) {
			this.locationCharacteristicsReady.emit();
		}
	}

	public getPhoneNumberDialCode() {
		const phoneNumberInput = this.phoneInputFieldRef?.phoneNumberInput;
		if (phoneNumberInput?.selectedCountry?.dialCode) {
			return '+' + phoneNumberInput.selectedCountry.dialCode;
		}
		return '';
	}

	public getContactNumberData(): { contactNumberPrefix: string; contactNumber: string | null } {
		const phoneNumberInput = this.phoneInputFieldRef?.phoneNumberInput;
		return {
			contactNumberPrefix: this.getPhoneNumberDialCode(),
			contactNumber: phoneNumberInput?.phoneNumber?.length ? phoneNumberInput.phoneNumber : null,
		};
	}

	public disableShopSizeFieldsIfNotApplicable(): boolean {
		const requestData: ILocationDetails = this.store.requestData();
		const isLocationSupervisor: boolean = this.store.isLocationSupervisor();
		const isShopSizeDisabled: boolean = this.store.isShopSizeDisabled();

		const totalCommercialSpaceCtrl =
			this.addEditForm.controls['shopSize']['controls']['totalCommercialSpace'];
		const hasFixedTotalCommercialSpace =
			!isLocationSupervisor &&
			requestData?.fixedAttributes?.some(
				attribute => FormHelper.normalizeAttributeToken(attribute) === 'totalcommercialspace',
			);
		this.disableTotalOperationalSpace =
			hasFixedTotalCommercialSpace || (isShopSizeDisabled && totalCommercialSpaceCtrl.disabled);
		return this.disableTotalOperationalSpace;
	}

	public getUnitOfMeasure(): void {
		this.unitsOfMeasureService
			.getUnitOfMeasure()
			.pipe(take(1), takeUntilDestroyed(this.destroyRef))
			.subscribe(unitOfMeasureResponse => {});
	}

	public getTotalSpaceData(_data: LocationDetailsWithFlattenedRelations): {
		totalCommercialSpace: number | null;
		totalCommercialSpaceSqf: number | null;
		totalContractualSpace: number | null;
		totalContractualSpaceSqf: number | null;
		shopSize: IShopSize;
	} {
		const shopSize = this.store.requestData()?.shopSize ?? {};
		const commercial = this.buildCommercialSavePair(shopSize);
		const contractual = this.buildContractualSavePair(shopSize);

		return {
			totalCommercialSpace: commercial.sqm,
			totalCommercialSpaceSqf: commercial.sqf,
			totalContractualSpace: contractual.sqm,
			totalContractualSpaceSqf: contractual.sqf,
			shopSize: {
				totalCommercialSpace: commercial.sqm,
				totalCommercialSpaceSqf: commercial.sqf,
				totalContractualSpace: contractual.sqm,
				totalContractualSpaceSqf: contractual.sqf,
				totalSqm: shopSize.totalSqm ?? null,
				totalSqmSqf: shopSize.totalSqmSqf ?? null,
				totalCommercialSpaceEditedIn: null,
				totalContractualSpaceEditedIn: null,
			},
		};
	}

	public getTotalOperationalSpaceForSave(): ILocationOperationalSize {
		const requestData = this.store.requestData();
		const shopSize = requestData?.shopSize ?? {};
		const existing = requestData?.locationOperationalSize;
		const editedIn = shopSize.totalCommercialSpaceEditedIn ?? null;
		const commercial = buildShopSizeSavePair({
			editedIn,
			unitOfMeasure: this.unitOfMeasure || SQM_VALUE,
			displayValue: editedIn === SQFT_VALUE ? shopSize.totalCommercialSpaceSqf : shopSize.totalCommercialSpace,
			loadedSqm: existing?.totalOperationalSpace ?? shopSize.totalCommercialSpace,
			loadedSqf: existing?.totalOperationalSpaceSqf ?? shopSize.totalCommercialSpaceSqf,
		});

		// Build a clean object so a stale SQM/SQF value cannot leak beside the edited unit.
		return {
			locationId: existing?.locationId,
			effectiveDate: existing?.effectiveDate,
			effectiveMonth: existing?.effectiveMonth,
			lastModifiedBy: existing?.lastModifiedBy,
			lastModifiedDate: existing?.lastModifiedDate,
			totalOperationalSpace: commercial.sqm,
			totalOperationalSpaceSqf: commercial.sqf,
		};
	}

	private buildCommercialSavePair(shopSize: IShopSize) {
		const editedIn = shopSize.totalCommercialSpaceEditedIn ?? null;
		return buildShopSizeSavePair({
			editedIn,
			unitOfMeasure: this.unitOfMeasure || SQM_VALUE,
			displayValue: editedIn === SQFT_VALUE ? shopSize.totalCommercialSpaceSqf : shopSize.totalCommercialSpace,
			loadedSqm: shopSize.totalCommercialSpace,
			loadedSqf: shopSize.totalCommercialSpaceSqf,
		});
	}

	private buildContractualSavePair(shopSize: IShopSize) {
		const editedIn = shopSize.totalContractualSpaceEditedIn ?? null;
		return buildShopSizeSavePair({
			editedIn,
			unitOfMeasure: this.unitOfMeasure || SQM_VALUE,
			displayValue: editedIn === SQFT_VALUE ? shopSize.totalContractualSpaceSqf : shopSize.totalContractualSpace,
			loadedSqm: shopSize.totalContractualSpace,
			loadedSqf: shopSize.totalContractualSpaceSqf,
		});
	}

	public setTotalOperationalSpaceEditability() {
		const shopSizeFieldCheck = this.fields.find(f => f.field === 'shopSize');

		if (this.store.isFixedAttributeField(shopSizeFieldCheck)) return;

		const shopSizeFormGroup: FormGroup = this.addEditForm?.get('shopSize') as FormGroup;

		if (!shopSizeFormGroup) return;

		const totalContractualSpaceCtrl: FormControl = shopSizeFormGroup.get(
			'totalContractualSpace',
		) as FormControl;
		const totalCommercialSpaceCtrl: FormControl = shopSizeFormGroup.get(
			'totalCommercialSpace',
		) as FormControl;

		if (this.store.isShopSizeDisabled()) {
			if (totalCommercialSpaceCtrl.enabled) totalCommercialSpaceCtrl.disable();
			if (totalContractualSpaceCtrl.enabled) totalContractualSpaceCtrl.disable();
		} else {
			if (totalCommercialSpaceCtrl.disabled) totalCommercialSpaceCtrl.enable();
			if (totalContractualSpaceCtrl.disabled) totalContractualSpaceCtrl.enable();
		}
	}

	openLocationSizeDataDialog(): void {
		if (!this.store.isLocationExistent()) {
			return;
		}
		const isBusinessTypeFB = this.addEditForm.get('businessType')?.value === BUSINESS_TYPE.FB;
		this.locationFormService.openLocationSizeDataDialog(this.dialog, {
			locationId: this.store.locationId(),
			isBusinessTypeFB,
			dialogWidth: LOCATION_SIZE_DIALOG_WIDTH,
			unitOfMeasure: this.unitOfMeasure,
			environmentInjector: this.environmentInjector,
			viewContainerRef: this.viewContainerRef,
		});
	}

	openTotalOperationDialog(field: LocationAddEditFormField): void {
		const dialogParam: ITotalOperationDialog = {
			field,
			requestData: this.store.requestData(),
			addEditForm: this.addEditForm,
			formErrors: this.store.formErrors(),
			unitOfMeasure: this.unitOfMeasure,
			isLocationExistent: this.store.isLocationExistent(),
		};
		const dialogRef: MatDialogRef<
			LocationManagementTotalOperationDialogComponent,
			ITotalOperationDialogClosePayload
		> = this.openMatDialog(LocationManagementTotalOperationDialogComponent, {
			data: dialogParam,
			width: TOTAL_OPERATION_DIALOG_WIDTH,
			autoFocus: false,
			restoreFocus: false,
		});
		dialogRef
			.afterClosed()
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(payload => this.onTotalOperationalSpaceChange(payload, field));
	}

	preventTypingOverMaxSize($event: KeyboardEvent, field: LocationAddEditFormField): void {
		if (!$event || !field?.maxSizeTypeLimit) {
			return;
		}
	}

	removeZero(
		$event: any,
		field: LocationAddEditFormField,
		subfield?: LocationAddEditFormField | null,
	): void {
		if (field?.readonly || subfield?.readonly) {
			return;
		}
		LocationFormService.filterZeros($event, this.addEditForm, field, subfield);
	}

	onPhoneInputChange(payload: OnFieldChangePayload): void {
		const phoneNumber = payload.eventValue?.target?.value;
		const contactPhoneControl = this.addEditForm.controls['contactNumber'];
		if (phoneNumber && !contactPhoneControl.value) {
			contactPhoneControl.setValue(phoneNumber);
		}
		if (phoneNumber.length > 15) {
			contactPhoneControl.setValue(phoneNumber.slice(0, 15), { emitEvent: false });
		}

		this.fieldChange.emit(payload);
	}

	private onTotalOperationalSpaceChange(
		payload: ITotalOperationDialogClosePayload,
		field: LocationAddEditFormField,
	): void {
		if (!payload) return;

		const { response, hasOperationalDataChanged, displayValue } = payload;
		if (!response || !hasOperationalDataChanged) return;

		const numericDisplay = Number(displayValue ?? 0);
		const formatted = formatShopSizeDisplay(numericDisplay, field.numberOfDigits);

		// Persist effective date without touching canonical SQM/SQF companions here.
		this.store.updateRequestData({
			locationOperationalSize: {
				...this.store.requestData()?.locationOperationalSize,
				effectiveDate: response.locationOperationalSize?.effectiveDate,
			},
		});

		this.shopSizeFieldRef?.applyOperationalSpaceEdit(Number(formatted));

		const shopSizeFormGroup: FormGroup = this.addEditForm.get('shopSize') as FormGroup;
		const totalCommercialSpaceCtrl: FormControl = shopSizeFormGroup.get(
			'totalCommercialSpace',
		) as FormControl;
		this.store.setControlValueIfAllowed(totalCommercialSpaceCtrl, 'totalCommercialSpace', formatted);

		totalCommercialSpaceCtrl.markAsDirty();
		shopSizeFormGroup.markAsDirty();
		this.addEditForm.markAsDirty();
	}

	private openMatDialog<T, D = unknown, R = unknown>(
		component: ComponentType<T>,
		config?: MatDialogConfig<D>,
	): MatDialogRef<T, R> {
		blurActiveElement();
		return this.dialog.open(component, config);
	}
}
