import { Injectable, Injector, QueryList, EnvironmentInjector, ViewContainerRef, inject } from '@angular/core';
import { AbstractControl, UntypedFormArray, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { blurActiveElement } from 'app/shared/utils/focus.util';
import { Router } from '@angular/router';
import { LocationFormSection } from 'app/shared/models/form-section.model';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { IRowError } from 'app/shared/models/row-error.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { ILocationProfile } from 'app/shared/models/location-profile.model';
import { LocationManagementMandatoryService } from './location-management-mandatory.service';
import { ILocationHistory } from 'app/shared/models/location-management-response-models';
import { LOCATION_MANAGEMENT_ADD_EDIT_FORM_SECTIONS, TBC, TBC0, WORKING_DAYS_COLS, WORKING_DAYS_DEFAULT_VALUES } from 'app/shared/constants/location-management-form-fields.constants';
import { ILocationTransfer } from 'app/shared/models/location-transfer-model';
import { IWorkingDay } from 'app/shared/models/working-days.model';
import { HelperService } from 'app/core/services/helper.service';
import { LocationMandatoryByBusinessTypeValidatorModel } from 'app/shared/models/location-management-mandatory-by-business-type-validator.model';
import { EMAIL_PATTERN } from 'app/shared/constants/location-management-general.constants';
import { CommonValidatorsService } from 'app/shared/services/common-validators.service';
import { _cloneDeep, isNullOrUndefined } from 'app/shared/services/lodash-utils/utils';
import { LocationManagementViewSizeDetailsDialogComponent } from 'app/core/features/location-management/components/location-management-view/location-management-view-size-details-dialog/location-management-view-size-details-dialog.component';
import { ILookup } from 'app/shared/models/lookup.model';
import { formatConfiguredBrandDisplayLabel } from 'app/shared/utils/brand-region-display.util';

export interface ILocationSizeDataDialogOptions {
    locationId: number;
    isBusinessTypeFB: boolean;
    dialogWidth: string;
    unitOfMeasure: string;
    environmentInjector: EnvironmentInjector;
    viewContainerRef: ViewContainerRef;
}

@Injectable({
    providedIn: 'root'
})
export class LocationFormService {
    private readonly locationManagementMandatoryService = inject(LocationManagementMandatoryService);
    private readonly commonValidatorsService = inject(CommonValidatorsService);
    private readonly helperService = inject(HelperService);
    private readonly injector = inject(Injector);
    private readonly router = inject(Router);

    WORKING_DAYS_COLS = WORKING_DAYS_COLS;
    mandatoryByBusinessTypeControls: LocationMandatoryByBusinessTypeValidatorModel[] = [];

    initFormControls(
        fields: LocationAddEditFormField[],
        requestData: ILocationDetails,
        formBuilder: UntypedFormBuilder,
        profile: ILocationProfile
    ): UntypedFormGroup {
        this.mandatoryByBusinessTypeControls = [];
        const formGroup = formBuilder.group({});

        for (const field of fields) {
            let validators: [ValidatorFn[]];

            if (field.validators) {
                validators = this.createValidators(field, requestData);
            }

            validators = this.addDynamicRequiredValidator(profile, field, validators);

            if (field.saveType === 'object') {
                field.formControl = this.createFormGroup(requestData, field, profile);
            } else if (field.saveType === 'array') {
                field.formControl = this.createFormArray(requestData, field, formBuilder, validators);
            } else if (field.table) {
                field.formControl = this.createTable(requestData, field, formBuilder, this[field.tableCols]);
            } else {
                const controlState = {
                    value: this.getControlInitialState(requestData, field),
                    disabled: field.alwaysDisabled
                };
                const controlValidators = validators ? validators[0] : null;

                field.formControl = field.updateOnBlur
                    ? formBuilder.control(controlState, { validators: controlValidators, updateOn: 'blur' })
                    : formBuilder.control(controlState, controlValidators);
            }

            formGroup.addControl(field.formControlName, field.formControl);
        }
        return formGroup;
    }

    private addDynamicRequiredValidator(profile: ILocationProfile, field: LocationAddEditFormField, validators: [ValidatorFn[]]) {
        if (!validators) {
            validators = [[]];
        }

        if (profile?.requiredFields?.includes(field?.field)) {
            validators[0].push(Validators.required);
        }
        return validators;
    }

    createTable(reqData: ILocationDetails, field: LocationAddEditFormField, formBuilder: UntypedFormBuilder, tableCols: any[]): UntypedFormArray {
        const tableRowsArray = formBuilder.array([]);

        for (let index = 0; index < reqData[field.field].length; index++) {
            tableRowsArray.push(this.createTableCell(reqData, field, index, formBuilder, tableCols));
        }
        return tableRowsArray;
    }

    createTableCell(
        reqData: ILocationDetails,
        field: LocationAddEditFormField,
        index: number,
        formBuilder: UntypedFormBuilder,
        tableCols: any[]
    ): UntypedFormGroup {
        const tableRow = formBuilder.group({});

        for (const col of tableCols) {
            let validators: [ValidatorFn[]];
            if (col.validators) {
                validators = this.createValidators(col, reqData);
            }
            const formCtrl = new UntypedFormControl(reqData[field.field][index][col.field], validators ? validators[0] : null);
            tableRow.addControl(col.field, formCtrl);
        }

        return tableRow;
    }

    getFormSections(): LocationFormSection[] {
        return LOCATION_MANAGEMENT_ADD_EDIT_FORM_SECTIONS;
    }

    getTitle(isEntityExistent: boolean, entityName: string, entityCode: string): string {
        let title = isEntityExistent ? `Edit Location:` : `New Location Entry:`;
        if (entityName) {
            title = `${title} ${entityName}`;
        }
        if (entityCode) {
            title = `${title} | ${entityCode} `;
        }
        return title;
    }

    setLatestLocationStatusFromHistory(requestData: ILocationDetails, historyResponse: ILocationHistory[]) {
        if (!historyResponse?.length) {
            return;
        }
        const locationStatuses = [...historyResponse].sort(this.sortHistoryResponses);
        const historyValues = locationStatuses.map(this.getLocationStatusFromHistoryObject);
        const latestLocationStatusFromHistory = historyValues.find(locationStatus => locationStatus !== requestData.locationStatus);

        requestData.latestLocationStatusFromHistory = latestLocationStatusFromHistory;
    }

    private sortHistoryResponses(a: ILocationHistory, b: ILocationHistory): number {
        return a.updatedDate < b.updatedDate ? 1 : -1;
    }

    closeSelectableFields(queryList: QueryList<any>, event?: any) {
        if (queryList) {
            for (const field of queryList.toArray()) {
                field.close(event);
            }
        }
    }

    hasHistory(field: LocationAddEditFormField): boolean {
        return field.hasHistory;
    }

    static hasWsrl3RequiredError(wsrl3Group: UntypedFormGroup, wsrl3FieldsVisible: boolean): boolean {
        if (!wsrl3Group) {
            return false;
        }

        const wsrl3_1Ctrl = wsrl3Group.get('wsrl3_1');
        if (!wsrl3_1Ctrl) return false;

        if (!wsrl3FieldsVisible) {
            const allSubfieldsEmpty = !wsrl3Group.get('wsrl3_1')?.value
                && !wsrl3Group.get('wsrl3_2')?.value
                && !wsrl3Group.get('wsrl3_3')?.value;
            if (allSubfieldsEmpty) {
                return false;
            } else if (wsrl3_1Ctrl.value === null || wsrl3_1Ctrl.value === undefined || wsrl3_1Ctrl.value === '') {
                return true;
            }
        }
        
        return !!wsrl3_1Ctrl.dirty && !!wsrl3_1Ctrl.invalid;
    }

    static isFormInFinalStatus(requestData: ILocationDetails): boolean {
        if (requestData) {
            return requestData.alreadyInSubmitStatus;
        }
        return false;
    }

    hasErrorOnGroup(section: LocationFormSection, errors: IRowError[]): boolean {
        const errorFields = section.errorFields;

        if (!errorFields || !Array.isArray(errorFields) || !errors || !Array.isArray(errors)) {
            return false;
        }

        const sectionFormControls = section.fields.filter(f => errorFields.includes(f.field)).map(f => f.formControl);

        return errors.some(x => errorFields.includes(x.fieldName)) || sectionFormControls.some(ctrl => ctrl.status === 'INVALID');
    }

    static hasErrorOnCell(field: LocationAddEditFormField, errors: IRowError[], addEditForm: UntypedFormGroup, index?: number): boolean {
        if (field.inputType === 'multiple-lines' && index === undefined) {
            return false;
        }

        if (field.inputType === 'multiple-lines' && index >= 0) {
            let error = errors.find(err => err.fieldName === field.field);
            if (error) {
                try {
                    error = JSON.parse(error.errorMessage);
                    const value = addEditForm.controls[field.field]['controls'][index].value;
                    return Object.keys(error).includes(value);
                } catch {
                    return true;
                }
            } else {
                return false;
            }
        }

        return !!errors && Array.isArray(errors) && !!errors.some(error => error.fieldName === field.field);
    }

    searchDisplayFn(option: any): string {
        if (typeof option === 'string') {
            return option;
        }
        return option ? (option['label'] ?? option['description']) ?? option['name'] : undefined;
    }

    private createValidators(field: LocationAddEditFormField, requestData: ILocationDetails): [ValidatorFn[]] {
        const validators: ValidatorFn[] = [];
        let maxLengthValue: number;
        let minLimitValue: number;
        let maxLimitValue: number;
        let minLengthValue: number;
        let alphanumericSize: number;
        const nameBlackList = /^[^]*$/;

        for (let i = 0; i < field.validators.length; i++) {
            switch (field.validators[i]) {
                case 'minLength':
                    minLengthValue = field.validators[i + 1];
                    validators.push(Validators.minLength(minLengthValue));
                    break;

                case 'maxLength':
                    maxLengthValue = field.validators[i + 1];
                    validators.push(Validators.maxLength(maxLengthValue));
                    break;
                case 'min':
                    minLimitValue = field.validators[i + 1];
                    validators.push(Validators.min(minLimitValue));
                    break;
                case 'max':
                    maxLimitValue = field.validators[i + 1];
                    validators.push(Validators.max(maxLimitValue));
                    break;

                case 'noSpace':
                    validators.push(Validators.pattern(/^\S*$/));
                    break;

                case 'digitsOnly':
                    validators.push(Validators.pattern(/^\d*$/));
                    break;

                case 'number':
                    validators.push(Validators.pattern(/^((0|[1-9]+)\.)?\d+$/));
                    break;

                case 'alphanumeric':
                    validators.push(Validators.pattern(/^[0-9A-Za-z]*$/));
                    break;

                case 'alphanumericUnderscoreHyphen':
                    validators.push(Validators.pattern(/^[0-9A-Za-z_-]*$/));
                    break;

                case 'alphanumericOfSize':
                    alphanumericSize = field.validators[i + 1];
                    validators.push(this.validateAlphanumericOfSize(alphanumericSize));
                    break;

                case 'alphanumericMinusAndSpace':
                    validators.push(Validators.pattern(/^[A-Za-z0-9-\s]*$/));
                    break;

                case 'globalNameValidator':
                    validators.push(Validators.pattern(nameBlackList));
                    break;

                case 'localNameValidator':
                    validators.push(Validators.pattern(nameBlackList));
                    break;

                case 'emailFormat':
                    validators.push(Validators.pattern(EMAIL_PATTERN));
                    break;

                case 'AtMost5Digits2Decimals':
                    validators.push(Validators.pattern(/^(?:0|([1-9]\d{0,4}))(?:\.\d{1,2})?$/));
                    break;

                case 'reopeningDateConditionalRequired':
                    validators.push(this.validateReopeningDate(requestData));
                    break;

                case 'closingDateConditionalRequired':
                    validators.push(this.validateClosingDate());
                    break;

                case 'branchConditionalRequired':
                    validators.push(this.validateBranch());
                    break;

                case 'backOfficeConditionalRequired':
                    validators.push(this.validateBackOffice());
                    break;

                case 'wsrl31ConditionalRequired':
                    validators.push(this.validateWsrl31());
                    break;
                case 'mandatoryByBusinessType': {
                    const mandatoryByBusinessTypeControl = this.instantiateMandatoryByBusinessTypeValidator(requestData, field);
                    this.mandatoryByBusinessTypeControls.push(mandatoryByBusinessTypeControl);
                    validators.push(mandatoryByBusinessTypeControl.validator);
                    break;
                }
                case 'phoneFormat':
                    validators.push(this.phoneNumberValidator());
                    break;

            }
        }
        return [validators];
    }

    validateBranch(): ValidatorFn {
        return (branchCtrl: AbstractControl): ValidationErrors => {
            if (!branchCtrl.parent) {
                return;
            }

            if (this.locationManagementMandatoryService.isBranchMandatory(branchCtrl) && !branchCtrl.value) {
                return { required: true };
            } else {
                return null;
            }
        };
    }

    validateBackOffice(): ValidatorFn {
        return (backOfficeCtrl: AbstractControl): ValidationErrors => {
            if (!backOfficeCtrl.parent) {
                return;
            }

            if (this.locationManagementMandatoryService.isBackOfficeMandatory(backOfficeCtrl) && !backOfficeCtrl.value) {
                return { required: true };
            } else {
                return null;
            }
        };
    }

    validateWsrl31(): ValidatorFn {
        return (wsrl31Ctrl: AbstractControl): ValidationErrors => {
            if (!wsrl31Ctrl.parent) {
                return;
            }

            if (this.locationManagementMandatoryService.isWsrl31Mandatory(wsrl31Ctrl) && !wsrl31Ctrl?.value) {
                return { required: true };
            } else {
                return null;
            }
        };
    }

    validateClosingDate(): ValidatorFn {
        return (closingDateCtrl: AbstractControl): ValidationErrors => {
            if (!closingDateCtrl.parent) {
                return;
            }

            if (this.locationManagementMandatoryService.isClosingDateMandatory(closingDateCtrl) && !closingDateCtrl.value) {
                return { required: true };
            } else {
                return null;
            }
        };
    }

    validateReopeningDate(requestData: ILocationDetails): ValidatorFn {
        return (reopeningDateCtrl: AbstractControl): ValidationErrors => {
            if (!reopeningDateCtrl.parent) {
                return;
            }
            if (
                !reopeningDateCtrl.value &&
                this.locationManagementMandatoryService.isReopeningDateMandatory(reopeningDateCtrl, requestData)
            ) {
                return { required: true };
            } else {
                return null;
            }
        };
    }

    validateAlphanumericOfSize(alphanumericSize: number): ValidatorFn | null {
        if (alphanumericSize === 4) {
            return this.check4AlphanumericCharacters();
        }
        return null;
    }

    private phoneNumberValidator(): ValidatorFn {
        return this.commonValidatorsService.locationPhoneNumberValidator();
    }

    private check4AlphanumericCharacters(): ValidatorFn {
        return (control: AbstractControl): ValidationErrors => {
            const alphanumeric4Characters = /^[0-9A-Za-z]{4}$/;
            if (control.value && !alphanumeric4Characters.test(control.value)) {
                return { alphanumericOfSize: true, requiredSize: 4 };
            }
        };
    }

    private createFormArray(
        requestData: ILocationDetails,
        field: LocationAddEditFormField,
        formBuilder: UntypedFormBuilder,
        validators: [ValidatorFn[]]
    ): UntypedFormArray {
        const ctrlArray = formBuilder.array([]);
        const [syncValidators] = validators || new Array(null);

        if (!!requestData[field.field] && !!requestData[field.field].length) {
            requestData[field.field].map(el => {
                const value = el[field.labelToDisplay] ?? el ?? '';
                ctrlArray.push(formBuilder.control(value, syncValidators));
            });
        } else {
            requestData[field.field] = [];

            ctrlArray.push(formBuilder.control('', syncValidators));
        }
        return ctrlArray;
    }

    private createFormGroup(requestData: ILocationDetails, field: LocationAddEditFormField, profile: ILocationProfile): UntypedFormGroup {
        const formGroup: UntypedFormGroup = new UntypedFormGroup({});

        for (const subField of field.subFields) {
            let validators: [ValidatorFn[]] = null;
            validators = this.addDynamicRequiredValidator(profile, subField, validators);

            const originalValue = requestData[subField.fieldContainer]?.[subField.field];
            let value = originalValue ?? '';
            if (subField.inputType === 'number' || subField.inputType === 'dialogInput') {
                value = originalValue ?? '0';
                if (subField.numberOfDigits) {
                    value = Number(value).toFixed(subField.numberOfDigits);
                }
            }

            subField.formControl = new UntypedFormControl(value, {
                validators: validators[0],
                updateOn: subField.updateOnBlur ? 'blur' : 'change'
            });

            if (subField.validators) {
                validators = this.createValidators(subField, requestData);
                subField.formControl.setValidators(validators[0] || null);
            }
            formGroup.addControl(subField.formControlName, subField.formControl);
        }
        return formGroup;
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
            return this.createErrorMessage(field.formControl.errors, field);
        } else if (
            !isNullOrUndefined(index) &&
            !isNullOrUndefined(col) &&
            field.formControl?.controls?.[index]?.invalid
        ) {
            return this.createErrorMessage(field.formControl.controls[index].controls[col.field].errors, col);
        } else if (
            !isNullOrUndefined(index) &&
            field.formControl?.controls?.[index]?.invalid &&
            field.formControl?.controls?.[index]?.errors
        ) {
            return this.createErrorMessage(field.formControl.controls[index].errors, field);
        }
        return null;
    }

    getCellErrorMessage(field: LocationAddEditFormField, errors: any, addEditForm: UntypedFormGroup, index?: number): string {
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

        if (field?.inputType === 'workingDaysTable') {
            const target = String(field.field || '').toLowerCase();
            const errorField = errors.find(error => String(error?.fieldName || '').toLowerCase().includes(target));
            return errorField ? errorField.errorMessage : null;
        }

        const errorField = errors.find(error => error.fieldName === field.field);
        return errorField ? errorField.errorMessage : null;
    }

    createErrorMessage(errors: ValidationErrors, field?: any): string {
        if (!errors) {
            return null;
        }

        const basicError = this.getBasicValidationError(errors);
        if (basicError) {
            return basicError;
        }

        const patternError = this.getPatternValidationError(errors, field);
        if (patternError) {
            return patternError;
        }

        const customError = this.getCustomValidationError(errors);
        if (customError) {
            return customError;
        }

        const specialError = this.getSpecialValidationError(errors);
        if (specialError) {
            return specialError;
        }

        return Object.keys(errors)[0] || null;
    }

    private getBasicValidationError(errors: ValidationErrors): string | null {
        if (errors.required) {
            return 'Required field.';
        }
        if (errors.maxlength) {
            return `Length should be less than or equal to ${errors.maxlength.requiredLength} characters. Current length is ${errors.maxlength.actualLength}.`;
        }
        if (errors.minlength) {
            return `Length should have at least ${errors.minlength.requiredLength} characters. Current length is ${errors.minlength.actualLength}.`;
        }
        if (errors.max) {
            return `Maximum value should be less than or equal to ${errors.max.max}. Current value is ${errors.max.actual}.`;
        }
        if (errors.min) {
            return `Minimum value should be greater than or equal to ${errors.min.min}. Current value is ${errors.min.actual}.`;
        }
        return null;
    }

    private getPatternValidationError(errors: ValidationErrors, field?: any): string | null {
        if (!errors.pattern || !field?.validators) {
            return null;
        }

        const validators = field.validators;

        if (this.hasValidator(validators, 'digitsOnly') || this.hasValidator(validators, 'numericWithLeadingZero')) {
            return 'This field must contain only numbers.';
        }
        if (this.hasValidator(validators, 'alphanumeric')) {
            return 'This field must contain only numbers or letters.';
        }
        if (this.hasValidator(validators, 'emailFormat')) {
            return 'This field must contain a valid e-mail address.';
        }
        if (this.hasValidator(validators, 'noSpace')) {
            return 'This field should not have any spaces.';
        }
        if (this.hasValidator(validators, 'alphanumericUnderscoreHyphen')) {
            return 'This field must contain only numbers, letters, underscores or hyphens.';
        }
        if (this.hasValidator(validators, 'globalNameValidator')) {
            return 'This field must contain only numbers, letters, underscores, parenthesis, spaces, hyphens or apostrophes.';
        }
        if (this.hasValidator(validators, 'localNameValidator')) {
            return 'This field contains a character which is not allowed.';
        }
        if (this.hasValidator(validators, 'alphanumericMinusAndSpace')) {
            return 'This field must contain only numbers, letters, minuses or spaces.';
        }
        if (this.hasValidator(validators, 'percentage')) {
            return 'This field must contain a valid percentage number.';
        }
        if (this.hasValidator(validators, 'companyAscii') || this.hasValidator(validators, 'cityAscii')) {
            return 'This field must contain only valid characters.';
        }
        if (this.hasValidator(validators, 'AtMost5Digits2Decimals')) {
            return 'This field must contain only 5 digit numbers and maximum 2 decimals.';
        }
        if (this.hasValidator(validators, 'number')) {
            return 'This field must be a number';
        }

        return null;
    }

    private getCustomValidationError(errors: ValidationErrors): string | null {
        if (errors.validatePhoneNumber || errors.invalidPhone) {
            return 'This field must contain a valid phone format.';
        }
        if (errors['4letters']) {
            return 'This field must contain 4 letters.';
        }
        if (errors['2letters2digits']) {
            return 'This field must contain 2 letters followed by 2 digits.';
        }
        if (errors['alphanumericOfSize'] && errors['requiredSize']) {
            return `This field must contain ${errors['requiredSize']} alphanumeric characters.`;
        }
        return null;
    }

    private getSpecialValidationError(errors: ValidationErrors): string | null {
        if (errors?.matDatepickerFilter) {
            return 'Selected date is not valid.';
        }
        return null;
    }

    private hasValidator(validators: string[], validatorName: string): boolean {
        return validators?.includes(validatorName);
    }

    getFieldError(field: LocationAddEditFormField, errors: any, isEntityExistent: boolean, addEditForm: UntypedFormGroup, index?: number): string {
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

    navigateBack(): void {
        void this.router.navigate(['/locations/overview']);
    }

    private getControlInitialState(requestData: ILocationDetails, field: LocationAddEditFormField): any {
        if (field?.fieldContainer) {
            const container = requestData?.[field.fieldContainer];
            if (container && typeof container === 'object' && !Array.isArray(container)) {
                return container[field.field];
            }
            return requestData?.[field?.field];
        }

        if (field.inputType === 'number') {
            let defaultValue: string = requestData[field?.field] ?? '0';
            if (field.numberOfDigits) {
                defaultValue = Number(defaultValue).toFixed(field.numberOfDigits);
            }
            return defaultValue;
        }
        return requestData[field?.field];
    }

    openLocationSizeDataDialog(dialog: MatDialog, options: ILocationSizeDataDialogOptions): void {
        blurActiveElement();
        dialog.open(LocationManagementViewSizeDetailsDialogComponent, {
            data: {
                locationId: options.locationId,
                isBusinessTypeFB: options.isBusinessTypeFB,
                unitOfMeasure: options.unitOfMeasure
            },
            panelClass: 'location-size-pop-up',
            width: options.dialogWidth,
            autoFocus: false,
            restoreFocus: false,
            viewContainerRef: options.viewContainerRef,
            injector: options.environmentInjector
        });
    }

    mapLocationDetailsToForm(resp: ILocationTransfer, isView?: boolean): ILocationDetails {
        this.initializeLocationOperationalSize(resp);
        const lookupEntities = this.extractLookupEntities(resp);
        this.setLookupEntityLabels(lookupEntities, isView);
        this.fixContactNumber(resp);

        return {
            ...resp,
            ...this.mapCompanyEntities(resp),
            ...this.mapLocationEntities(resp),
            ...this.mapCurrencyEntities(resp),
            ...this.mapChannelAndFinancialEntities(resp, isView),
            ...this.mapTransportEntities(resp),
            ...this.mapShopSize(resp),
            ...this.mapWorkingDaysAndStatus(resp),
            ...this.mapMisCodes(resp),
            ...this.mapFlightInfo(lookupEntities),
            ...this.mapBrands(lookupEntities),
            ...this.mapPosDetails(resp, lookupEntities),
            ...this.mapContactDetails(resp),
            ...this.mapReportingAttributes(resp),
            ...this.mapCategories(resp),
            ...this.mapSiteCodeUnknownFlags(resp)
        };
    }

    private mapSiteCodeUnknownFlags(resp: ILocationTransfer): {
        sapSiteCodeUnknown: boolean;
        localSiteCodeUnknown: boolean;
        cfinUnknown: boolean;
    } {
        return {
            sapSiteCodeUnknown: resp?.sapSiteCode === TBC0,
            localSiteCodeUnknown: resp?.localShopCode === TBC,
            cfinUnknown: !!resp?.cfinUnknown || resp?.hfmShopCode === TBC
        };
    }

    private initializeLocationOperationalSize(resp: ILocationTransfer): void {
        resp.locationOperationalSize = resp.locationOperationalSize || { totalOperationalSpace: 0, effectiveDate: '' };
    }

    private extractLookupEntities(resp: ILocationTransfer): any {
        return {
            securityZone: resp?.flightInfo?.securityZone,
            schengen: resp?.flightInfo?.schengen,
            concourse: resp?.flightInfo?.concourse,
            gate: resp?.flightInfo?.gate,
            serviceFormat: resp?.serviceDetail?.serviceFormat,
            kitchenConcept: resp?.serviceDetail?.kitchenConcept,
            locationBrand: resp?.selectedBrands?.locationBrand,
            avoltaBrand: this.normalizeSelectedBrandLookup(resp?.selectedBrands?.avoltaBrand),
            avoltaFbBrand: this.normalizeSelectedBrandLookup(resp?.selectedBrands?.avoltaFbBrand),
            retailMonoBrand: resp?.selectedBrands?.retailMonoBrand,
            fbMonoBrand: resp?.selectedBrands?.fbMonoBrand,
            posTech: resp?.posDetails?.posTech,
            posTechType: resp?.posDetails?.posTechType,
            channel: resp?.channel,
            financialShopType: resp?.financialShopType
        };
    }

    private normalizeSelectedBrandLookup(brand?: string | ILookup): ILookup | undefined {
        if (!brand) {
            return undefined;
        }

        if (typeof brand === 'string') {
            return {
                code: brand,
                label: brand
            };
        }

        return brand;
    }

    private getConfiguredBrandLabel(brand: ILookup): string {
        return formatConfiguredBrandDisplayLabel(
            brand,
            this.helperService.setLabelOnEntity(brand, ['code', 'description']),
        );
    }

    private setLookupEntityLabels(lookupEntities: any, isView?: boolean): void {
        if (lookupEntities.securityZone?.code) {
            lookupEntities.securityZone.label = this.helperService.setLabelOnEntity(lookupEntities.securityZone, ['code']);
        }
        if (lookupEntities.schengen?.code) {
            lookupEntities.schengen.label = this.helperService.setLabelOnEntity(lookupEntities.schengen, ['code']);
        }
        if (lookupEntities.serviceFormat?.code) {
            lookupEntities.serviceFormat.label = this.helperService.setLabelOnEntity(lookupEntities.serviceFormat, ['code', 'description']);
        }
        if (lookupEntities.kitchenConcept?.code) {
            lookupEntities.kitchenConcept.label = this.helperService.setLabelOnEntity(lookupEntities.kitchenConcept, ['code', 'description']);
        }
        if (lookupEntities.avoltaBrand?.code) {
            lookupEntities.avoltaBrand.label = this.getConfiguredBrandLabel(lookupEntities.avoltaBrand);
        }
        if (lookupEntities.avoltaFbBrand?.code) {
            lookupEntities.avoltaFbBrand.label = this.getConfiguredBrandLabel(lookupEntities.avoltaFbBrand);
        }
        if (lookupEntities.retailMonoBrand?.code) {
            lookupEntities.retailMonoBrand.label = this.getConfiguredBrandLabel(lookupEntities.retailMonoBrand);
        }
        if (lookupEntities.fbMonoBrand?.code) {
            lookupEntities.fbMonoBrand.label = this.getConfiguredBrandLabel(lookupEntities.fbMonoBrand);
        }
        if (lookupEntities.posTech?.code) {
            lookupEntities.posTech.label = this.helperService.setLabelOnEntity(lookupEntities.posTech, ['code']);
        }
        if (lookupEntities.posTechType?.code) {
            lookupEntities.posTechType.label = this.helperService.setLabelOnEntity(lookupEntities.posTechType, ['code']);
        }
        if (lookupEntities.channel?.code) {
            lookupEntities.channel.label = this.helperService.setLabelOnEntity(lookupEntities.channel, isView ? ['shortCode', 'code'] : ['shortCode', 'code', 'description']);
        }
        if (lookupEntities.financialShopType?.code) {
            lookupEntities.financialShopType.label = this.helperService.setLabelOnEntity(lookupEntities.financialShopType, ['shortCode', 'code']);
        }
    }

    private fixContactNumber(resp: ILocationTransfer): void {
        if ((resp.contactDetails?.contactNumber?.length > 1 && resp.contactDetails.contactNumberPrefix) &&
            !resp.contactDetails.contactNumber.startsWith(resp.contactDetails.contactNumberPrefix)) {
            resp.contactDetails.contactNumber = resp.contactDetails.contactNumberPrefix + resp.contactDetails.contactNumber;
        }
    }

    private mapCompanyEntities(resp: ILocationTransfer): any {
        return {
            region: {
                ...resp.company?.region,
                label: this.helperService.setLabelOnEntity(resp.company?.region, ['code', 'name'], 'shortName')
            },
            subregion: {
                ...resp.company?.subregion,
                label: this.helperService.setLabelOnEntity(resp.company?.subregion, ['code', 'name'], 'shortName')
            },
            company: resp.company ? { ...resp.company, label: this.helperService.setLabelOnEntity(resp.company, ['code', 'name']) } : null,
            businessUnit: {
                ...resp?.company?.businessUnit,
                label: this.helperService.setLabelOnEntity(resp.company?.businessUnit, ['code', 'name'])
            }
        };
    }

    private mapLocationEntities(resp: ILocationTransfer): any {
        return {
            cluster: {
                ...resp.cluster,
                label: this.helperService.setLabelOnEntity(resp.cluster, ['code', 'name'])
            },
            division: {
                ...resp.division,
                label: this.helperService.setLabelOnEntity(resp.division, ['code', 'name'])
            },
            country: resp.country ? { ...resp.country, label: this.helperService.setLabelOnEntity(resp.country, ['code', 'name']) } : null,
            city: resp.city ? { ...resp.city, label: this.helperService.setLabelOnEntity(resp.city, ['name']) } : null,
            branch: resp.branch ? { ...resp.branch, label: this.helperService.setLabelOnEntity(resp.branch, ['code', 'name']) } : null,
            backOffice: resp.backOffice ? { ...resp.backOffice, label: this.helperService.setLabelOnEntity(resp.backOffice, ['code', 'name']) } : null
        };
    }

    private mapCurrencyEntities(resp: ILocationTransfer): any {
        return {
            localSellingCurrency: resp.localSellingCurrency ? {
                ...resp.localSellingCurrency,
                label: this.helperService.setLabelOnEntity(resp.localSellingCurrency, ['code', 'description'])
            } : null,
            localReportingCurrency: resp.localReportingCurrency ? {
                ...resp.localReportingCurrency,
                label: this.helperService.setLabelOnEntity(resp.localReportingCurrency, ['code', 'description'])
            } : null
        };
    }

    private mapChannelAndFinancialEntities(resp: ILocationTransfer, isView?: boolean): any {
        return {
            channel: resp.channel ? {
                ...resp.channel,
                label: this.helperService.setLabelOnEntity(resp.channel, isView ? ['shortCode', 'code'] : ['shortCode', 'code', 'description'])
            } : null,
            financialShopType: resp.financialShopType ? {
                ...resp.financialShopType,
                label: this.helperService.setLabelOnEntity(resp.financialShopType, ['shortCode', 'code'])
            } : null
        };
    }

    private mapTransportEntities(resp: ILocationTransfer): any {
        return {
            operation: resp.operation ? { ...resp.operation, label: this.helperService.setLabelOnEntity(resp.operation, ['code', 'name']) } : null,
            airport: resp.airport ? { ...resp.airport, label: this.helperService.setLabelOnEntity(resp.airport, ['iata', 'name']) } : null,
            terminal: resp.terminal ? { ...resp.terminal, label: this.helperService.setLabelOnEntity(resp.terminal, ['code', 'name']) } : null
        };
    }

    private mapShopSize(resp: ILocationTransfer): any {
        // Preserve intentional null SQM when only the SQF companion is populated.
        const totalCommercialSpace = resp?.locationOperationalSize?.totalOperationalSpace ?? null;
        const totalCommercialSpaceSqf =
            resp?.locationOperationalSize?.totalOperationalSpaceSqf ?? resp['totalCommercialSpaceSqf'] ?? null;
        return {
            shopSize: {
                totalCommercialSpace,
                totalCommercialSpaceSqf,
                totalContractualSpace: resp['totalContractualSpace'],
                totalContractualSpaceSqf: resp['totalContractualSpaceSqf'],
                totalSqm: resp['totalSqm'],
                // Location Size module uses `totalSqf`; Loc Mgmt shopSize keeps `totalSqmSqf`.
                totalSqmSqf: resp['totalSqmSqf'] ?? resp['totalSqf'],
                totalCommercialSpaceEditedIn: null,
                totalContractualSpaceEditedIn: null
            },
            locationOperationalSize: {
                ...resp?.locationOperationalSize,
                totalOperationalSpace: totalCommercialSpace,
                totalOperationalSpaceSqf: totalCommercialSpaceSqf
            },
            totalContractualSpace: resp['totalContractualSpace'],
            totalContractualSpaceSqf: resp['totalContractualSpaceSqf']
        };
    }

    private mapWorkingDaysAndStatus(resp: ILocationTransfer): any {
        return {
            workingDays: this.configureWorkingDays(resp),
            isreopeningDate: !!resp.reopeningDate,
            lastLocationStatus: resp.locationStatus
        };
    }

    private mapMisCodes(resp: ILocationTransfer): any {
        return {
            locationMisCode: resp?.misCodes?.locationMisCode,
            countryMisCode: resp?.misCodes?.countryMisCode,
            branchMisCode: resp?.misCodes?.branchMisCode,
            backofficeMisCode: resp?.misCodes?.backofficeMisCode
        };
    }

    private mapFlightInfo(lookupEntities: any): any {
        return {
            securityZone: lookupEntities.securityZone,
            concourse: lookupEntities.concourse,
            gate: lookupEntities.gate,
            schengen: lookupEntities.schengen
        };
    }

    private mapBrands(lookupEntities: any): any {
        return {
            serviceFormat: lookupEntities.serviceFormat,
            kitchenConcept: lookupEntities.kitchenConcept,
            locationBrand: lookupEntities.locationBrand,
            avoltaBrand: lookupEntities.avoltaBrand,
            avoltaFbBrand: lookupEntities.avoltaFbBrand,
            retailMonoBrand: lookupEntities.retailMonoBrand,
            fbMonoBrand: lookupEntities.fbMonoBrand
        };
    }

    private mapPosDetails(resp: ILocationTransfer, lookupEntities: any): any {
        return {
            posTech: lookupEntities.posTech,
            posTechType: lookupEntities.posTechType,
            posNo: resp?.posDetails?.posNo
        };
    }

    private mapContactDetails(resp: ILocationTransfer): any {
        return {
            address: resp?.contactDetails?.address,
            postCode: resp?.contactDetails?.postCode,
            contactNumberPrefix: resp?.contactDetails?.contactNumberPrefix,
            contactNumber: resp?.contactDetails?.contactNumber,
            contactEmail: resp?.contactDetails?.contactEmail,
            gpsInformation: {
                gpsLat: resp?.contactDetails?.gpsLat,
                gpsLong: resp?.contactDetails?.gpsLong
            }
        };
    }

    private mapReportingAttributes(resp: ILocationTransfer): any {
        return {
            wsrl1: resp?.reportingAttributes?.wsrl1,
            wsrl2: resp?.reportingAttributes?.wsrl2,
            wsrl3: {
                wsrl3Main: resp?.reportingAttributes?.wsrl3,
                wsrl3_1: resp?.reportingAttributes?.wsrl3?.split(';')[0],
                wsrl3_2: resp?.reportingAttributes?.wsrl3?.split(';')[1],
                wsrl3_3: resp?.reportingAttributes?.wsrl3?.split(';')[2],
            },
            reportingActiveStatus: resp?.reportingAttributes?.reportingActiveStatus,
            contractEndDate: resp?.reportingAttributes?.contractEndDate,
            isFranchise: resp?.reportingAttributes?.isFranchise,
            reasonMessages: resp.reasonMessages
        };
    }

    private mapCategories(resp: ILocationTransfer): any {
        return {
            categories: this.helperService.addLabelAndSortByCode(resp.categories || [], ['code', 'description'])
        };
    }

    private getLocationStatusFromHistoryObject(locationStatus: ILocationHistory): any {
        const locationStatusConcatenation = locationStatus.historyField?.history;
        const locationStatusValue = locationStatusConcatenation?.split('-')[0] || '';
        return locationStatusValue.trim();
    }


    configureWorkingDays(resp: ILocationDetails): IWorkingDay[] {
        const workingDaysClone = _cloneDeep(WORKING_DAYS_DEFAULT_VALUES);
        if (!resp?.workingDays) {
            resp.workingDays = resp?.locationWorkingDays;
        }
        const workingDays = workingDaysClone.map(day => {
            const scheduledDay = resp?.workingDays?.find(respDay => respDay?.workingDay === day?.workingDay);
            if (scheduledDay) {
                scheduledDay.open ??= true;
                return scheduledDay;
            } else {
                day.open = false;
                return day;
            }
        });
        return workingDays;
    }

    instantiateMandatoryByBusinessTypeValidator(requestData: ILocationDetails, field: LocationAddEditFormField): LocationMandatoryByBusinessTypeValidatorModel {
        let currentRequestData: ILocationDetails = requestData;
        const locationManagementMandatoryService = this.injector.get(LocationManagementMandatoryService);

        const validator: ValidatorFn = (fieldControl: AbstractControl): ValidationErrors | null => {
            if (!fieldControl.parent) {
                return;
            }

            if (locationManagementMandatoryService.isFieldMandatoryByBusinessType(field, currentRequestData) && !fieldControl.value) {
                return field.inputType === 'radio' && typeof fieldControl.value === 'boolean' ? null : { required: true };
            }
            return null;
        };

        function setNewLocationDetails(newLocationDetails: ILocationDetails) {
            currentRequestData = newLocationDetails;
        }

        return { validator, setNewLocationDetails };
    }

    removeZero($event: any, addEditForm: UntypedFormGroup, field: LocationAddEditFormField, subfield?: LocationAddEditFormField): void {
        LocationFormService.filterZeros($event, addEditForm, field, subfield);
    }

    static filterZeros($event: any, addEditForm: UntypedFormGroup, field: LocationAddEditFormField, subfield?: LocationAddEditFormField): void {
        if (Number($event?.target?.value) !== 0
            || (field?.inputType !== 'number' && !['number', 'dialogInput'].includes(subfield?.inputType))) {
            return;
        }
        if (field.subFields) {
            const parentControl: UntypedFormArray = addEditForm.controls[field.field] as UntypedFormArray;
            parentControl.controls[subfield.field].setValue(null);
        } else {
            addEditForm.controls[field.formControlName].setValue(null);
        }
    }

    handleNumberOfDigits(value, field: LocationAddEditFormField) {
        if (field.numberOfDigits >= 0) {
            value = Number(value).toFixed(field.numberOfDigits);
        }
        return value;
    }

    handleNegativeValue(value, field: LocationAddEditFormField) {
        if (field.preventNegativeValue && Number(value) < 0) {
            value = Math.abs(value);
        }
        return value;
    }
}
