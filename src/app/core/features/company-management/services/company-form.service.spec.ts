import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CompanyFormService } from './company-form.service';
import { CompanyManagementEditabilityService } from 'app/core/features/company-management/services/company-management-editability.service';
import { CompanyManagementPermissionsService } from 'app/core/features/company-management/services/company-management-permissions.service';
import { ICompanyDetails } from 'app/core/features/company-management/models/company-details.model';
import { Validators } from '@angular/forms';

describe('CompanyFormService', () => {
    let service: CompanyFormService;
    let mockCompanyManagementEditabilityService: any;
    let mockCompanyManagementPermissionsService: any;

    beforeEach(() => {
        mockCompanyManagementEditabilityService = {
            getRequestData: jest.fn(),
        };
        mockCompanyManagementPermissionsService = {
            getMostPermissiveRoleAvailable: jest.fn(),
        };
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [
                CompanyFormService,
                { provide: CompanyManagementEditabilityService, useValue: mockCompanyManagementEditabilityService },
                { provide: CompanyManagementPermissionsService, useValue: mockCompanyManagementPermissionsService },
            ],
        });

        service = TestBed.inject(CompanyFormService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should initialize correctly without throwing any errors', () => {
        expect(service).toBeDefined();
    });

    describe('phoneNumberValidator', () => {
        it('should return null for valid phone number', () => {
            const validPhone = { number: '8344123454', countryCode: 'IN' };
            const mockRequestData: ICompanyDetails = { contactNumberPrefix: '+91', country: { code: 'IN' } };
            mockCompanyManagementEditabilityService.getRequestData.mockReturnValue(mockRequestData);
            const control: any = { value: validPhone };
            const validator = service['phoneNumberValidator']();
            const result = validator(control);
            expect(result).toBeNull();
        });

        it('should return invalidPhone error for invalid phone number', () => {
            const invalidPhone = { number: '12345abc', countryCode: 'US' };
            const mockRequestData: ICompanyDetails = { contactNumberPrefix: '+1', country: { code: 'US' } };
            mockCompanyManagementEditabilityService.getRequestData.mockReturnValue(mockRequestData);
            const control: any = { value: invalidPhone };
            const validator = service['phoneNumberValidator']();
            const result = validator(control);
            expect(result).toEqual({ invalidPhone: true });
        });

        it('should return invalidPhone error for phone number not matching the prefix', () => {
            const phone = { number: '987654321', countryCode: 'US' };
            const mockRequestData: ICompanyDetails = { contactNumberPrefix: '+1', country: { code: 'US' } };
            mockCompanyManagementEditabilityService.getRequestData.mockReturnValue(mockRequestData);
            const control: any = { value: phone };
            const validator = service['phoneNumberValidator']();
            const result = validator(control);
            expect(result).toEqual({ invalidPhone: true });
        });
    });

    describe('createValidators', () => {
        it('should create phoneFormat validator when "phoneFormat" validator is specified', () => {
            const field = { validators: ['phoneFormat'] } as any;
            const mockRequestData: ICompanyDetails = { contactNumberPrefix: '+1', country: { code: 'US' } };
            mockCompanyManagementEditabilityService.getRequestData.mockReturnValue(mockRequestData);
            const validators = service['createValidators'](mockRequestData, field);
            expect(validators[0].length).toBe(1);
            expect(validators[0][0]).toBeDefined();
        });

        it('should create multiple validators when more than one is specified', () => {
            const field = { validators: ['phoneFormat', 'required'] } as any;
            const mockRequestData: ICompanyDetails = { contactNumberPrefix: '+1', country: { code: 'US' } };
            mockCompanyManagementEditabilityService.getRequestData.mockReturnValue(mockRequestData);
            const validators = service['createValidators'](mockRequestData, field);
            expect(validators[0].length).toBe(2);
            expect(validators[0][0]).toBeDefined();
            expect(validators[0][1]).toBe(Validators.required);
        });
    });

    describe('createErrorMessage', () => {
        it('should return required error message', () => {
            const errors = { required: true };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('Required field.');
        });

        it('should return maxlength error message', () => {
            const errors = { maxlength: { requiredLength: 10, actualLength: 12 } };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('Length should have less 10 characters. Current length is 12.');
        });

        it('should return minlength error message', () => {
            const errors = { minlength: { requiredLength: 5, actualLength: 3 } };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('Length should have at least 5 characters. Current length is 3.');
        });

        it('should return invalidPhone error message', () => {
            const errors = { invalidPhone: true };
            const result = service.createErrorMessage(errors);
            expect(result).toBe('This field must contain a valid phone format.');
        });
    });

    it('should return edit title when entity exists and has a name', () => {
        const title = service.getTitle(true, 'Acme Corp');
        expect(title).toBe('Edit Company: Acme Corp');
    });

    it('should return edit title with empty name when entity exists but no name is provided', () => {
        const title = service.getTitle(true, '');
        expect(title).toBe('Edit Company: ');
    });

    it('should return new company entry title when entity does not exist', () => {
        const title = service.getTitle(false, 'Any');
        expect(title).toBe('New Company Entry');
    });

    it('should return validators based on field definitions', () => {
        const field = {
            field: 'companyName',
            validators: ['required', 'minLength', 5, 'maxLength', 10],
        };
        const result = (service as any).createValidators({}, field);
        const validators = result[0];
        expect(validators.length).toBe(3);
        const control = { value: '' };
        expect(validators[0](control)).toEqual({ required: true });
        const minLengthValidator = validators[1];
        expect(minLengthValidator({ value: 'abc' })).toEqual({
            minlength: { requiredLength: 5, actualLength: 3 },
        });
        const maxLengthValidator = validators[2];
        expect(maxLengthValidator({ value: 'abcdefghijk' })).toEqual({
            maxlength: { requiredLength: 10, actualLength: 11 },
        });
    });

    it('should return initial state value from requestData', () => {
        const requestData = { companyName: 'Test Corp' };
        const field = { field: 'companyName', validators: [] };
        const result = (service as any).getControlInitialState(requestData, field);
        expect(result).toBe('Test Corp');
    });

    it('should map validation messages to form errors', () => {
        const err = {
            error: {
                validationMessages: [
                    { companyName: 'Name is required' },
                    { address: 'Address is too short' }
                ]
            }
        };
        const result = service.mapErrorMessages(err);
        expect(result).toEqual([
            { fieldName: 'companyName', errorMessage: 'Name is required' },
            { fieldName: 'address', errorMessage: 'Address is too short' }
        ]);
    });

    it('should return empty array if there are no validation messages', () => {
        const err = { error: { validationMessages: [] } };
        const result = service.mapErrorMessages(err);
        expect(result).toEqual([]);
    });

    it('should return label if present in option', () => {
        const result = service.searchDisplayFn({ label: 'Label Value' });
        expect(result).toBe('Label Value');
    });

    it('should return description if label is absent but description is present', () => {
        const result = service.searchDisplayFn({ description: 'Description Value' });
        expect(result).toBe('Description Value');
    });

    it('should return name if label and description are absent', () => {
        const result = service.searchDisplayFn({ name: 'Company Name' });
        expect(result).toBe('Company Name');
    });

    it('should return undefined if no valid display properties are present', () => {
        const result = service.searchDisplayFn({});
        expect(result).toBeUndefined();
    });

    it('should return undefined if option is undefined', () => {
        const result = service.searchDisplayFn(undefined);
        expect(result).toBeUndefined();
    });

    it('should return true if field is touched and invalid (not in edit mode)', () => {
        const field = { formControl: { touched: true, invalid: true } };
        const result = service.hasFormValidationErrors(field, false);
        expect(result).toBe(true);
    });

    it('should return false if field is not touched (not in edit mode)', () => {
        const field = { formControl: { touched: false, invalid: true } };
        const result = service.hasFormValidationErrors(field, false);
        expect(result).toBe(false);
    });

    it('should return true if in edit mode and field is invalid', () => {
        const field = { formControl: { invalid: true } };
        const result = service.hasFormValidationErrors(field, true);
        expect(result).toBe(true);
    });

    it('should handle array type with index', () => {
        const field = {
            saveType: 'array',
            formControl: { controls: [{ touched: true, invalid: true }] }
        };
        const result = service.hasFormValidationErrors(field, false, 0);
        expect(result).toBe(true);
    });

    it('should fallback to using field directly if formControl is undefined', () => {
        const field = { touched: true, invalid: true };
        const result = service.hasFormValidationErrors(field);
        expect(result).toBe(true);
    });

    it('should return null if errors are not provided', () => {
        const result = service.createErrorMessage(null);
        expect(result).toBeNull();
    });

    it('should return required field message', () => {
        const result = service.createErrorMessage({ required: true });
        expect(result).toBe('Required field.');
    });

    it('should return max length error message', () => {
        const error = { maxlength: { requiredLength: 10, actualLength: 15 } };
        const result = service.createErrorMessage(error);
        expect(result).toContain('Length should have less 10 characters');
    });

    it('should return min length error message', () => {
        const error = { minlength: { requiredLength: 5, actualLength: 2 } };
        const result = service.createErrorMessage(error);
        expect(result).toContain('Length should have at least 5 characters');
    });

    it('should return phone validation error', () => {
        const result = service.createErrorMessage({ validatePhoneNumber: true });
        expect(result).toBe('This field must contain a valid phone format.');
    });

    it('should return 4letters error', () => {
        const result = service.createErrorMessage({ '4letters': true });
        expect(result).toBe('This field must contain 4 letters.');
    });

    it('should return 2letters2digits error', () => {
        const result = service.createErrorMessage({ '2letters2digits': true });
        expect(result).toBe('This field must contain 2 letters followed by 2 digits.');
    });

    it('should fall back to createPatternError or getFirstError', () => {
        const errors = { pattern: true, somethingElse: true };
        const field = { validators: ['emailFormat'] };
        const result = service.createErrorMessage(errors, field);
        expect(result).toBe('This field must contain a valid e-mail address.');
    });

    it('should return null if formControl is missing', () => {
        const field = {};
        const result = service.getFormValidationErrors(field);
        expect(result).toBeNull();
    });

    it('should return error message for single control error', () => {
        const field = { formControl: { errors: { required: true } } };
        const result = service.getFormValidationErrors(field);
        expect(result).toBe('Required field.');
    });

    it('should return error for array field with column', () => {
        const field = {
            formControl: {
                controls: [
                    { controls: { name: { errors: { required: true } } }, invalid: true }
                ]
            }
        };
        const col = { field: 'name' };
        const result = service.getFormValidationErrors(field, 0, col);
        expect(result).toBe('Required field.');
    });

    it('should return error for array control with general errors', () => {
        const field = {
            formControl: {
                controls: [{ invalid: true, errors: { minlength: { requiredLength: 5, actualLength: 3 } } }]
            }
        };
        const result = service.getFormValidationErrors(field, 0);
        expect(result).toContain('Length should have at least 5 characters');
    });

    it('should format length error correctly', () => {
        const error = { requiredLength: 8, actualLength: 4 };
        const result = service.createLengthError(error, 'at least', 'minimum');
        expect(result).toBe('Length should have at least 8 characters. Current length is 4.');
    });

    it('should return pattern error based on validator key', () => {
        const errors = { pattern: true };
        const validators = ['noSpace'];
        const result = service.createPatternError(errors, validators);
        expect(result).toBe('This field should not have any spaces.');
    });

    it('should return null if no matching pattern error', () => {
        const errors = { pattern: true };
        const validators = ['unknownValidator'];
        const result = service.createPatternError(errors, validators);
        expect(result).toBeNull();
    });

    it('should return null if no pattern error present', () => {
        const errors = { required: true };
        const validators = ['numeric'];
        const result = service.createPatternError(errors, validators);
        expect(result).toBeNull();
    });

    it('should return first error key', () => {
        const errors = { required: true, minlength: { requiredLength: 3, actualLength: 1 } };
        const result = service.getFirstError(errors);
        expect(result).toBe('required');
    });
    
    describe('closeSelectableFields', () => {
        it('should call close on each item in the QueryList with the provided event', () => {
            const closeSpy1 = jest.fn();
            const closeSpy2 = jest.fn();
            const mockEvent = { key: 'Escape' };
            const mockQueryList: any = {
                toArray: () => [{ close: closeSpy1 }, { close: closeSpy2 }]
            };

            (service as any).closeSelectableFields(mockQueryList, mockEvent);

            expect(closeSpy1).toHaveBeenCalledWith(mockEvent);
            expect(closeSpy2).toHaveBeenCalledWith(mockEvent);
        });

        it('should safely do nothing when query list is null/undefined', () => {
            expect(() => (service as any).closeSelectableFields(undefined, { key: 'Escape' })).not.toThrow();
        });
    });
});
