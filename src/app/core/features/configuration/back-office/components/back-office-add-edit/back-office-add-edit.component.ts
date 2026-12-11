import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IBranch } from 'app/shared/models/branch.model';
import { FIELDS_CORRECTLY_FILLED_IN } from 'app/shared/constants/location-management-messages.constants';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { ICompany } from 'app/shared/models/company.model';
import { BackOfficeFormField } from 'app/shared/models/form-field.model';
import { IRowError } from 'app/shared/models/row-error.model';
import { IManagementCountry } from 'app/shared/models/country.model';
import { IManagementBackOffice, IBackOffice } from 'app/shared/models/back-office.model';
import { ConfigurationFormService } from '../../../configuration-form.service';
import { BackOfficeService } from '../../services/back-office.service';
import { BACK_OFFICE_FORM_FIELDS } from 'app/core/features/configuration/back-office/constants/back-office-form-fields.constants';
import { MatAutocompleteSelectedEvent, MatAutocompleteTrigger, MatAutocomplete } from '@angular/material/autocomplete';
import { HelperService } from 'app/core/services/helper.service';
import { AlertService } from 'app/core/services/alert.service';
import { _cloneDeep } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { CountriesService } from '../../../countries/services/countries.service';
import { MatButton, MatIconButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatTooltip } from '@angular/material/tooltip';
import { JhiAlertComponent } from '../../../../../components/alert/alert.component';
import { NgClass } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatOption } from '@angular/material/core';
import { DigitsOnlyDirective } from '../../../../../../shared/directives/digits-only.directive';
import { HasCellErrorPipe } from '../../../../../../shared/pipes/has-cell-error.pipe';
import { IsConfigurationFieldDisabledPipe } from 'app/core/features/configuration/back-office/pipes/is-configuration-field-disabled.pipe';
import { GetFieldErrorPipe } from 'app/shared/pipes/get-field-error.pipe';
@Component({
    selector: 'jhi-back-office-add-edit',
    templateUrl: './back-office-add-edit.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [MatButton, FaIconComponent, MatTooltip, JhiAlertComponent, FormsModule, NgClass, MatIcon, MatFormField, MatInput, MatAutocompleteTrigger, ReactiveFormsModule, MatAutocomplete, MatOption, MatIconButton, MatSuffix, DigitsOnlyDirective, HasCellErrorPipe, IsConfigurationFieldDisabledPipe, GetFieldErrorPipe]
})
export class BackOfficeAddEditComponent implements OnInit {
    configurationFormService = inject(ConfigurationFormService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    backOfficeService = inject(BackOfficeService);
    private readonly countriesService = inject(CountriesService);
    alertService = inject(AlertService);
    activatedRoute = inject(ActivatedRoute);
    private readonly formBuilder = inject(UntypedFormBuilder);
    helperService = inject(HelperService);
    router = inject(Router);
    private readonly lockUtilsService = inject(LockUtilsService);

    private readonly destroyRef = inject(DestroyRef);

    fields: BackOfficeFormField[];
    FIELDS_CORRECTLY_FILLED_IN = FIELDS_CORRECTLY_FILLED_IN;
    addEditForm: UntypedFormGroup = new UntypedFormGroup({});
    backOfficeDescription: string;
    formErrors: IRowError[] = [];
    countries: IManagementCountry[];
    companies: ICompany[];
    branches?: IBranch[];
    backOfficeId: number;
    requestData: IManagementBackOffice = {};

    ngOnInit() {
        this.fields = _cloneDeep(BACK_OFFICE_FORM_FIELDS);
        this.activatedRoute.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: any) => {
            if (data.id) {
                this.backOfficeId = data.id;
                this.lockUtilsService.listenToLockExtension(this.backOfficeId, RESOURCE_TYPE.BACK_OFFICE);
                this.getBackOfficeDetails();
            } else {
                this.initializeNewBackOfficeForm();
            }
        });
    }

    private initializeNewBackOfficeForm(): void {
        this.addEditForm = this.configurationFormService.initFormControls(this.fields, this.requestData, this.formBuilder);
        this.listenToFormChanges();
        this.backOfficeDescription = 'New BackOffice';
    }

    getBackOfficeDetails(): void {
        this.backOfficeService
            .getBackOfficeDetails(this.backOfficeId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.requestData = this.setLabelOnAllFields(resp.body);
                this.addEditForm = this.configurationFormService.initFormControls(this.fields, this.requestData, this.formBuilder);
                this.addEditForm.controls['backOffice']['controls'].code.setValue(this.requestData.codeSmall);
                this.backOfficeDescription = `Edit BackOffice: ${this.requestData.name}`;
                this.listenToFormChanges();
                this.disableEntityExistentFields();
            });
    }

    private setLabelOnAllFields(requestData: IBackOffice): IBackOffice {
        return {
            ...requestData,
            country: { ...requestData.country, label: this.helperService.setLabelOnEntity(requestData.country, ['codeIso', 'name']) },
            company: { ...requestData.company, label: this.helperService.setLabelOnEntity(requestData.company, ['code', 'name']) },
            branch: { ...requestData.branch, label: this.helperService.setLabelOnEntity(requestData.branch, ['code', 'name']) },
            backOffice: { ...requestData.backOffice, label: this.helperService.setLabelOnEntity(requestData, ['code', 'name']) }
        };
    }

    listenToFormChanges(): void {
        this.addEditForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(val => {
            this.requestData = {
                ...this.requestData,
                ...val
            };
        });
    }

    save(): void {
        if (this.isBackOfficeExistent()) {
            this.updateExistingBackOffice();
        } else {
            this.saveNewBackOffice();
        }
    }

    saveNewBackOffice(): void {
        this.requestData.code = this.requestData.backOffice.code;
        this.requestData.name = this.requestData.backOffice.name;
        this.backOfficeService
            .saveNewBackOffice(this.requestData)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp: IManagementBackOffice) => {
                    this.disableEntityExistentFields();
                    this.onSuccess();
                    this.backOfficeId = resp.id;
                    this.formErrors = [];
                },
                error: (err: HttpErrorResponse) => {
                    this.updateAfterError(err);
                }
            });
    }

    onSuccess(): void {
        const successMessage = `BackOffice ${this.requestData.name} was successfully ${
            this.isBackOfficeExistent() ? 'updated!' : 'created!'
        }`;
        this.alertService.success(successMessage, null, null);
    }

    onError(message?: string): void {
        const errorMessage = this.isBackOfficeExistent()
            ? `BackOffice ${this.requestData.name} was not updated!`
            : 'BackOffice was not created!';
        this.alertService.error(message || errorMessage, null, null);
    }

    updateExistingBackOffice(): void {
        const backOfficeCode = this.addEditForm.controls['backOffice']['controls'].code;
        const requestData = {
            code: backOfficeCode.value,
            name: this.requestData.backOffice.name,
            company: { id: this.requestData.company.id },
            country: { id: this.requestData.country.id },
            branch: { id: this.requestData.branch.id }
        };
        this.backOfficeService
            .saveExistingBackOffice(this.backOfficeId, requestData)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: () => {
                    this.backOfficeDescription = `Edit BackOffice: ${this.requestData.name}`;
                    this.onSuccess();
                    this.formErrors = [];
                },
                error: (err: HttpErrorResponse) => {
                    this.updateAfterError(err);
                }
            });
    }

    updateAfterError(err: HttpErrorResponse): void {
        const error = err.error;
        if (error.code === 400) {
            this.onError(error.message);
        } else {
            this.onError();
        }
    }

    onFieldChange(event: MatAutocompleteSelectedEvent, field: BackOfficeFormField) {
        if (!field.onChange) {
            return;
        }

        this[field.onChange](event);
    }

    onCountryChange(event: any): void {
        const companyField = this.fields.find(f => f.field === 'company');
        this.clearField(companyField);
        this.enableField(companyField);

        const branchField = this.fields.find(f => f.field === 'branch');
        this.clearField(branchField);
        this.enableField(branchField);
    }

    onCompanyChange(event: any): void {
        this.setBackOfficeCode();
    }

    enableField(field: BackOfficeFormField): void {
        this.addEditForm.controls[field.formControlName].enable();
    }

    disableField(field: BackOfficeFormField): void {
        this.addEditForm.controls[field.formControlName].disable();
    }

    onFieldBlur(field: BackOfficeFormField, event: any, fieldValue?: any, index?: number, col?: any): void {
        if (event?.relatedTarget?.nodeName === 'MAT-OPTION') {
            return;
        }

        if (field.inputType === 'text') {
            if (field.parentField) {
                const fieldData = this.addEditForm.controls[field.parentField]['controls'][field.formControlName].value;
                this.addEditForm.controls[field.parentField]['controls'][field.formControlName].setValue((fieldData || '').trim());
            }
        }

        if (field.inputType === 'number' && !!field.formControl.value) {
            if (field.parentField) {
                const codePattern = '000';
                fieldValue = codePattern.substring(0, codePattern.length - fieldValue.toString().length) + fieldValue.toString();
                this.addEditForm.controls[field.parentField]['controls'][field.formControlName].setValue(fieldValue.trim());
            }
        }

        if (field.onBlur) {
            this[field.onBlur](field, event, fieldValue, index);
        }
    }

    onAutocompleteSearch(field: BackOfficeFormField, event: any): void {
        if (!field.onSearch) {
            return;
        }
        this[field.onSearch](event);
    }

    onAutocompleteBlur(field: BackOfficeFormField, event, fieldValue: any, index?: any): void {
        if (typeof fieldValue === 'string') {
            this.clearField(field);
        }
    }

    clearField(field: BackOfficeFormField, event?: any): void {
        if (event?.target?.value === '') {
            return;
        }

        field.formControl.reset();

        if (field.field === 'country') {
            const companyField = this.fields.find(f => f.field === 'company');
            this.clearField(companyField);
            this.disableField(companyField);

            const branchField = this.fields.find(f => f.field === 'branch');
            this.clearField(branchField);
            this.disableField(branchField);
        }
    }

    onCountrySearch(event: any): void {
        const params = {
            page: 0,
            size: ITEMS_PER_PAGE,
            query: event.target.value
        };

        this.countriesService
            .getCountries(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.countries = this.helperService.addLabelAndSortByCode(resp.body['content'], ['codeIso', 'name']);
            });
    }

    onCompanySearch(event: any): void {
        const country = this.addEditForm.controls['country'].value;

        const params = {
            page: 0,
            size: ITEMS_PER_PAGE,
            query: !!event && !!event.target ? event.target.value : event,
            countryId: country.id || 0
        };

        this.backOfficeService
            .getCompaniesByCountry(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.companies = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
            });
    }

    onBranchSearch(event: any): void {
        const country = this.addEditForm.controls['country'].value;

        const params = {
            page: 0,
            size: ITEMS_PER_PAGE,
            query: !!event && !!event.target ? event.target.value : event,
            countryId: country.id || 0
        };

        this.backOfficeService
            .getBranchesCompany(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.branches = this.helperService.addLabelAndSortByCode(resp['content'], ['code', 'name']);
            });
    }

    onBranchChange(event: MatAutocompleteSelectedEvent, field: BackOfficeFormField) {
        this.setBackOfficeCode();
    }

    private setBackOfficeCode(): void {
        const company = this.addEditForm.controls['company'].value;
        const branch = this.addEditForm.controls['branch'].value;
        const backOfficeCode = this.addEditForm.controls['backOffice']['controls'].code;

        if (!company || !branch) {
            return;
        }

        const params = {
            branchId: branch.id,
            companyId: company.id
        };

        this.backOfficeService
            .getBackOfficeCode(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(res => {
                backOfficeCode.setValue(res.body);
            });
    }

    disableEntityExistentFields(fields = this.fields): void {
        for (const f of fields) {
            if (f.disabledIfEntityExistent) {
                if (f.parentField) {
                    this.addEditForm.controls[f.parentField]['controls'][f.field].disable();
                } else {
                    this.addEditForm.controls[f.field].disable();
                }
            }
            if (f?.subFields?.length) {
                this.disableEntityExistentFields(f.subFields);
            }
        };
    }

    isBackOfficeExistent(): boolean {
        return !!this.backOfficeId;
    }

    navigateBack(): void {
        this.router.navigate(['/configuration/back-office']);
    }
}















