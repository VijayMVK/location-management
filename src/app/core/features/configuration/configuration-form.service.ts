import {Injectable} from '@angular/core';
import {
  UntypedFormArray,
  UntypedFormBuilder,
  UntypedFormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { IFormField } from 'app/shared/models/form-field.model';
import { IRowError } from 'app/shared/models/row-error.model';
import { TRANSIT_LOCATION_TYPES_FOR_CITIES_MULTISELECT } from 'app/shared/constants/transit-location-type-options.constants';
import { isNullOrUndefined } from 'app/shared/services/lodash-utils/utils';

@Injectable({
    providedIn: 'root'
})
export class ConfigurationFormService {
    constructor() {}

    searchDisplayFn(option: any): string | undefined {
        return option ? option['label'] || option['description'] || option['name'] : undefined;
    }

    initFormControls(fields?: any[], requestData?: any, formBuilder?: UntypedFormBuilder): UntypedFormGroup {
        const formGroup = formBuilder.group({});

        for (const field of fields) {
            let validators: [ValidatorFn[]];

            if (field.validators) {
                validators = this.createValidators(field);
            }

            if (field.saveType === 'array') {
                field.formControl = this.createFormArray(requestData, field, formBuilder, validators);
            } else if (field.saveType === 'object') {
                field.formControl = this.createFormGroup(requestData, field, formBuilder, validators);
            } else {
                let controlInitialState = this.getControlInitialState(requestData, field);
                const isCityMultiselect = TRANSIT_LOCATION_TYPES_FOR_CITIES_MULTISELECT.map(tl => tl.name).includes(requestData?.type?.name);
                if ( field.field === 'cities' && !isCityMultiselect ) {
                    controlInitialState = controlInitialState[0];
                }
                field.formControl = formBuilder.control(
                    { value: controlInitialState, disabled: field.initiallyDisabled },
                    validators ? validators[0] : null
                );
            }

            formGroup.addControl(field.formControlName, field.formControl);
        };
        return formGroup;
    }

    createFormArray(requestData: any, field: any, formBuilder: UntypedFormBuilder, validators: [ValidatorFn[]]): UntypedFormArray {
        const ctrlArray = formBuilder.array([]);
        const [syncValidators] = validators || new Array(null);

        if (!!requestData[field.field] && !!requestData[field.field].length) {
            requestData[field.field].map(el => {
                const value = el[field.labelToDisplay] || el || '';
                ctrlArray.push(formBuilder.control({ value, disabled: true }, syncValidators));
            });
        } else {
            requestData[field.field] = [];
        }
        return ctrlArray;
    }

    private createFormGroup(requestData: any, field: any, formBuilder: UntypedFormBuilder, validators: [ValidatorFn[]]): UntypedFormGroup {
        const formGroup: UntypedFormGroup = new UntypedFormGroup({});
        for (const subField of field.subFields) {
            if (subField.validators) {
                validators = this.createValidators(subField);
            }
            const controlInitialState = this.getControlInitialState(requestData, subField);
            subField.formControl = formBuilder.control(
                { value: controlInitialState, disabled: subField.initiallyDisabled },
                validators ? validators[0] : null
            );
            formGroup.addControl(subField.formControlName, subField.formControl);
        };
        return formGroup;
    }

    private getControlInitialState(requestData: any, field: any): any {
        if (Object.prototype.hasOwnProperty.call(requestData, field.field)) {
            return requestData[field.field];
        }
        if (Object.prototype.hasOwnProperty.call(field, 'defaultValue')) {
            return field.defaultValue;
        }
        return undefined;
    }

    private createValidators(field: any): [ValidatorFn[]] {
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

                case 'noSpace':
                    validators.push(Validators.pattern(/^\S*$/));
                    break;

                case 'numeric':
                    validators.push(Validators.pattern(/^\d*$/));
                    break;

                case 'alphanumeric':
                    validators.push(Validators.pattern(/^[0-9A-Za-z]*$/));
                    break;

                case 'alphanumericUnderscoreHyphen':
                    validators.push(Validators.pattern(/^[0-9A-Za-z_-]*$/));
                    break;

                case 'alphanumericMinusAndSpace':
                    validators.push(Validators.pattern(/^[A-Za-z0-9-\s]*$/));
                    break;

                case 'AtMost5Digits2Decimals':
                    validators.push(Validators.pattern(/^\d{1,5}(\.\d{1,2})?$/));
                    break;
            }
        }
        return [validators];
    }

    getFieldError(field: any, errors: any, isEntityExistent: boolean, addEditForm: UntypedFormGroup, index?: number): string {
        if (field.inputType === 'multiple-lines' && index === undefined) {
            return null;
        }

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

    getCellErrorMessage(field: any, errors: any, addEditForm: UntypedFormGroup, index?: number): string {
        if (!errors || !Array.isArray(errors)) {
            return null;
        }

        if (field.inputType === 'multiple-lines' && index >= 0) {
            let error = errors.find(err => err.fieldName === field.field);
            if (error) {
                try {
                    error = JSON.parse(error.errorMessage);
                    const value = addEditForm.controls[field.field]['controls'][index].value;
                    return error[value];
                } catch {
                    return error.errorMessage;
                }
            } else {
                return null;
            }
        }

        let errorField = errors.find(error => error.fieldName === field.field);
        if (!errorField && field.subFields) {
            field.subFields.map(subField => {
                const errorSubField = errors.find(error => error.fieldName === subField.field);
                errorField = errorSubField || errorField;
            });
        }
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
        if (!field?.formControl?.touched) {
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
        if (errors.required) {
            return this.getRequiredErrorMessage();
        } else if (errors.maxlength) {
            return this.getMaxLengthErrorMessage(errors);
        } else if (errors.minlength) {
            return this.getMinLengthErrorMessage(errors);
        } else if (errors.validatePhoneNumber) {
            return this.getPhoneNumberErrorMessage();
        } else if (errors['4letters']) {
            return this.getFourLettersErrorMessage();
        } else if (errors['2letters2digits']) {
            return this.getTwoLettersTwoDigitsErrorMessage();
        } else if (errors.pattern) {
            return this.getPatternErrorMessage(errors, field);
        } else if (errors['alphanumericOfSize'] && errors['requiredSize']) {
            return this.getAlphanumericSizeErrorMessage(errors);
        } else if (errors.email) {
            return this.getEmailErrorMessage();
        } else if (errors) {
            return this.getOtherErrorMessage(errors);
        }
        return null;
    }
    
    getRequiredErrorMessage(): string {
        return 'Required field.';
    }
    
    getMaxLengthErrorMessage(errors: ValidationErrors): string {
        return `Length should be less than or equal to ${errors.maxlength.requiredLength} characters. Current length is ${errors.maxlength.actualLength}.`;
    }
    
    getMinLengthErrorMessage(errors: ValidationErrors): string {
        return `Length should have at least ${errors.minlength.requiredLength} characters. Current length is ${errors.minlength.actualLength}.`;
    }
    
    getPhoneNumberErrorMessage(): string {
        return 'This field must contain a valid phone format.';
    }
    
    getFourLettersErrorMessage(): string {
        return 'This field must contain 4 letters.';
    }
    
    getTwoLettersTwoDigitsErrorMessage(): string {
        return 'This field must contain 2 letters followed by 2 digits.';
    }
    
    getPatternErrorMessage(errors: ValidationErrors, field?: any): string {
        if (field?.validators) {
            if (field.validators.includes('numeric') || field.validators.includes('numericWithLeadingZero')) {
                return 'This field must contain only numbers.';
            } else if (field.validators.includes('alphanumeric')) {
                return 'This field must contain only numbers or letters.';
            } else if (field.validators.includes('noSpace')) {
                return 'This field should not have any spaces.';
            } else if (field.validators.includes('alphanumericUnderscoreHyphen')) {
                return 'This field must contain only numbers, letters, underscores or hyphens.';
            } else if (field.validators.includes('alphanumericMinusAndSpace')) {
                return 'This field must contain only numbers, letters, minuses or spaces.';
            } else if (field.validators.includes('percentage')) {
                return 'This field must contain a valid percentage number.';
            } else if (field.validators.includes('AtMost5Digits2Decimals')) {
                return 'This field must contain numbers with at most 5 digits and 2 decimals.';
            }
        }
        return null;
    }
    
    getAlphanumericSizeErrorMessage(errors: ValidationErrors): string {
        return `This field must contain ${errors['requiredSize']} alphanumeric characters.`;
    }
    
    getEmailErrorMessage(): string {
        return 'This field must contain a valid e-mail address.';
    }
    
    getOtherErrorMessage(errors: ValidationErrors): string {
        return Object.keys(errors)[0];
    }

    mapErrorMessages(err: any): IRowError[] {
        const errorFields = err.error.errors;
        if (Object.keys(errorFields)?.length) {
            return this.getFormErrors(errorFields);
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
        };
        return formErrors;
    }

    hasErrorOnCell(field: IFormField, errors: IRowError[], addEditForm: UntypedFormGroup, index?: number): boolean {
        return !!errors && Array.isArray(errors) && errors.some(error => error.fieldName === field.field);
    }

    compareObjects(o1: any, o2: any): boolean {
        if (typeof o1 === 'string' && typeof o2 === 'string') {
            return o1 === o2;
        } else if (!!o1 && !!o2 && !!o1.id && !!o2.id) {
            return o1.id === o2.id;
        } else if (!!o1 && !!o2 && !!o1.code && !!o2.code) {
            return o1.code === o2.code;
        } else if (!!o1 && !!o1.id && typeof o2 === 'number') {
            return o1.id === o2;
        } else if (!!o2 && !!o2.id && typeof o1 === 'number') {
            return o1 === o2.id;
        } else {
            return !!o1 && !!o2;
        }
    }
}














