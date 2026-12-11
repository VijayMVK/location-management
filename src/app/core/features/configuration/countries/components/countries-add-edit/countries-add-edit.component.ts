import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { FIELDS_CORRECTLY_FILLED_IN } from 'app/shared/constants/location-management-messages.constants';
import { CountryFormField } from 'app/shared/models/form-field.model';
import { IRowError } from 'app/shared/models/row-error.model';
import { IManagementCountry } from 'app/shared/models/country.model';
import { ConfigurationFormService } from '../../../configuration-form.service';
import { CountriesService } from '../../services/countries.service';
import { COUNTRIES_FORM_FIELDS } from 'app/core/features/configuration/countries/constants/countries-form-fields.constants';
import { AlertService } from 'app/core/services/alert.service';
import { _cloneDeep } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatTooltip } from '@angular/material/tooltip';
import { JhiAlertComponent } from '../../../../../components/alert/alert.component';
import { NgClass } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import { MatFormField } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { HasCellErrorPipe } from '../../../../../../shared/pipes/has-cell-error.pipe';
import { GetFieldErrorPipe } from 'app/shared/pipes/get-field-error.pipe';

@Component({
    selector: 'jhi-countries-add-edit',
    templateUrl: './countries-add-edit.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [MatButton, FaIconComponent, MatTooltip, JhiAlertComponent, FormsModule, NgClass, MatIcon, MatFormField, MatInput, ReactiveFormsModule, HasCellErrorPipe, GetFieldErrorPipe]
})
export class CountriesAddEditComponent implements OnInit {
    configurationFormService = inject(ConfigurationFormService);
    countriesService = inject(CountriesService);
    alertService = inject(AlertService);
    activatedRoute = inject(ActivatedRoute);
    private readonly formBuilder = inject(UntypedFormBuilder);
    dialog = inject(MatDialog);
    router = inject(Router);
    private readonly lockUtilsService = inject(LockUtilsService);

    private readonly destroyRef = inject(DestroyRef);

    fields: CountryFormField[];
    FIELDS_CORRECTLY_FILLED_IN = FIELDS_CORRECTLY_FILLED_IN;
    addEditForm: UntypedFormGroup = new UntypedFormGroup({});
    countryDescription: string;
    formErrors: IRowError[] = [];
    countryId: number;
    requestData: IManagementCountry = {};
    discardDialogWidth = '500px';

    ngOnInit() {
        this.fields = _cloneDeep(COUNTRIES_FORM_FIELDS);
        this.activatedRoute.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: any) => {
            if (data.id) {
                this.countryId = data.id;
                this.lockUtilsService.listenToLockExtension(this.countryId, RESOURCE_TYPE.COUNTRY);
                this.getCountryDetails();
            } else {
                this.addEditForm = this.configurationFormService.initFormControls(this.fields, this.requestData, this.formBuilder);
                this.listenToFormChanges();
                this.countryDescription = 'New Country';
            }
        });
    }

    getCountryDetails(): void {
        this.countriesService
            .getCountryDetails(this.countryId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.requestData = resp.body;
                this.addEditForm = this.configurationFormService.initFormControls(this.fields, this.requestData, this.formBuilder);
                this.countryDescription = `Edit Country: ${this.requestData.name}`;
                this.listenToFormChanges();
                this.disableEntityExistentFields();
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

    isFieldDisabled(field: CountryFormField): boolean {
        return this.addEditForm.controls[field.field].disabled;
    }

    save(): void {
        if (this.isCountryExistent()) {
            this.updateExistingCountry();
        } else {
            this.saveNewCountry();
        }
    }

    saveNewCountry(): void {
        this.countriesService
            .saveNewCountry(this.requestData)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.disableEntityExistentFields();
                    this.onSuccess();
                    this.countryId = resp.id;
                    this.formErrors = [];
                },
                error: (err: HttpErrorResponse) => {
                    this.onError();
                    this.formErrors = this.configurationFormService.mapErrorMessages(err);
                }
            });
    }

    onSuccess(): void {
        const successMessage = `Country ${this.requestData.name} was successfully ${this.isCountryExistent() ? 'updated!' : 'created!'}`;
        this.alertService.success(successMessage, null, null);
    }

    onError(): void {
        const errorMessage = this.isCountryExistent() ? `Country ${this.requestData.name} was not updated!` : 'Country was not created!';
        this.alertService.error(errorMessage, null, null);
    }

    updateExistingCountry(): void {
        this.countriesService
            .saveExistingCountry(this.countryId, this.requestData)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.countryDescription = `Edit Country: ${this.requestData.name}`;
                    this.onSuccess();
                    this.formErrors = [];
                },
                error: (err: HttpErrorResponse) => {
                    this.onError();
                    this.formErrors = this.configurationFormService.mapErrorMessages(err);
                }
            });
    }

    onFieldBlur(field: CountryFormField): void {
        if (field.inputType === 'text') {
            const formValue = this.addEditForm.controls[field.formControlName].value;
            this.addEditForm.controls[field.formControlName].setValue((formValue || '').trim());
        }

        if (!field.onBlur) {
            return;
        }

        this[field.onBlur]();
    }

    onIsoBlur(): void {
        this.copyFormValue('codeIso', 'codeAlternative');
    }

    private copyFormValue(source: string, destination: string): void {
        const sourceCtrl = this.addEditForm.controls[source];
        const destinationCtrl = this.addEditForm.controls[destination];

        if (!sourceCtrl || !destinationCtrl) {
            return;
        }
        destinationCtrl.setValue(sourceCtrl.value || null);
    }

    disableEntityExistentFields(): void {
        const fieldsDisabledOnExistentEntity = this.fields.filter(f => f.disabledIfEntityExistent);
        for (const f of fieldsDisabledOnExistentEntity) {
            this.addEditForm.controls[f.field].disable();
        }
    }

    isCountryExistent(): boolean {
        return !!this.countryId;
    }

    navigateBack(): void {
        this.router.navigate(['/configuration/countries']);
    }
}















