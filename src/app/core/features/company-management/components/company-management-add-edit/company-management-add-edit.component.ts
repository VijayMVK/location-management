import { Component, DestroyRef, HostListener, inject, OnInit, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { CompanyFormSection } from 'app/shared/models/form-section.model';
import { CompanyAddEditFormField } from 'app/shared/models/form-field.model';
import { IRowError } from 'app/shared/models/row-error.model';
import { IRegion } from 'app/shared/models/region.model'
import { ICountry } from 'app/shared/models/country.model';
import { CountryISO } from 'app/shared/enums/country-iso.enum';
import { catchError, of, Subject, switchMap, tap } from 'rxjs';
import { CompanyManagementHistoryDialogService } from '../../services/company-management-history-dialog.service';
import { ICompanyDetails } from 'app/core/features/company-management/models/company-details.model';
import { IOptionGroup } from 'app/shared/models/option-group.model';
import { CompanyFormService } from 'app/core/features/company-management/services/company-form.service';
import { COMPANY_ACTIONS, COMPANY_STATUS } from 'app/shared/constants/company-management-general.constants';
import { FIELDS_CORRECTLY_FILLED_IN } from 'app/shared/constants/location-management-messages.constants';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { StickyHeaderService } from 'app/shared/services/sticky-header.service';
import { CompanyManagementFormData } from './company-management-add-edit.data';
import { CompanyManagementAddEditService } from '../../services/company-management-add-edit.service';
import { ILocationDataSubject } from 'app/shared/models/data-subject.model';
import { CompanyManagementEditabilityService } from '../../services/company-management-editability.service';
import { MatSelect } from '@angular/material/select';
import { HelperService } from 'app/core/services/helper.service';
import { AlertService } from 'app/core/services/alert.service';
import { NgxMatIntlTelInputComponent } from 'ngx-mat-intl-tel-input';
import { CompanyManagementActionsService } from 'app/core/features/company-management/services/company-management-actions.service';
import { _cloneDeep } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { blurActiveElement } from 'app/shared/utils/focus.util';
import { ILookup } from 'app/shared/models/lookup.model';
import { CompanyOpenLocationsWarningDialogComponent } from '../company-open-locations-warning-dialog/company-open-locations-warning-dialog.component';
import { COMPANY_CAROUSEL_ITEMS } from 'app/core/features/company-management/costants/company-carousel-items.constants';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { PreventUnwantedKeysDirective } from 'app/shared/directives/prevent-unwanted-keys.directive';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { NgClass, NgStyle } from '@angular/common';
import { MatButton, MatIconButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatTooltip } from '@angular/material/tooltip';
import { CompanyManagementStatusComponent } from '../company-management-status/company-management-status.component';
import { JhiAlertComponent } from '../../../../components/alert/alert.component';
import { MatAccordion, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle } from '@angular/material/expansion';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatSuffix, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatAutocompleteTrigger, MatAutocomplete } from '@angular/material/autocomplete';
import { MatOptgroup, MatOption } from '@angular/material/core';
import { MatRadioGroup, MatRadioButton } from '@angular/material/radio';
import { HasCellErrorPipe } from '../../../../../shared/pipes/has-cell-error.pipe';
import { DraftTooltipPipe } from 'app/core/features/company-management/pipes/draft-tooltip.pipe';
import { IsCompanyDisabledPipe } from 'app/core/features/company-management/pipes/is-company-disabled.pipe';
import { IsCompanyFieldMandatoryPipe } from 'app/core/features/company-management/pipes/is-company-field-mandatory.pipe';
import { IsSaveDisabledPipe } from 'app/core/features/company-management/pipes/is-save-disabled.pipe';
import { DependentFieldTooltipPipe } from 'app/core/features/company-management/pipes/dependent-field-tooltip.pipe';
import { FieldHasValuePipe } from 'app/core/features/company-management/pipes/field-has-value.pipe';
import { HistoryClassPipe } from 'app/core/features/company-management/pipes/history-class.pipe';


@Component({
    selector: 'jhi-company-management-add-edit',
    templateUrl: './company-management-add-edit.component.html',
    styleUrls: ['../../company-management.scss'],
    standalone: true,
    imports: [NgClass, MatButton, FaIconComponent, MatTooltip, CompanyManagementStatusComponent, JhiAlertComponent, FormsModule, ReactiveFormsModule, MatAccordion, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle, NgStyle, MatIcon, MatFormField, MatInput, MatAutocompleteTrigger, MatAutocomplete, MatOptgroup, MatOption, MatIconButton, MatSuffix, MatLabel, MatSelect, NgxMatIntlTelInputComponent, MatRadioGroup, MatRadioButton, HasCellErrorPipe, DraftTooltipPipe, IsCompanyDisabledPipe, IsCompanyFieldMandatoryPipe, IsSaveDisabledPipe, DependentFieldTooltipPipe, FieldHasValuePipe, HistoryClassPipe]
})
export class CompanyManagementAddEditComponent implements OnInit {
    companyFormService = inject(CompanyFormService);
    companyManagementAddEditService = inject(CompanyManagementAddEditService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    companyManagementEditabilityService = inject(CompanyManagementEditabilityService);
    companyManagementHistoryDialogService = inject(CompanyManagementHistoryDialogService);
    private readonly companyManagementActionsService = inject(CompanyManagementActionsService);
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    private readonly alertService = inject(AlertService);
    helperService = inject(HelperService);
    private readonly activatedRoute = inject(ActivatedRoute);
    stickyHeaderService = inject(StickyHeaderService);
    private readonly formBuilder = inject(FormBuilder);
    dialog = inject(MatDialog);
    private readonly router = inject(Router);
    private readonly lockUtilsService = inject(LockUtilsService);

    @ViewChildren('dropdown') dropdownList: QueryList<MatSelect>;
    @ViewChild('phoneNumberInput') phoneNumberInput: NgxMatIntlTelInputComponent;

    private readonly destroyRef = inject(DestroyRef);

    sections: CompanyFormSection[];
    expandedTabs: boolean[] = [];
    fields: CompanyAddEditFormField[];
    companyManagementFormData: CompanyManagementFormData;
    addEditForm: FormGroup = new FormGroup({});
    requestData: ICompanyDetails = {};
    companyId: number;
    companyDescription: string;
    formErrors: IRowError[] = [];
    COMPANY_ACTIONS = COMPANY_ACTIONS;
    dialogWidth = '500px';
    headers = [{ id: 1, name: 'stickyHeader' }, { id: 2, name: 'nonStickyHeader' }];
    mandatoryFieldsToSaveAsDraft: string[] = ['name', 'code', 'companyLegalName', 'group', 'country', 'region', 'subregion', 'businessUnit', 'division', 'cluster'];
    defaultPhoneCountry: string = CountryISO.Switzerland;
    leavePageAutomatically: boolean;
    companyTitle: string;
    FIELDS_CORRECTLY_FILLED_IN = FIELDS_CORRECTLY_FILLED_IN;
    dataSubject$ = new Subject<ILocationDataSubject>();
    isApproveVisible: boolean;
    isSubmitForApprovalVisible: boolean;
    readonly openLocationsWarningDialogWidth = '600px';

    @HostListener('window:scroll', ['$event'])
    onWindowScroll($event) {
        this.companyFormService.closeSelectableFields(this.dropdownList, $event);
        this.stickyHeaderService.switchBetweenStickyAndNonStickyHeader();
    }

    constructor() {
        this.companyManagementFormData = new CompanyManagementFormData(
            this.companyManagementAddEditService,
            this.helperService,
            this.dataSubject$
        );
    }

    ngOnInit() {
        this.dataSubject$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.listenToDataChanges(resp);
        });
        this.activatedRoute.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: any) => {
            if (data.id) {
                this.companyId = data.id;
            }
            this.getCompanyDetails();
        });
    }

    getCompanyDetails(): void {
        if (this.isCompanyExistent()) {
            this.lockUtilsService.listenToLockExtension(this.companyId, RESOURCE_TYPE.COMPANY);
            this.companyManagementAddEditService
                .getCompanyDetails(this.companyId)
                .pipe(
                    tap(resp => {
                        this.mapCompanyDetailsToForm(resp);
                        this.companyDescription = resp.name;
                        this.companyTitle = this.companyFormService.getTitle(this.isCompanyExistent(), this.companyDescription);
                        this.getSectionsAndFields();
                        this.disableNonFinalStatusFields();
                        this.mapCountryToContactPhoneNumber();
                        this.setFieldsEditability();
                        this.setActionsVisibility();
                    }),
                    switchMap(() =>
                        this.companyManagementAddEditService.getCompanyValidations(this.companyId).pipe(
                            tap(validationErrors => {
                                this.formErrors = this.companyFormService.getFormErrors(validationErrors || {});
                            }),
                            catchError(err => {
                                this.alertService.error(err?.error?.message ?? 'Validation request failed', null, null);
                                return of(null);
                            })
                        )
                    ),
                    takeUntilDestroyed(this.destroyRef)
                )
                .subscribe();
        } else {
            this.companyTitle = this.companyFormService.getTitle(this.isCompanyExistent(), this.companyDescription);
            this.getSectionsAndFields();
            this.mapCountryToContactPhoneNumber();
            this.setFieldsEditability();
            this.setEquityCompanyDefaultValue();
            this.setPaxIncludedDefaultValue();
            this.setReportingActiveStatusDefaultValue();
            this.setActionsVisibility();
        }
    }

    setFieldsEditability(): void {
        this.setGroupEditability();
        this.setReportingActiveStatusEditability();
    }

    setGroupEditability(): void {
        if (this.companyManagementEditabilityService.isGroupEditable(this.requestData)) {
            this.addEditForm.controls['group'].enable();
        } else {
            this.addEditForm.controls['group'].disable();
        }
    }

    setReportingActiveStatusEditability(): void {
        if (this.companyManagementEditabilityService.isReportingActiveStatusEditable()) {
            this.addEditForm.controls['reportingActiveStatus'].enable();
        } else {
            this.addEditForm.controls['reportingActiveStatus'].disable();
        }
    }

    setEquityCompanyDefaultValue(): void {
        const equityCompanyCtrl = this.addEditForm.get('isEquity');
        const equityCompanyField = this.fields.find(f => f.field === 'isEquity');
        equityCompanyCtrl?.setValue(equityCompanyField.defaultValue);
    }

    setPaxIncludedDefaultValue(): void {
        const paxIncludedCtrl = this.addEditForm.get('isPaxIncluded');
        const paxIncludedField = this.fields?.find(f => f.field === 'isPaxIncluded');
        paxIncludedCtrl?.setValue(paxIncludedField?.defaultValue);
    }

    setReportingActiveStatusDefaultValue(): void {
        const reportingActiveStatusCtrl = this.addEditForm.get('reportingActiveStatus');
        const reportingActiveStatusField = this.fields?.find(f => f.field === 'reportingActiveStatus');
        reportingActiveStatusCtrl?.setValue(reportingActiveStatusField?.defaultValue);
    }

    mapCompanyDetailsToForm(resp: ICompanyDetails): void {
        this.requestData = resp;

        if (this.requestData.country) {
            this.requestData.country.label = this.helperService.setLabelOnEntity(resp.country, ['code', 'name']);
        }

        if (this.requestData.region) {
            this.requestData.region.label = this.helperService.setLabelOnEntity(resp.region, ['code', 'name'], 'shortName');
        }

        if (this.requestData.subregion) {
            this.requestData.subregion.label = this.helperService.setLabelOnEntity(resp.subregion, ['code', 'name'], 'shortName');
        }

        if (this.requestData.businessUnit) {
            this.requestData.businessUnit.label = this.helperService.setLabelOnEntity(resp?.businessUnit, ['code', 'name']);
        }

        if (this.requestData.currency) {
            this.requestData.currency.label = this.helperService.setLabelOnEntity(resp.currency, ['code', 'description']);
        }

        if (this.requestData.reportingCurrency) {
            this.requestData.reportingCurrency.label = this.helperService.setLabelOnEntity(resp.currency, ['code', 'description']);
        }

        if (this.requestData?.companyStatus) {
            this.requestData.companyStatus.label = this.helperService.setLabelOnEntity(resp.companyStatus, ['code']);
        }

        if (this.requestData?.reportingActiveStatus) {
            this.requestData.reportingActiveStatus.label = this.helperService.setLabelOnEntity(resp.reportingActiveStatus, ['code']);
        }

        if (this.requestData?.contactPhoneNumber?.length > 1 && this.requestData.contactNumberPrefix && !this.requestData.contactPhoneNumber.startsWith(this.requestData.contactNumberPrefix)) {
            this.requestData.contactPhoneNumber = this.requestData.contactNumberPrefix + this.requestData.contactPhoneNumber;
        }
    }

    getSectionsAndFields(): void {
        this.sections = _cloneDeep(this.companyFormService.getFormSections());
        this.expandedTabs = this.helperService.initializeExpandedTabs(this.sections.length);
        this.fields = this.sections.flatMap(s => s.fields);
        this.addEditForm = this.companyFormService.initFormControls(this.fields, this.requestData, this.formBuilder);
        this.companyManagementFormData.loadInitialData(this.requestData);
        this.disableAllChildFields();
        this.onFormChange();
        this.removeErrorsOnOptionalFields();
    }

    private disableAllChildFields(): void {
        const childFields = this.fields.filter(f => f.parentField && !f.alwaysDisabled);
        for (const childField of childFields) {
            if (this.parentFieldIsEmpty(childField)) {
                this.addEditForm.controls[childField.formControlName].disable();
            }
        };
    }

    private listenToDataChanges(resp: ILocationDataSubject): void {
        if (!resp?.value) {
            return;
        }
        const ctrl = this.addEditForm?.controls?.[resp.field];
        if (!ctrl) {
            return;
        }
        const shouldDisable =
            resp.field === 'region' ||
            (resp.initial && (resp.field === 'subregion' || resp.field === 'businessUnit'));
        if (shouldDisable) {
            ctrl.disable();
        }
        ctrl.setValue(resp.value);
        if (!resp.ignoreReset) {
            if (resp.field === 'region') {
                this.onRegionChange(resp.value);
            } else if (resp.field === 'subregion') {
                this.onSubRegionChange(resp.value);
            }
        }
        const targetField = this.fields.find(field => field.field === resp.field);
        this.removeFormError(targetField);
    }

    onFormChange(): void {
        this.addEditForm.valueChanges?.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(val => {
            this.requestData = {
                ...this.requestData,
                ...val
            };
            if (this.phoneNumberInput?.selectedCountry?.dialCode) {
                this.requestData.contactNumberPrefix = '+' + this.phoneNumberInput.selectedCountry.dialCode;
            }
            this.companyManagementEditabilityService.setRequestData(this.requestData);
        });

        this.listenToCompanyStatusValueChanges();

    }

    private listenToCompanyStatusValueChanges(): void {
        const companyStatusValueChangesEvent = this.addEditForm.get('companyStatus').valueChanges;
        companyStatusValueChangesEvent.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: (compStatus: ILookup) => {
                this.checkOpenLocations(compStatus);
            }
        });
    }

    private checkOpenLocations(compStatus: ILookup): void {
        if (compStatus?.code !== 'CLOSED' || !this.isCompanyExistent()) {
            return;
        }

        this.companyManagementAddEditService.hasOpenLocations(this.companyId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    if (resp.hasOpenLocations) {
                        this.displayOpenLocationsWarningDialogWarningDialog();
                    }
                }
            });
    }

    private displayOpenLocationsWarningDialogWarningDialog(): void {
        blurActiveElement();
        this.dialog.open(CompanyOpenLocationsWarningDialogComponent, {
            width: this.openLocationsWarningDialogWidth,
            autoFocus: false,
            restoreFocus: false
        });
    }

    private removeFormError(field: CompanyAddEditFormField): void {
        const fieldName = field.field;
        const isMandatory = this.isFieldMandatory(field);
        const fieldCtrl = this.addEditForm.controls?.[fieldName];
        if (!fieldCtrl || (!fieldCtrl.value && isMandatory)) {
            return;
        }
        const remainingErrors = this.formErrors.filter(err => err.fieldName !== fieldName);
        this.formErrors = remainingErrors;
    }

    private removeErrorsOnOptionalFields(): void {
        const conditionalFieldThatAreNotMandatory = this.fields.filter(field => !this.isFieldMandatory(field));
        for (const field of conditionalFieldThatAreNotMandatory) {
            this.removeFormError(field)
        }
    }

    isCompanyExistent(): boolean {
        return !!this.companyId;
    }

    isFieldMandatory(field: CompanyAddEditFormField): boolean {
        return this.companyFormService.isFieldMandatory(field);
    }

    isFieldDisabled(field: CompanyAddEditFormField): boolean {
        if (this.companyFormService.isFormInFinalStatus(this.requestData) && !this.companyFormService.isEditableInFinalStatus(field)) {
            return true;
        }

        if (field.alwaysDisabled) {
            return true;
        }

        if (!!this.fieldHasParent(field) && this.parentFieldIsEmpty(field)) {
            return true;
        }

        if (this.fieldHasSingleOption(field)) {
            return true;
        }

        if (field.field === 'group') {
            return !this.companyManagementEditabilityService.isGroupEditable(this.requestData);
        }

        if (field?.field === 'reportingActiveStatus') {
            return !this.companyManagementEditabilityService.isReportingActiveStatusEditable();
        }

        return false;
    }

    private disableNonFinalStatusFields(): void {
        if (!this.companyFormService.isFormInFinalStatus(this.requestData)) {
            return;
        }
        for (const f of this.fields) {
            if (!this.companyFormService.isEditableInFinalStatus(f)) {
                this.addEditForm.controls[f.field]?.disable();
            }
        }
    }

    mapCountryToContactPhoneNumber(): void {
        const twoDigitCodesCountries: string[] = Object.keys(CountryISO).map(key => CountryISO[key].toLowerCase());
        const countryCtrl = this.addEditForm.controls['country'];
        const countryValue: ICountry = countryCtrl.value;

        if (!countryValue) {
            this.requestData.countryISO = this.defaultPhoneCountry;
            return;
        }

        if (twoDigitCodesCountries.includes(countryValue.code.toLowerCase())) {
            this.requestData.countryISO = countryValue.code.toLowerCase();
        } else {
            this.requestData.countryISO = this.defaultPhoneCountry;
        }
    }

    getSelectedCountry(): any {
        let defaultCountry = {
            name: 'Switzerland (Schweiz)',
            iso2: 'ch',
            dialCode: '41',
            priority: 0,
            flagClass: 'CH',
        };

        if (!this.phoneNumberInput) {
            return;
        }
            const selectedCountry = this.phoneNumberInput.allCountries.find(country => {
                return country.iso2 === this.requestData.countryISO;
            });
            this.phoneNumberInput.selectedCountry = selectedCountry ?? defaultCountry;

    }

    private fieldHasSingleOption(field: CompanyAddEditFormField): boolean {
        return (
            (field.field === 'region' || field.field === 'subregion' || field.field === 'businessUnit' ) &&
            this.companyManagementFormData[field.options]?.length === 1
        );
    }

    private fieldHasParent(field: CompanyAddEditFormField): boolean {
        return !!field.parentField;
    }

    private parentFieldIsEmpty(field: CompanyAddEditFormField): boolean {
        const parentFieldCtrl = this.addEditForm.controls[field.parentField];
        return !parentFieldCtrl.value;
    }

    onFieldChange(field: CompanyAddEditFormField, eventValue: any): void {
        this.removeFormError(field);
        this.removeErrorsOnOptionalFields();
        if (!field.onChange) {
            return;
        }
        if (field.inputType === 'dropdown' && eventValue.value === undefined) {
            return;
        }
        this[field.onChange](eventValue.target ? eventValue.target.value : eventValue.value);
    }

    onCountryChange(countryValue: ICountry): void {
        this.resetChildFields('country');
        this.enableOrDisableChildFields('country');
        this.mapCountryToContactPhoneNumber();
        this.companyManagementFormData.loadRegions(countryValue.id, false);
    }

    onRegionChange(regionValue: IRegion): void {
        this.resetChildFields('region');
        this.enableOrDisableChildFields('region');
        const countryValue: ICountry = this.addEditForm.controls['country'].value;
        this.companyManagementFormData.loadSubregions(countryValue.id, regionValue.id, this.requestData.subregion, false);
    }

    onSubRegionChange(subregionValue: IRegion): void {
        this.resetChildFields('subregion');
        this.enableOrDisableChildFields('subregion');
        this.companyManagementFormData.loadBusinessUnits(subregionValue.code, this.requestData.businessUnit);
    }

    onPhoneNumberUpdate(phoneNumber: string) {
        const contactPhoneControl = this.addEditForm.controls['contactPhoneNumber'];
        if (phoneNumber && !contactPhoneControl.value) {
            contactPhoneControl.setValue(phoneNumber);
        }
        if (phoneNumber.length > 15) {
            contactPhoneControl.setValue(phoneNumber.slice(0, 15) , { emitEvent: false });
        }
    }

    private enableOrDisableChildFields(parentFieldName: string): void {
        const childFields = this.fields.filter(f => f.parentField === parentFieldName && !f.alwaysDisabled);
        if (!childFields.length) {
            return;
        }
        for (const childField of childFields) {
            if (this.isFieldDisabled(childField)) {
                this.addEditForm.controls[childField.formControlName].reset();
                this.addEditForm.controls[childField.formControlName].disable();
            } else {
                this.addEditForm.controls[childField.formControlName].enable();
            }
            this.enableOrDisableChildFields(childField.field);
        };
    }

    private resetChildFields(fieldName: string): void {
        for (const f of this.fields) {
            if (f.parentField === fieldName) {
                this.resetField(f.field);
                this.clearFieldOptions(f);
            }
        }
    }

    private resetField(fieldName: string): void {
        const field = this.fields.find(f => f.field === fieldName);
        this.helperService.resetField(field, this.addEditForm);
        this.resetChildFields(fieldName);
    }

    onFieldBlur(field: any, event: any, fieldValue?: any, index?: number, col?: any): void {
        if (this.isRelatedTargetMatOption(event)) return;
        if (field.inputType === 'text') {
            this.trimTextFieldValue(field);
            fieldValue = (fieldValue ?? '').trim();
        }
        this.checkAsyncField(field, fieldValue);
        this.callOnBlurCallbacks(field, event, fieldValue, index, col);
        const control = this.getFormControl(field, index, col);
        this.handleControlValue(control, event, field, col);
    }

    private isRelatedTargetMatOption(event: any): boolean {
        return event.relatedTarget?.nodeName === 'MAT-OPTION';
    }

    private trimTextFieldValue(field: any): void {
        const control = this.addEditForm.controls[field.formControlName];
        const formValue = control?.value;
        control?.setValue((formValue ?? '').trim());
    }

    private callOnBlurCallbacks(field: any, event: any, fieldValue: any, index?: number, col?: any): void {
        if (field.onBlur) {
            this[field.onBlur](field, event, fieldValue, index);
        }
        if (field.table && col?.onBlur) {
            this[col.onBlur](field, event, fieldValue, index, col);
        }
    }

    private getFormControl(field: any, index?: number, col?: any): FormControl {
        if (index === undefined || Number.isNaN(index)) {
            return field.formControl;
        }
        let control = field.formControl.controls[index];
        if (field.table && col) {
            control = control.controls[col.field];
        }
        return control;
    }

    private handleControlValue(control: FormControl, event: any, field: any, col?: any): void {
        const inputType = col ? col.inputType : field.inputType;
        if (inputType === 'text' && event.target.value === '') {
            control.setValue(null);
            return;
        }
        if (inputType === 'number') {
            const value = Number(control.value);
            if (value < 0) {
                control.setValue(Math.abs(value));
            }
            if (!Number.isNaN(Number.parseInt(event.target.value, 10)) && event.target.value === '') {
                control.setValue(null);
            }
        }
    }  

    checkAsyncField(field: CompanyAddEditFormField, fieldValue: string): void {
        const fieldsWithDuplicates = ['name', 'code', 'sapCode', 'hfmCode'];
        if (!fieldsWithDuplicates.includes(field.field) || !fieldValue) {
            return;
        }

        const params = {
            fieldName: field.field,
            value: fieldValue,
            ...(this.isCompanyExistent() ? { id: this.companyId } : {})
        };

        this.companyManagementAddEditService.checkDuplicateFieldAsync(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe((resp: any) => {
            this.formErrors = this.formErrors.filter((err: IRowError) => err.fieldName !== field.field);
            if (resp.body) {
                this.formErrors.push({
                    fieldName: resp.body.fieldName,
                    errorMessage: resp.body.errorMessage
                });
            }
        });
    }

    onAutocompleteSearch(field: CompanyAddEditFormField, event: any): void {
        if (field.onSearch) {
            this[field.onSearch](field, event);
        }
    }

    onFEFilteringSearch(field: CompanyAddEditFormField, event: any): void {
        const unwantedKeysDirective = new PreventUnwantedKeysDirective();
        if (!!event.key && unwantedKeysDirective.unwantedKeys.includes(event.key.toLowerCase())) {
            return;
        }

        const query = event.target.value;
        if (field.isGrouped) {
            this.companyManagementFormData.autocompleteOptions = this.companyManagementFormData[field.options]
                .map((group: IOptionGroup) => {
                    const mappedGroup: IOptionGroup = {
                        groupLetter: group.groupLetter,
                        options: group.options.filter(option => {
                            const value = field.labelToDisplay ? option[field.labelToDisplay] : option;
                            return value.toLowerCase().includes(query.toLowerCase());
                        })
                    };
                    return mappedGroup;
                })
                .filter((group: IOptionGroup) => !!group.options && !!group.options.length);
        } else {
            this.companyManagementFormData.autocompleteOptions = this.companyManagementFormData[field.options].filter(option =>
                option.label.toLowerCase().includes(query.toLowerCase())
            );
        }
    }

    onCompanyStatusSearch(field: CompanyAddEditFormField, event: any) {
        const query = event?.target?.value;
        this.companyManagementFormData.loadCompanyStatuses(query);
    }

    onReportingActiveStatusSearch(field: CompanyAddEditFormField, event: any) {
        const query = event?.target?.value;
        this.companyManagementFormData.loadReportingActiveStatuses(query);
    }

    private onAutocompleteBlur(field: CompanyAddEditFormField, event, fieldValue: any, index?: any): void {
        if (typeof fieldValue === 'string') {
            this.helperService.resetField(field, this.addEditForm);
        }
    }

    saveCompany(action: string): void {
        let method: string = '';

        switch (action) {
            case COMPANY_ACTIONS.SAVE_AS_DRAFT:
                method = 'saveCompanyAsDraft';
                break;
            case COMPANY_ACTIONS.SAVE_SUBMITTED:
                method = 'saveCompanyAsSubmit';
                break;
            case COMPANY_ACTIONS.APPROVE:
                method = 'saveCompanyAsApprove';
                break;
            default:
                return;
        }

        const commpanyDetail: ICompanyDetails = this.mapFormToCompanyDetails(this.addEditForm.getRawValue());
        const id = this.isCompanyExistent() ? this.companyId : undefined;

        this.parsingInProgressService.openParsingInProgressDialog(COMPANY_CAROUSEL_ITEMS);
        this.companyManagementAddEditService[method](commpanyDetail, id)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.updateAfterSave(resp);
                },
                error: err => {
                    this.formErrors = this.companyFormService.mapErrorMessages(err);
                    this.onError();
                    this.parsingInProgressService.closeParsingInProgressDialog();
                }
            });
    }

    setActionsVisibility(): void {
        this.isSubmitForApprovalVisible = this.companyManagementActionsService.isSubmitForApprovalVisible(this.requestData);
        this.isApproveVisible = this.companyManagementActionsService.isApproveVisible(this.requestData);
    }

    updateAfterSave(resp: any): void {
        this.onSuccess();
        this.requestData = resp.body;
        this.companyId = resp.body.id;
        this.companyDescription = resp.body.name;
        this.companyTitle = this.companyFormService.getTitle(this.isCompanyExistent(), this.companyDescription);
        this.parsingInProgressService.closeParsingInProgressDialog();
        if ([COMPANY_STATUS.SUBMITTED, COMPANY_STATUS.NEW_PENDING_APPROVAL, COMPANY_STATUS.CHANGE_PENDING_APPROVAL].includes(this.requestData.requestStatus)) {
            this.leavePageAutomatically = true;
            this.router.navigate(['/companies/overview']);
            return;
        }
        this.disableNonFinalStatusFields();
        this.mapCountryToContactPhoneNumber();
        this.setFieldsEditability();
        this.setActionsVisibility();
        this.formErrors = this.companyFormService.getFormErrors(resp.body.fieldsWithErrors);
    }

    mapFormToCompanyDetails(requestData: ICompanyDetails): any {
        this.trimSpacesFromFreeTextFields(requestData);
        return {
            ...requestData,
            contactNumberPrefix: '+' + this.phoneNumberInput.selectedCountry.dialCode,
            contactPhoneNumber: this.phoneNumberInput.phoneNumber?.length ? this.phoneNumberInput.phoneNumber : null,
            fieldsWithErrors: {}
        };
    }

    trimSpacesFromFreeTextFields(data: ICompanyDetails) {
        for (const key of Object.keys(data)) {
            const field = this.fields.find(f => f.field === key);

            if (field?.inputType === 'text' && !!data[key]) {
                data[key] = data[key].trim();
            }
        };
    }

    clearField(field: CompanyAddEditFormField, event: any): void {
        if (event?.target?.value === '') {
            return;
        }

        this.helperService.resetField(field, this.addEditForm);
        this.enableOrDisableChildFields(field.field);
    }

    private clearFieldOptions(field: CompanyAddEditFormField) {
        this.companyManagementFormData[field.options] = null;
    }

    private onSuccess(): void {
        const successMessage = `The company ${this.requestData.name} was successfully ${this.isCompanyExistent() ? 'updated!' : 'created!'
            }`;
        this.alertService.success(successMessage, null, null);
    }

    onError(): void {
        const errorMessage = this.isCompanyExistent()
            ? `The company ${this.requestData.name} was not updated!`
            : `Company was not created!`;
        this.alertService.error(errorMessage, null, null);
    }

    // trackById(index, item) {
    //     return item.id;
    //   }

    //   trackByName(index, item) {
    //     return item.name;
    //   }

    //   trackByGroupLetter(index, item) {
    //     return item.groupLetter;
    //   }

    //   trackByObjectItself(index, item) {
    //     return item;
    //   }

    //   trackByVariousProperties(index, item) {
    //     if (item.id) {
    //       return item.id;
    //     } else if (item.name) {
    //       return item.name;
    //     } else {
    //       return item;
    //     }
    //   }

    navigateBack(): void {
        this.companyFormService.navigateBack();
    }
}