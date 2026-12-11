import { Injectable, QueryList, inject } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CompanyFormSection } from 'app/shared/models/form-section.model';
import { CompanyAddEditFormField } from 'app/shared/models/form-field.model';
import { IRowError } from 'app/shared/models/row-error.model';
import { HelperService } from 'app/core/services/helper.service';
import { ICompanyDetails } from 'app/core/features/company-management/models/company-details.model';
import { EMAIL_PATTERN } from 'app/shared/constants/location-management-general.constants';
import { CompanyManagementPermissionsService } from './company-management-permissions.service';
import { CommonValidatorsService } from 'app/shared/services/common-validators.service';
import { isNullOrUndefined } from 'app/shared/services/lodash-utils/utils';
import { COMPANY_MANAGEMENT_ADD_EDIT_FORM_SECTIONS } from '../costants/company-management-form-fields.costants';
import { CompanyManagementEditabilityService } from './company-management-editability.service';

@Injectable({
    providedIn: 'root'
})
export class CompanyFormService {
    helperService = inject(HelperService);
    private readonly router = inject(Router);
    private readonly companyManagementEditabilityService = inject(CompanyManagementEditabilityService);
    private readonly commonValidatorsService = inject(CommonValidatorsService);
    private readonly companyManagementPermissionsService = inject(CompanyManagementPermissionsService);


    getFormSections(): CompanyFormSection[] {
        const role = this.companyManagementPermissionsService.getMostPermissiveRoleAvailable()?.value;
        return COMPANY_MANAGEMENT_ADD_EDIT_FORM_SECTIONS?.map(section => ({
            ...section, fields: section?.fields?.filter(field => !field?.visibleFor?.length || field?.visibleFor?.includes(role))
        }))?.filter(section => !!section?.fields?.length);
    }

    getTitle(isEnityExistent: boolean, entityName: string): string {
        if (isEnityExistent) {
            return `Edit Company: ${entityName || ''}`;
        }
        return 'New Company Entry';
    }

    closeSelectableFields(queryList: QueryList<any>, event?: any) {
        if (queryList) {
            for (const field of queryList.toArray()) {
                field.close(event);
            }
        }
    }

    initFormControls(fields?: CompanyAddEditFormField[], requestData?: ICompanyDetails, formBuilder?: UntypedFormBuilder): UntypedFormGroup {
        const formGroup = formBuilder.group({});

        for (const field of fields) {
            let validators: [ValidatorFn[]];

            if (field.validators) {
                validators = this.createValidators(requestData, field);
            }

            field.formControl = formBuilder.control(
                { value: this.getControlInitialState(requestData, field), disabled: field.alwaysDisabled },
                validators ? validators[0] : null
            );

            formGroup.addControl(field.formControlName, field.formControl);
        }
        return formGroup;
    }

    private phoneNumberValidator(): ValidatorFn {
        return this.commonValidatorsService.phoneNumberValidator(this.companyManagementEditabilityService);
    }

    private createValidators(requestData: ICompanyDetails, field: CompanyAddEditFormField): [ValidatorFn[]] {
        const validators: ValidatorFn[] = [];
        let maxLengthValue: number;
        let minLengthValue: number;


        for (let i = 0; i < field.validators.length; i++) {
            switch (field.validators[i]) {
                case 'required':
                    validators.push(Validators.required);
                    break;

                case 'minLength':
                    minLengthValue = field.validators[i + 1];
                    validators.push(Validators.minLength(minLengthValue));
                    break;

                case 'maxLength':
                    maxLengthValue = field.validators[i + 1];
                    validators.push(Validators.maxLength(maxLengthValue));
                    break;

                case 'emailFormat':
                    validators.push(Validators.pattern(EMAIL_PATTERN));
                    break;

                case 'noSpace':
                    validators.push(Validators.pattern(/^\S*$/));
                    break;

                case 'phoneFormat':
                    validators.push(this.phoneNumberValidator());
                    break;
            }
        }
        return [validators];
    }

    private getControlInitialState(requestData: ICompanyDetails, field: CompanyAddEditFormField): any {
        return requestData[field?.field];
    }

    mapErrorMessages(err: any): IRowError[] {
        const errorFields = err.error.validationMessages;
        if (errorFields?.length) {
            let errorsObject = {};
            errorFields.map(error => {
                errorsObject = { ...errorsObject, ...error };
            });
            return this.getFormErrors(errorsObject);
        }
        return [];
    }

    getFormErrors(errors: any): IRowError[] {
        const formErrors = [];
        for (const key of Object.keys(errors)) {
            formErrors.push({
                fieldName: key,
                errorMessage: errors[key]
            });
        }
        return formErrors;
    }

    isFieldMandatory(field: CompanyAddEditFormField): boolean {
        switch (typeof field.mandatory) {
            case 'boolean':
                return true;
            case 'string':
                return this[field.mandatory](field);
            default:
                return false;
        }
    }

    isFormInFinalStatus(requestData: ICompanyDetails): boolean {
        if (requestData) {
            return requestData.alreadyInSubmitStatus;
        }
        return false;
    }

    isEditableInFinalStatus(field: CompanyAddEditFormField): boolean {
        switch (typeof field.editableInFinalStatus) {
            case 'boolean':
                return field.editableInFinalStatus;
            case 'string':
                return this[field.editableInFinalStatus]();
            default:
                return false;
        }
    }

    hasErrorOnGroup(sectionName: string, allSections: any, errors: any): boolean {
        const errorFields = allSections.find(s => s.name === sectionName).errorFields;

        if (!errorFields || !Array.isArray(errorFields) || !errors || !Array.isArray(errors)) {
            return false;
        }
        return !!errors.some(x => errorFields.includes(x.fieldName));
    }

    hasErrorOnCell(field: CompanyAddEditFormField, errors: any, addEditForm: UntypedFormGroup, index?: number): boolean {
        return !!errors && Array.isArray(errors) && !!errors.some(error => error.fieldName === field.field);
    }

    getTooltipMessage(field: CompanyAddEditFormField): string {
        return field.tooltip;
    }

    searchDisplayFn(option: any): string | undefined {
        return option ? (option['label'] ?? option['description']) ?? option['name'] : undefined;
    }

    compareObjects(o1: any, o2: any): boolean {
        if (typeof o1 === 'string' && typeof o2 === 'string') {
            return o1 === o2;
        } else if (!!o1 && !!o2 && o1.id && o2.id) {
            return o1.id === o2.id;
        } else {
            return !!o1 && !!o2;
        }
    }

    getFieldError(field: CompanyAddEditFormField, errors: any, isEntityExistent: boolean, addEditForm: UntypedFormGroup, index?: number): string {
        const backendFieldError = this.getCellErrorMessage(field, errors, addEditForm, index);
        const hasFrontendError = this.hasFormValidationErrors(field, isEntityExistent, index);
        const frontendFieldError = this.getFormValidationErrors(field, index);

        if (backendFieldError) {
            return backendFieldError;
        } else if (hasFrontendError) {
            return frontendFieldError;
        }
        return null;
    }

    getCellErrorMessage(field: CompanyAddEditFormField, errors: any, addEditForm: UntypedFormGroup, index?: number): string {
        if (!errors || !Array.isArray(errors)) {
            return null;
        }

        const errorField = errors.find(error => error.fieldName === field.field);
        return errorField ? errorField.errorMessage : null;
    }

    hasFormValidationErrors(field: any, inEditMode?: boolean, index?: number): boolean {
        let formCtrl = !isNullOrUndefined(index) && field.saveType === 'array' ? field.formControl.controls[index] : field.formControl;
        if (formCtrl === undefined) {
            formCtrl = field;
        }
        return inEditMode ? formCtrl?.invalid : formCtrl?.touched && formCtrl?.invalid;
    }

    getFormValidationErrors(field: any, index?: number, col?: any): any {
        if (!field.formControl) {
            return null;
        }

        if (field.formControl.errors) {
            // if single control
            return this.createErrorMessage(field.formControl.errors, field);
        } else if (
            !isNullOrUndefined(index) &&
            !isNullOrUndefined(col) &&
            field?.formControl?.controls?.[index]?.invalid
        ) {
            return this.createErrorMessage(field.formControl.controls[index].controls[col.field].errors, col);
        } else if (
            !isNullOrUndefined(index) &&
            field?.formControl?.controls?.[index]?.invalid &&
            field?.formControl?.controls?.[index]?.errors
        ) {
            // if array
            return this.createErrorMessage(field.formControl.controls[index].errors, field);
        }
        return null;
    }

    createErrorMessage(errors: ValidationErrors, field?: any): string {
        if (!errors) {
            return null;
        }
        if (errors.required) {
            return 'Required field.';
        }
        if (errors.maxlength) {
            return this.createLengthError(errors.maxlength, 'less', 'maximum');
        }
        if (errors.minlength) {
            return this.createLengthError(errors.minlength, 'at least', 'minimum');
        }
        if (errors.validatePhoneNumber || errors.invalidPhone) {
            return 'This field must contain a valid phone format.';
        }
        if (errors['4letters']) {
            return 'This field must contain 4 letters.';
        }
        if (errors['2letters2digits']) {
            return 'This field must contain 2 letters followed by 2 digits.';
        }
        return this.createPatternError(errors, field.validators) || this.getFirstError(errors);
    }

    createLengthError(error: any, comparison: string, type: string): string {
        return `Length should have ${comparison} ${error.requiredLength} characters. Current length is ${error.actualLength}.`;
    }

    createPatternError(errors: any, validators: string[]): string | null {
        if (errors.pattern) {
            const patternMessages = {
                numeric: 'This field must contain only numbers.',
                numericWithLeadingZero: 'This field must contain only numbers.',
                alphanumeric: 'This field must contain only numbers or letters.',
                emailFormat: 'This field must contain a valid e-mail address.',
                noSpace: 'This field should not have any spaces.',
                percentage: 'This field must contain a valid percentage number.',
                companyAscii: 'This field must contain only valid characters.',
                cityAscii: 'This field must contain only valid characters.'
            };

            for (let validator of validators) {
                if (patternMessages[validator]) {
                    return patternMessages[validator];
                }
            }
        }
        return null;
    }

    getFirstError(errors: ValidationErrors): string {
        return Object.keys(errors)[0];
    }

    navigateBack(): void {
        this.router.navigate(['/companies/overview']);
    }
}
