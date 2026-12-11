import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {IBranch} from 'app/shared/models/branch.model';
import {FIELDS_CORRECTLY_FILLED_IN} from 'app/shared/constants/location-management-messages.constants';
import {LocationManagementTrackByService} from 'app/core/features/location-management/services/location-management-track-by.service';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { BranchFormField } from 'app/shared/models/form-field.model';
import { IRowError } from 'app/shared/models/row-error.model';
import { IManagementCountry } from 'app/shared/models/country.model';
import {ConfigurationFormService} from '../../../configuration-form.service';
import {BranchService} from '../../services/branch.service';
import {BRANCH_FORM_FIELDS} from 'app/core/features/configuration/branch/constants/branch-add-edit-form-fields.constants';
import { CountriesService } from '../../../countries/services/countries.service';
import {BranchDataService} from '../../services/branch-data.service';
import { AlertService } from 'app/core/services/alert.service';
import { HelperService } from 'app/core/services/helper.service';
import { MatAutocompleteSelectedEvent, MatAutocompleteTrigger, MatAutocomplete } from '@angular/material/autocomplete';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogTitle, MatDialogClose, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { _cloneDeep } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { NgClass } from '@angular/common';
import { MatTooltip } from '@angular/material/tooltip';
import { MatIcon } from '@angular/material/icon';
import { MatFormField, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatOption } from '@angular/material/core';
import { MatIconButton, MatButton } from '@angular/material/button';
import { DigitsOnlyDirective } from '../../../../../../shared/directives/digits-only.directive';
import { HasCellErrorPipe } from '../../../../../../shared/pipes/has-cell-error.pipe';
import { GetFieldErrorPipe } from 'app/shared/pipes/get-field-error.pipe';

@Component({
    selector: 'jhi-branch-add-edit-dialog',
    templateUrl: './branch-add-edit-dialog.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [MatDialogTitle, MatDialogClose, CdkScrollable, MatDialogContent, FormsModule, NgClass, MatTooltip, MatIcon, MatFormField, MatInput, MatAutocompleteTrigger, ReactiveFormsModule, MatAutocomplete, MatOption, MatIconButton, MatSuffix, DigitsOnlyDirective, MatDialogActions, MatButton, HasCellErrorPipe, GetFieldErrorPipe]
})
export class BranchAddEditDialogComponent {
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    private readonly dialogRef = inject<MatDialogRef<BranchAddEditDialogComponent>>(MatDialogRef);
    configurationFormService = inject(ConfigurationFormService);
    data = inject(MAT_DIALOG_DATA);
    private readonly branchDataService = inject(BranchDataService);
    private readonly alertService = inject(AlertService);
    private readonly branchService = inject(BranchService);
    private readonly countriesService = inject(CountriesService);
    helperService = inject(HelperService);
    readonly formBuilder = inject(UntypedFormBuilder);

    private readonly destroyRef = inject(DestroyRef);
    
    branch: IBranch;
    dialogTitle: string;
    fields: BranchFormField[];
    formErrors: IRowError[] = [];
    addEditForm: UntypedFormGroup = new UntypedFormGroup({});
    countries: IManagementCountry[];
    FIELDS_CORRECTLY_FILLED_IN = FIELDS_CORRECTLY_FILLED_IN;

    constructor() {
        this.initializeDialog();
    }

    initializeDialog(): void {
        if (this.data?.branch?.id) {
            this.branch = this.data.branch;
        } else {
            this.branch = {};
        }
        this.fields = _cloneDeep(BRANCH_FORM_FIELDS);
        this.addEditForm = this.configurationFormService.initFormControls(this.fields, this.branch, this.formBuilder);
        this.listenToFormChanges();

        if (this.isBranchExistent()) {
            this.dialogTitle = `Edit Branch: ${this.branch.name}`;
            this.disableEntityExistentFields();
        } else {
            this.dialogTitle = 'Add A New Branch';
        }
    }

    listenToFormChanges(): void {
        this.addEditForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(val => {
            this.branch = {
                ...this.branch,
                ...val
            };
        });
    }

    save(): void {
        if (this.isBranchExistent()) {
            this.updateExistingBranch();
        } else {
            this.saveNewBranch();
        }
    }

    updateExistingBranch(): void {
        const branchCode = this.addEditForm.controls['branch']['controls'].code;
        this.branch.code = branchCode.value;
        this.branch.name = this.branch.branch.name;
        this.branchService.updateExistingBranch(this.branch).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: () => {
                this.updateAfterSave();
            },
            error: (err: HttpErrorResponse) => {
                this.formErrors = this.configurationFormService.mapErrorMessages(err);
            }
        });
    }

    saveNewBranch(): void {
        this.branch.code = this.branch.branch.code;
        this.branch.name = this.branch.branch.name;
        this.branchService.saveNewBranch(this.branch).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: () => {
                this.updateAfterSave();
            },
            error: (err: HttpErrorResponse) => {
                this.formErrors = this.configurationFormService.mapErrorMessages(err);
            }
        });
    }

    updateAfterSave(): void {
        this.onSuccess();
        this.formErrors = [];
        this.branchDataService.setTableRowsRefresh();
        this.dialogRef.close();
    }

    onSuccess(): void {
        const successMessage = `Branch ${this.branch.name} was successfully ${this.isBranchExistent() ? 'updated!' : 'created!'}`;
        this.alertService.success(successMessage, null, null);
    }

    disableEntityExistentFields(fields = this.fields): void {
        for (const f of fields) {
            if (f.disabledIfEntityExistent) {
                if (f.parentField) {
                    this.addEditForm.controls[f.parentField]['controls'][f.field].disable();
                } else {
                    this.addEditForm.controls[f.field].disable();
                }
                f.tooltip = f.field === 'country' ? 'Branch Country' : f.tooltip;
            }
            if (f?.subFields?.length) {
                this.disableEntityExistentFields(f.subFields);
            }
        };
    }

    clearField(field: BranchFormField, event?: any): void {
        if (event?.target?.value === '') {
            return;
        }

        this.helperService.resetField(field, this.addEditForm);
    }

    isBranchExistent(): boolean {
        return !!this.branch && !!this.branch.id;
    }

    onAutocompleteSearch(field: BranchFormField, event: any): void {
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

        this.countriesService
            .getCountries(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.countries = this.helperService.addLabelAndSortByCode(resp.body['content'], ['code', 'name']);
            });
    }

    onCountryChange(event: MatAutocompleteSelectedEvent, field: BranchFormField) {
        const country = this.addEditForm.controls['country'].value;
        const branchCode = this.addEditForm.controls['branch']['controls'].code;
        const params = {
            countryId: country.id
        };

        this.branchService
            .getBranchCode(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(res => {
                let code = '' + res.body;
                code = '000'.substring(0, '000'.length - code.length) + code;
                branchCode.setValue(code);
            });
    }

    onFieldSelect(event: MatAutocompleteSelectedEvent, field: BranchFormField) {
        if (field.onChange && !this.isBranchExistent()) {
            this[field.onChange](event, field);
        }
    }

    onFieldBlur(field: any, event: any, fieldValue?: any, index?: number, col?: any): void {
        if (event?.relatedTarget?.nodeName === 'MAT-OPTION') {
            return;
        }

        if (field.inputType === 'text') {
            if (field.parentField) {
                const formValue = this.addEditForm.controls[field.parentField]['controls'][field.formControlName].value;
                this.addEditForm.controls[field.parentField]['controls'][field.formControlName].setValue((formValue || '').trim());
            } else {
                const formValue = this.addEditForm.controls[field.formControlName].value;
                this.addEditForm.controls[field.formControlName].setValue((formValue || '').trim());
            }
        }

        if (field.inputType === 'number') {
            if (field.parentField) {
                fieldValue = '' + fieldValue;
                fieldValue = '000'.substring(0, '000'.length - fieldValue.length) + fieldValue;
                this.addEditForm.controls[field.parentField]['controls'][field.formControlName].setValue(fieldValue || 0);
            } else {
                const formValue = this.addEditForm.controls[field.formControlName].value;
                this.addEditForm.controls[field.formControlName].setValue((formValue || '').trim());
            }
        }

        if (field.onBlur) {
            this[field.onBlur](field, event, fieldValue, index);
        }
    }

    onAutocompleteBlur(field: BranchFormField, event, fieldValue: any, index?: any): void {
        if (typeof fieldValue === 'string') {
            this.clearField(field);
        }
    }
}
















