import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { AbstractControl, UntypedFormArray, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxChange, MatCheckbox } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { IManagementOperation } from 'app/core/features/configuration/operations/models/operation-management.model';
import { ITransitLocation } from 'app/core/features/configuration/shared/models/transit-location.model';
import { FIELDS_CORRECTLY_FILLED_IN } from 'app/shared/constants/location-management-messages.constants';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { ICompany } from 'app/shared/models/company.model';
import { OperationFormField } from 'app/shared/models/form-field.model';
import { IRowError } from 'app/shared/models/row-error.model';
import { ICountry } from 'app/shared/models/country.model';
import { AlertService } from 'app/core/services/alert.service';
import { HelperService } from 'app/core/services/helper.service';
import { ConfigurationFormService } from '../../../configuration-form.service';
import { CountriesService } from '../../../countries/services/countries.service';
import { OperationsService } from '../../services/operations.service';
import { OPERATIONS_FORM_FIELDS } from 'app/core/features/configuration/operations/constants/operations-form-field.constants';
import { INCLUDED_IN_PAX_OPTIONS } from 'app/shared/constants/binary-options.constants';
import { _cloneDeep } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { MatButton, MatIconButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatTooltip } from '@angular/material/tooltip';
import { JhiAlertComponent } from '../../../../../components/alert/alert.component';
import { NgClass } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { NgSelectComponent, NgHeaderTemplateDirective, NgOptionTemplateDirective, NgMultiLabelTemplateDirective } from '@ng-select/ng-select';
import { MatAutocompleteTrigger, MatAutocomplete } from '@angular/material/autocomplete';
import { MatOption } from '@angular/material/core';
import { MatRadioGroup, MatRadioButton } from '@angular/material/radio';
import { HasCellErrorPipe } from '../../../../../../shared/pipes/has-cell-error.pipe';
import { GetFieldErrorPipe } from 'app/shared/pipes/get-field-error.pipe';
import { IsFieldDisabledOperations } from 'app/core/features/configuration/operations/pipes/field-disabled-operations.pipe';
import { IRadio } from 'app/core/features/company-management/models/radio.model';

@Component({
    selector: 'jhi-operations-add-edit',
    templateUrl: './operations-add-edit.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [MatButton, FaIconComponent, MatTooltip, JhiAlertComponent, FormsModule, NgClass, MatIcon, MatFormField, MatInput, ReactiveFormsModule, NgSelectComponent, NgHeaderTemplateDirective, MatCheckbox, NgOptionTemplateDirective, NgMultiLabelTemplateDirective, MatAutocompleteTrigger, MatAutocomplete, MatOption, MatIconButton, MatSuffix, MatRadioGroup, MatRadioButton, HasCellErrorPipe, GetFieldErrorPipe, IsFieldDisabledOperations]
})
export class OperationsAddEditComponent implements OnInit {
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    configurationFormService = inject(ConfigurationFormService);
    operationsService = inject(OperationsService);
    countriesService = inject(CountriesService);
    alertService = inject(AlertService);
    activatedRoute = inject(ActivatedRoute);
    helperService = inject(HelperService);
    private readonly formBuilder = inject(UntypedFormBuilder);
    dialog = inject(MatDialog);
    router = inject(Router);
    private readonly lockUtilsService = inject(LockUtilsService);

    private readonly destroyRef = inject(DestroyRef);

    fields: OperationFormField[];
    operationId: number;
    requestData: IManagementOperation = { includedInPax: null };
    includedInPaxRadioOptions: IRadio[] = INCLUDED_IN_PAX_OPTIONS;
    addEditForm: UntypedFormGroup = new UntypedFormGroup({});
    formErrors: IRowError[] = [];
    countries: ICountry[];
    companies: ICompany[];
    transitLocations: ITransitLocation[];
    discardDialogWidth = '500px';
    transitLocationMultipleInput: ITransitLocation;
    numberOfTotalCompanies: number;
    operationDescription: string;
    FIELDS_CORRECTLY_FILLED_IN = FIELDS_CORRECTLY_FILLED_IN;

    ngOnInit() {
        this.fields = _cloneDeep(OPERATIONS_FORM_FIELDS);
        this.activatedRoute.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: any) => {
            if (data.id) {
                this.operationId = data.id;
                this.lockUtilsService.listenToLockExtension(this.operationId, RESOURCE_TYPE.OPERATION);
                this.getTransitLocationDetails();
            } else {
                this.addEditForm = this.configurationFormService.initFormControls(this.fields, this.requestData, this.formBuilder);
                this.listenToFormChanges();
                this.operationDescription = 'New Avolta Operation';
            }
        });
    }

    listenToFormChanges(): void {
        this.addEditForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(val => {
            this.requestData = {
                ...this.requestData,
                ...val
            };
        });
    }

    isOperationExistent(): boolean {
        return !!this.operationId;
    }

    getTransitLocationDetails(): void {
        this.operationsService
            .getOperationDetails(this.operationId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.mapOperationToForm(resp);
                this.addEditForm = this.configurationFormService.initFormControls(this.fields, this.requestData, this.formBuilder);
                this.operationDescription = `Edit Operation: ${this.requestData.name}`;
                this.listenToFormChanges();
                this.disableEntityExistentFields();
                this.enableCompaniesField();
            });
    }

    private enableCompaniesField(): void {
        if (this.requestData.country) {
            this.addEditForm.controls['companies'].enable();
            const params = {
                countryId: this.requestData.country.id
            };
            this.operationsService
                .getAllCompaniesByCountry(params)
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe(resp => {
                    this.numberOfTotalCompanies = resp.body.length;
                });
        }
    }

    mapOperationToForm(resp: IManagementOperation) {
        this.requestData = {
            ...resp,
            country: resp.country ? { ...resp.country, label: this.helperService.setLabelOnEntity(resp.country, ['code', 'name']) } : null,
            companies: this.helperService.addLabelAndSortByCode(resp.companies, ['code', 'name']),
            transitLocations: this.getSortedTransitLocations(resp.transitLocations),
            includedInPax: resp.includedInPax ?? null
        };
    }

    getSortedTransitLocations(transitLocations: ITransitLocation[]): ITransitLocation[] {
        return transitLocations.sort((a, b) => a.iata > b.iata ? 1 : -1);
    }

    disableEntityExistentFields(): void {
        const fieldsDisabledOnExistentEntity = this.fields.filter(f => f.disabledIfEntityExistent);
        for (const f of fieldsDisabledOnExistentEntity) {
            this.addEditForm.controls[f.field].disable();
        }
    }

    getAddButtonTooltip(field: OperationFormField): string {
        if (!this.operationId) {
            return 'Make sure to save the operation first.';
        } else if (!this[field.multipleInputName]) {
            return `Field ${field.label} cannot be empty.`;
        }
    }

    isAddButtonDisabled(field: OperationFormField): boolean {
        return !this[field.multipleInputName] || !this.operationId;
    }

    onAutocompleteSearch(field: OperationFormField, event: any): void {
        if (!field.onSearch) {
            return;
        }
        this[field.onSearch](event);
    }

    onCountrySearch(event: any): void {
        const params = {
            page: 0,
            size: ITEMS_PER_PAGE,
            query: event.target.value
        };

        this.countriesService.getCountries(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.countries = this.helperService.addLabelAndSortByCode(resp.body['content'], ['code', 'name']);
        });
    }

    onCompanySearch(event: any): void {
        const params = {
            page: 0,
            size: ITEMS_PER_PAGE,
            query: event ? event.term : '',
            countryId: this.requestData.country.id
        };

        this.operationsService
            .getPagedCompaniesByCountry(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.companies = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
            });
    }

    onTransitLocationSearch(event: any): void {
        const params = {
            page: 0,
            size: ITEMS_PER_PAGE,
            query: event.target.value,
            countryId: this.requestData.country.id
        };

        this.operationsService
            .getTransitLocationsByCountry(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.transitLocations = this.helperService.addLabelToElements(resp.body, ['iata', 'name']);
                this.transitLocations = this.helperService.sortByLabel(this.transitLocations);
            });
    }

    onFieldChange(field: OperationFormField, event: any): void {
        if (!field.onChange) {
            return;
        }
        this[field.onChange](event);
    }

    changeFieldType(field: string, fieldType: string): void {
        this.fields.find(f => f.field === field).inputType = fieldType;
    }

    onCountryChange(): void {
        const companyFieldName = 'companies';
        this.enableOrDisableField(companyFieldName, 'enable');

        const transitLocationFieldName = 'transitLocations';
        this.enableOrDisableField(transitLocationFieldName, 'enable');
    }

    private enableOrDisableField(field: string, method: string) {
        this.addEditForm.controls[field][method]();
    }

    onFieldBlur(field: any, event: any, fieldValue?: any, index?: number, col?: any): void {
        if (this.shouldReturnOnBlur(event)) {
            return;
        }

        this.handleTextInputBlur(field, event);

        if (field.onBlur) {
            this.invokeCustomOnBlur(field, event, fieldValue, index);
        }

        const control = this.getControl(field, index, col);
        const inputType = col ? col.inputType : field.inputType;

        this.handleInputValue(control, inputType, event);
    }

    shouldReturnOnBlur(event: any): boolean {
        return event?.relatedTarget?.nodeName === 'MAT-OPTION';
    }

    handleTextInputBlur(field: any, event: any): void {
        if (field.inputType === 'text') {
            const formValue = this.addEditForm.controls[field.formControlName].value;
            this.addEditForm.controls[field.formControlName].setValue((formValue || '').trim());
        }
    }

    invokeCustomOnBlur(field: any, event: any, fieldValue?: any, index?: number): void {
        this[field.onBlur](field, event, fieldValue, index);
    }

    getControl(field: any, index?: number, col?: any): UntypedFormControl {
        let control: UntypedFormControl;
        if (index === undefined || Number.isNaN(index)) {
            control = field.formControl;
        } else {
            control = field.formControl.controls[index];
            if (field.table && col) {
                control = control['controls'][col.field];
            }
        }
        return control;
    }

    handleInputValue(control: UntypedFormControl, inputType: string, event: any): void {
        if (inputType === 'text' && event?.target?.value === '') {
            control.setValue(null);
        } else if (inputType === 'number') {
            this.handleNumberInputValue(control, event);
        }
    }

    handleNumberInputValue(control: UntypedFormControl, event: any): void {
        if (Number(control.value) < 0) {
            control.setValue(Math.abs(control.value));
        }

        if (!Number.isNaN(Number.parseInt(event?.target?.value, 10))) {
            if (event?.target?.value === '') {
                control.setValue(null);
            }
        }
    }

    onMultipleInputClear(field: OperationFormField, event, fieldValue: any, index?: any): void {
        if (typeof fieldValue === 'string') {
            delete this[field.multipleInputName];
        }
    }

    onAutocompleteBlur(field: OperationFormField, event, fieldValue: any, index?: any): void {
        if (typeof fieldValue === 'string') {
            this.clearField(field);
        }
    }

    onFieldSelectAll(field: OperationFormField, event: MatCheckboxChange): void {
        this.addEditForm.controls[field.field].reset();

        if (!field.onSelectAll) {
            return;
        }
        this[field.onSelectAll](event);
    }

    selectAllCompanies(event: MatCheckboxChange): void {
        const companiesField: OperationFormField = this.fields.find(f => f.field === 'companies');

        if (event.checked) {
            const params = {
                countryId: this.requestData.country.id
            };
            this.operationsService
                .getAllCompaniesByCountry(params)
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe(resp => {
                    const companiesCtrl: AbstractControl = companiesField.formControl;
                    companiesCtrl.setValue(resp.body);
                    this.numberOfTotalCompanies = resp.body.length;
                });
        } else {
            this.clearField(companiesField);
        }
    }

    allOptionsSelected(field: OperationFormField): boolean {
        if (!field.allOptionsSelected) {
            return;
        }
        return this[field.allOptionsSelected]();
    }

    allCompaniesAreSelected(): boolean {
        const companiesFormControl = this.addEditForm.controls['companies'];
        if (!companiesFormControl.value) {
            return false;
        }
        const numberOfSelectedCompanies = companiesFormControl.value.length;
        return numberOfSelectedCompanies === this.numberOfTotalCompanies;
    }

    isOptionSelected(field: OperationFormField, item: any): boolean {
        if (!field.isOptionSelected) {
            return;
        }
        return this[field.isOptionSelected](item);
    }

    isCompanySelected(item: any): boolean {
        return this.requestData?.companies?.map(c => c?.id)?.includes(item?.id);
    }

    save(): void {
        if (this.isOperationExistent()) {
            this.updateExistingOperation();
        } else {
            this.saveNewOperation();
        }
    }

    updateExistingOperation(): void {
        const mappedRequestData = this.mapFormToOperation();
        this.operationsService
            .saveExistingOperation(this.operationId, mappedRequestData)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.requestData = resp.body;
                    this.operationDescription = `Edit Operation: ${this.requestData.name}`;
                    this.onSuccess();
                    this.formErrors = [];
                },
                error: (err) => {
                    this.onError();
                    this.formErrors = this.configurationFormService.mapErrorMessages(err);
                }
            });
    }

    saveNewOperation(): void {
        const mappedRequestData = this.mapFormToOperation();
        this.operationsService
            .saveNewOperation(mappedRequestData)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.disableEntityExistentFields();
                    this.onSuccess();
                    this.requestData = resp.body;
                    this.operationId = resp.body.id;
                    this.operationDescription = `Edit Operation: ${this.requestData.name}`;
                },
                error: (err) => {
                    this.onError();
                    this.formErrors = this.configurationFormService.mapErrorMessages(err);
                }
            });
    }

    mapFormToOperation(): IManagementOperation {
        const mappedData: IManagementOperation = {
            ...this.requestData,
            companies: this.requestData.companies.map(c => {
                const { id, code, name } = c;
                return { id, code, name };
            }),
            includedInPax: this.getIncludedInPaxFormValue()
        };
        return mappedData;
    }

    private getIncludedInPaxFormValue(): boolean | null {
        const control = this.addEditForm.get('includedInPax');
        if (control) {
            return control.value ?? null;
        }
        return this.requestData.includedInPax ?? null;
    }

    onSuccess(): void {
        const successMessage = `Operation ${this.requestData.name} was successfully ${
            this.isOperationExistent() ? 'updated!' : 'created!'
        }`;
        this.alertService.success(successMessage, null, null);
    }

    onError(): void {
        const errorMessage = this.isOperationExistent()
            ? `Operation ${this.requestData.name} was not updated!`
            : 'Operation was not created!';
        this.alertService.error(errorMessage, null, null);
    }

    navigateBack(): void {
        this.router.navigate(['/configuration/operations']);
    }

    clearField(field: OperationFormField, event?: any): void {
        if (event?.target?.value === '') {
            return;
        }

        if (field.field === 'country') {
            const companiesFieldName = 'companies';
            const companiesField = this.fields.find(f => f.field === companiesFieldName);
            this.clearField(companiesField);
            this.enableOrDisableField(companiesFieldName, 'disable');

            this.transitLocationMultipleInput = null;
        }

        this.helperService.resetField(field, this.addEditForm);
    }

    addInput(field: OperationFormField): void {
        this.pushToFormArray(field);
    }

    pushToFormArray(field: OperationFormField): void {
        if (!field.onPushToFormArray) {
            return;
        }

        this[field.onPushToFormArray]();
    }

    private onTransitLocationPushToFormArray() {
        const newTransitLocation: ITransitLocation = {
            ...this.transitLocationMultipleInput
        };

        this.createNewTransitLocation(newTransitLocation);
    }

    createNewTransitLocation(newTransitLocation: ITransitLocation): void {
        const params = {
            operationId: this.requestData.id,
            transitLocationId: newTransitLocation.id
        };

        this.operationsService
            .createNewTransitLocation(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    newTransitLocation = resp.body;
                    const formArray = this.addEditForm.controls['transitLocations'] as UntypedFormArray;
                    formArray.push(new UntypedFormControl({ value: newTransitLocation, disabled: true }));
                    delete this.transitLocationMultipleInput;
                    this.onNewTransitLocationSuccess(newTransitLocation);
                },
                error: (err) => {
                    this.onNewTransitLocationError(err);
                }
            });
    }

    onNewTransitLocationSuccess(newTransitLocation: ITransitLocation): void {
        const successMessage = `Transit location ${newTransitLocation.name} was successfully added!`;
        this.alertService.success(successMessage, null, null);
    }

    onNewTransitLocationError(err: any): void {
        let errorMessage = 'Transit location was not added!';
        if (err?.error?.message) {
            errorMessage = errorMessage.concat(' ' + err.error.message);
        }
        this.alertService.error(errorMessage, null, null);
    }
}















