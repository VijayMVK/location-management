import {ConfigurationFormService} from './configuration-form.service';
import {UntypedFormControl, UntypedFormGroup, ValidationErrors, Validators} from '@angular/forms';

describe('ConfigurationFormService', () => {
    let service: ConfigurationFormService;

    beforeEach(() => {
        service = new ConfigurationFormService();
    });

    describe('createValidators', () => {
        it('should create required validators', () => {
            const field = { validators: ['required'] };
            const validators = service['createValidators'](field);
            expect(validators[0]).toContainEqual(expect.any(Function));
        });

        it('should create minLength and maxLength validators', () => {
            const field = { validators: ['minLength', 3, 'maxLength', 10] };
            const validators = service['createValidators'](field);
            expect(validators[0]).toContainEqual(expect.any(Function));
        });
    });

    describe('getCellErrorMessage', () => {
        it('should return the correct error message for a field', () => {
            const field = { field: 'name' };
            const errors = [{ fieldName: 'name', errorMessage: 'Field is required' }];
            const errorMessage = service.getCellErrorMessage(field, errors, {} as UntypedFormGroup);
            expect(errorMessage).toBe('Field is required');
        });

        it('should return null if no errors are found', () => {
            const field = { field: 'name' };
            const errors = [];
            const errorMessage = service.getCellErrorMessage(field, errors, {} as UntypedFormGroup);
            expect(errorMessage).toBeNull();
        });
    });

    describe('hasFormValidationErrors', () => {
        it('should return true if form control is invalid and touched', () => {
            const field = { formControl: new UntypedFormControl('', [Validators.required]) };
            field.formControl.markAsTouched();
            const hasErrors = service.hasFormValidationErrors(field);
            expect(hasErrors).toBe(true);
        });

        it('should return false if form control is valid', () => {
            const field = { formControl: new UntypedFormControl('valid') };
            const hasErrors = service.hasFormValidationErrors(field);
            expect(hasErrors).toBe(false);
        });
    });

    describe('getFormValidationErrors', () => {
        it('should return validation errors for a form field', () => {
            const field = { formControl: new UntypedFormControl('', [Validators.required]) };
            field.formControl.markAsTouched();
            const errors = service.getFormValidationErrors(field);
            expect(errors).toEqual('Required field.');
        });

        it('should return null if form control is not touched', () => {
            const field = { formControl: new UntypedFormControl('') };
            const errors = service.getFormValidationErrors(field);
            expect(errors).toBeNull();
        });
    });

    describe('createErrorMessage', () => {
        it('should return the required error message', () => {
            const errors = { required: true };
            const message = service.createErrorMessage(errors);
            expect(message).toBe('Required field.');
        });

        it('should return the maxLength error message', () => {
            const errors = { maxlength: { requiredLength: 10, actualLength: 12 } };
            const message = service.createErrorMessage(errors);
            expect(message).toBe('Length should be less than or equal to 10 characters. Current length is 12.');
        });

        it('should return the custom pattern error message for numeric fields', () => {
            const errors = { pattern: true };
            const field = { validators: ['numeric'] };
            const message = service.createErrorMessage(errors, field);
            expect(message).toBe('This field must contain only numbers.');
        });
    });

    describe('mapErrorMessages', () => {
        it('should map error messages correctly', () => {
            const errorResponse = {
                error: {
                    errors: {
                        name: 'Name is required'
                    }
                }
            };
            const mappedErrors = service.mapErrorMessages(errorResponse);
            expect(mappedErrors.length).toBe(1);
            expect(mappedErrors[0].errorMessage).toBe('Name is required');
        });
    });

    describe('getFormErrors', () => {
        it('should return an array of form errors', () => {
            const errors = {
                name: 'Name is required',
                email: 'Invalid email'
            };
            const formErrors = service.getFormErrors(errors);
            expect(formErrors.length).toBe(2);
            expect(formErrors[0].errorMessage).toBe('Name is required');
        });
    });

    describe('ConfigurationFormService - Edge Cases', () => {
        let service: ConfigurationFormService;

        beforeEach(() => {
            service = new ConfigurationFormService();
        });

        describe('createValidators - Edge Cases', () => {
            it('should return an empty array if no validators are provided', () => {
                const field = { validators: [] };
                const validators = service['createValidators'](field);
                expect(validators[0].length).toBe(0);
            });

            it('should ignore unknown validator types', () => {
                const field = { validators: ['unknownValidator'] };
                const validators = service['createValidators'](field);
                expect(validators[0].length).toBe(0);
            });
        });

        describe('getCellErrorMessage - Edge Cases', () => {
            it('should handle undefined errors gracefully', () => {
                const field = { field: 'name' };
                const errorMessage = service.getCellErrorMessage(field, undefined, {} as UntypedFormGroup);
                expect(errorMessage).toBeNull();
            });

            it('should handle errors for subFields', () => {
                const field = {
                    subFields: [{ field: 'subName' }]
                };
                const errors = [{ fieldName: 'subName', errorMessage: 'Subfield error' }];
                const errorMessage = service.getCellErrorMessage(field, errors, {} as UntypedFormGroup);
                expect(errorMessage).toBe('Subfield error');
            });
        });

        describe('createErrorMessage - Custom Patterns', () => {
            it('should handle percentage validation error message', () => {
                const errors = { pattern: true };
                const field = { validators: ['percentage'] };
                const message = service.createErrorMessage(errors, field);
                expect(message).toBe('This field must contain a valid percentage number.');
            });

            it('should handle alphanumeric with spaces error message', () => {
                const errors = { pattern: true };
                const field = { validators: ['alphanumericMinusAndSpace'] };
                const message = service.createErrorMessage(errors, field);
                expect(message).toBe('This field must contain only numbers, letters, minuses or spaces.');
            });

            it('should return null if no pattern match is found', () => {
                const errors = { pattern: true };
                const field = { validators: [] };
                const message = service.createErrorMessage(errors, field);
                expect(message).toBeNull();
            });
        });

        describe('Private Methods - Error Messages', () => {
            it('getRequiredErrorMessage should return correct message', () => {
                const message = service['getRequiredErrorMessage']();
                expect(message).toBe('Required field.');
            });

            it('getMaxLengthErrorMessage should return correct message', () => {
                const errors = { maxlength: { requiredLength: 5, actualLength: 10 } };
                const message = service['getMaxLengthErrorMessage'](errors);
                expect(message).toBe('Length should be less than or equal to 5 characters. Current length is 10.');
            });

            it('getMinLengthErrorMessage should return correct message', () => {
                const errors = { minlength: { requiredLength: 2, actualLength: 1 } };
                const message = service['getMinLengthErrorMessage'](errors);
                expect(message).toBe('Length should have at least 2 characters. Current length is 1.');
            });

            it('getPhoneNumberErrorMessage should return correct message', () => {
                const message = service['getPhoneNumberErrorMessage']();
                expect(message).toBe('This field must contain a valid phone format.');
            });

            it('getFourLettersErrorMessage should return correct message', () => {
                const message = service['getFourLettersErrorMessage']();
                expect(message).toBe('This field must contain 4 letters.');
            });

            it('getTwoLettersTwoDigitsErrorMessage should return correct message', () => {
                const message = service['getTwoLettersTwoDigitsErrorMessage']();
                expect(message).toBe('This field must contain 2 letters followed by 2 digits.');
            });

            it('getAlphanumericSizeErrorMessage should return correct message', () => {
                const errors = { alphanumericOfSize: true, requiredSize: 6 };
                const message = service['getAlphanumericSizeErrorMessage'](errors);
                expect(message).toBe('This field must contain 6 alphanumeric characters.');
            });

            it('getEmailErrorMessage should return correct message', () => {
                const message = service['getEmailErrorMessage']();
                expect(message).toBe('This field must contain a valid e-mail address.');
            });

            it('getOtherErrorMessage should return the first error key', () => {
                const errors = { customError: true };
                const message = service['getOtherErrorMessage'](errors);
                expect(message).toBe('customError');
            });

            it('should call getMinLengthErrorMessage and return its result for minlength error', () => {
                const errors: ValidationErrors = { minlength: { requiredLength: 5, actualLength: 3 } };
                const spy = jest.spyOn(service, 'getMinLengthErrorMessage').mockReturnValue(
                    'Custom minlength error message.'
                );
                const result = service.createErrorMessage(errors);
                expect(spy).toHaveBeenCalled();
                expect(result).toBe('Custom minlength error message.');
            });

            it('should call getMaxLengthErrorMessage and return its result for maxlength error', () => {
                const errors: ValidationErrors = { maxlength: { requiredLength: 15, actualLength: 20 } };
                const spy = jest.spyOn(service, 'getMaxLengthErrorMessage').mockReturnValue(
                    'Custom maxlength error message.'
                );
                const result = service.createErrorMessage(errors);
                expect(spy).toHaveBeenCalled();
                expect(result).toBe('Custom maxlength error message.');
            });

            it('should call getPhoneNumberErrorMessage and return its result for validatePhoneNumber error', () => {
                const errors: ValidationErrors = { validatePhoneNumber: true };
                const spy = jest.spyOn(service, 'getPhoneNumberErrorMessage').mockReturnValue(
                    'Custom phone number error message.'
                );
                const result = service.createErrorMessage(errors);
                expect(spy).toHaveBeenCalled();
                expect(result).toBe('Custom phone number error message.');
            });

            it('should call getAlphanumericSizeErrorMessage and return its result for alphanumericOfSize error', () => {
                const errors: ValidationErrors = { alphanumericOfSize: true, requiredSize: 8 };
                const spy = jest.spyOn(service, 'getAlphanumericSizeErrorMessage').mockReturnValue(
                    'Custom alphanumericOfSize error message.'
                );
                const result = service.createErrorMessage(errors);
                expect(spy).toHaveBeenCalledWith(errors);
                expect(result).toBe('Custom alphanumericOfSize error message.');
            });

            it('should call getEmailErrorMessage and return its result for email error', () => {
                const errors: ValidationErrors = { email: true };
                const spy = jest.spyOn(service, 'getEmailErrorMessage').mockReturnValue(
                    'Custom email error message.'
                );
                const result = service.createErrorMessage(errors);
                expect(spy).toHaveBeenCalled();
                expect(result).toBe('Custom email error message.');
            });

            it('should call getPatternErrorMessage and return its result for pattern error with numeric validator', () => {
                const errors: ValidationErrors = { pattern: true };
                const field = { validators: ['numeric'] };
                const spy = jest.spyOn(service, 'getPatternErrorMessage').mockReturnValue(
                    'Custom pattern error message for numeric.'
                );
                const result = service.createErrorMessage(errors, field);
                expect(spy).toHaveBeenCalledWith(errors, field);
                expect(result).toBe('Custom pattern error message for numeric.');
            });

            it('should call getPatternErrorMessage and return its result for pattern error with alphanumeric validator', () => {
                const errors: ValidationErrors = { pattern: true };
                const field = { validators: ['alphanumeric'] };
                const spy = jest.spyOn(service, 'getPatternErrorMessage').mockReturnValue(
                    'Custom pattern error message for alphanumeric.'
                );
                const result = service.createErrorMessage(errors, field);
                expect(spy).toHaveBeenCalledWith(errors, field);
                expect(result).toBe('Custom pattern error message for alphanumeric.');
            });

            it('should handle unknown errors without calling any helper methods', () => {
                const errors: ValidationErrors = { unknownError: true };
                const spyMin = jest.spyOn(service, 'getMinLengthErrorMessage');
                const spyMax = jest.spyOn(service, 'getMaxLengthErrorMessage');
                const spyPhone = jest.spyOn(service, 'getPhoneNumberErrorMessage');
                const result = service.createErrorMessage(errors);
                expect(spyMin).not.toHaveBeenCalled();
                expect(spyMax).not.toHaveBeenCalled();
                expect(spyPhone).not.toHaveBeenCalled();
                expect(result).toBe('unknownError');
            });

            it('should call getMinLengthErrorMessage and return its result for minlength error', () => {
                const errors: ValidationErrors = { minlength: { requiredLength: 5, actualLength: 3 } };
                const spy = jest.spyOn(service, 'getMinLengthErrorMessage').mockReturnValue(
                    'Custom minlength error message.'
                );
                const result = service.createErrorMessage(errors);
                expect(spy).toHaveBeenCalled();
                expect(result).toBe('Custom minlength error message.');
            });

            it('should call getMaxLengthErrorMessage and return its result for maxlength error', () => {
                const errors: ValidationErrors = { maxlength: { requiredLength: 15, actualLength: 20 } };
                const spy = jest.spyOn(service, 'getMaxLengthErrorMessage').mockReturnValue(
                    'Custom maxlength error message.'
                );
                const result = service.createErrorMessage(errors);
                expect(spy).toHaveBeenCalled();
                expect(result).toBe('Custom maxlength error message.');
            });

            it('should call getAlphanumericSizeErrorMessage and return its result for alphanumericOfSize error', () => {
                const errors: ValidationErrors = { alphanumericOfSize: true, requiredSize: 8 };
                const spy = jest.spyOn(service, 'getAlphanumericSizeErrorMessage').mockReturnValue(
                    'Custom alphanumericOfSize error message.'
                );
                const result = service.createErrorMessage(errors);
                expect(spy).toHaveBeenCalledWith(errors);
                expect(result).toBe('Custom alphanumericOfSize error message.');
            });

            it('should handle unknown errors without calling helper methods', () => {
                const errors: ValidationErrors = { unknownError: true };
                const spyMin = jest.spyOn(service, 'getMinLengthErrorMessage');
                const spyMax = jest.spyOn(service, 'getMaxLengthErrorMessage');
                const spyAlpha = jest.spyOn(service, 'getAlphanumericSizeErrorMessage');
                const result = service.createErrorMessage(errors);
                expect(spyMin).not.toHaveBeenCalled();
                expect(spyMax).not.toHaveBeenCalled();
                expect(spyAlpha).not.toHaveBeenCalled();
                expect(result).toBe('unknownError');
            });

            it('should call getFourLettersErrorMessage and return its result when 4letters error exists', () => {
                const errors: ValidationErrors = { '4letters': true };
                const spy = jest.spyOn(service, 'getFourLettersErrorMessage').mockReturnValue(
                    'Custom 4letters error message.'
                );
                const result = service.createErrorMessage(errors);
                expect(spy).toHaveBeenCalled();
                expect(result).toBe('Custom 4letters error message.');
            });

            it('should call getTwoLettersTwoDigitsErrorMessage and return its result when 2letters2digits error exists', () => {
                const errors: ValidationErrors = { '2letters2digits': true };
                const spy = jest.spyOn(service, 'getTwoLettersTwoDigitsErrorMessage').mockReturnValue(
                    'Custom 2letters2digits error message.'
                );
                const result = service.createErrorMessage(errors);
                expect(spy).toHaveBeenCalled();
                expect(result).toBe('Custom 2letters2digits error message.');
            });

            it('should prioritize getFourLettersErrorMessage when both 4letters and 2letters2digits errors exist', () => {
                const errors: ValidationErrors = { '4letters': true, '2letters2digits': true };
                const spyFourLetters = jest.spyOn(service, 'getFourLettersErrorMessage').mockReturnValue(
                    'Custom 4letters error message.'
                );
                const spyTwoLettersTwoDigits = jest.spyOn(service, 'getTwoLettersTwoDigitsErrorMessage');
                const result = service.createErrorMessage(errors);
                expect(spyFourLetters).toHaveBeenCalled();
                expect(spyTwoLettersTwoDigits).not.toHaveBeenCalled();
                expect(result).toBe('Custom 4letters error message.');
            });

            it('should call neither method when neither 4letters nor 2letters2digits errors exist', () => {
                const errors: ValidationErrors = {};
                const spyFourLetters = jest.spyOn(service, 'getFourLettersErrorMessage');
                const spyTwoLettersTwoDigits = jest.spyOn(service, 'getTwoLettersTwoDigitsErrorMessage');
                const result = service.createErrorMessage(errors);
                expect(spyFourLetters).not.toHaveBeenCalled();
                expect(spyTwoLettersTwoDigits).not.toHaveBeenCalled();
                expect(result).toBeUndefined();
            });
        });
    });
});

describe('Form Validation', () => {
    let service: ConfigurationFormService;
    let formBuilder: any;

    beforeEach(() => {
        service = new ConfigurationFormService();
        formBuilder = {
            group: jest.fn(() => ({
                addControl: jest.fn(),
                controls: {},
            })),
            array: jest.fn(() => ({
                push: jest.fn(),
                controls: [],
            })),
            control: jest.fn((config, validators) => ({
                value: config.value,
                disabled: config.disabled,
                validators,
                markAsTouched: jest.fn(),
                invalid: false,
                touched: false,
                errors: null,
            })),
        };
    });

    describe('initFormControls', () => {
        it('should handle array, object, and default field types', () => {
            const realFormBuilder = new (require('@angular/forms').UntypedFormBuilder)();
            const fields = [
                { formControlName: 'arr', saveType: 'array', field: 'arr', labelToDisplay: 'label', validators: ['required'] },
                { formControlName: 'obj', saveType: 'object', subFields: [{ formControlName: 'sub', field: 'sub', validators: ['required'] }] },
                { formControlName: 'def', field: 'def', validators: ['required'] },
            ];
            const requestData = { arr: [{ label: 'A' }], def: 'D', obj: { sub: 'S' } };
            const group = service.initFormControls(fields, requestData, realFormBuilder);
            expect(group).toBeDefined();
        });
        it('should handle cities special case', () => {
            const realFormBuilder = new (require('@angular/forms').UntypedFormBuilder)();
            const fields = [{ formControlName: 'cities', field: 'cities', validators: ['required'], saveType: undefined }];
            const requestData = { cities: ['city1'], type: { name: 'notOther' } };
            const group = service.initFormControls(fields, requestData, realFormBuilder);
            expect(group).toBeDefined();
        });
    });

    describe('createFormArray', () => {
        it('should create controls for each element in requestData', () => {
            const field = { field: 'arr', labelToDisplay: 'label' };
            const requestData = { arr: [{ label: 'A' }, { label: 'B' }] };
            service.createFormArray(requestData, field, formBuilder, [[jest.fn()]]);
            expect(formBuilder.control).toHaveBeenCalled();
        });
        it('should handle empty requestData', () => {
            const field = { field: 'arr', labelToDisplay: 'label' };
            const requestData = { arr: [] };
            const arr = service.createFormArray(requestData, field, formBuilder, [[jest.fn()]]);
            expect(arr).toBeDefined();
        });
    });

    describe('createFormGroup', () => {
        it('should create controls for subFields', () => {
            const realFormBuilder = new (require('@angular/forms').UntypedFormBuilder)();
            const field = { subFields: [{ formControlName: 'sub', field: 'sub', validators: ['required'] }] };
            const requestData = { sub: 'S' };
            const group = (service as any).createFormGroup(requestData, field, realFormBuilder, [[jest.fn()]]);
            expect(group).toBeDefined();
        });
    });

    describe('getControlInitialState', () => {
        it('should return user value from requestData', () => {
            const requestData = { foo: 'bar' };
            const field = { field: 'foo' };
            expect((service as any).getControlInitialState(requestData, field)).toBe('bar');
        });

        it('should return field defaultValue when requestData value is missing', () => {
            const requestData = {};
            const field = { field: 'includedInPax', defaultValue: false };
            expect((service as any).getControlInitialState(requestData, field)).toBe(false);
        });

        it('should return null defaultValue when requestData value is missing', () => {
            const requestData = {};
            const field = { field: 'includedInPax', defaultValue: null };
            expect((service as any).getControlInitialState(requestData, field)).toBeNull();
        });

        it('should keep an existing false value instead of replacing it with defaultValue', () => {
            const requestData = { includedInPax: false };
            const field = { field: 'includedInPax', defaultValue: true };
            expect((service as any).getControlInitialState(requestData, field)).toBe(false);
        });

        it('should keep an existing null value instead of replacing it with defaultValue', () => {
            const requestData = { includedInPax: null };
            const field = { field: 'includedInPax', defaultValue: true };
            expect((service as any).getControlInitialState(requestData, field)).toBeNull();
        });
    });

    describe('getFieldError', () => {
        it('should return null for multiple-lines with undefined index', () => {
            const field = { inputType: 'multiple-lines' };
            expect(service.getFieldError(field, [], false, {} as UntypedFormGroup)).toBeNull();
        });
        it('should return backend error if present', () => {
            const field = { field: 'f' };
            const errors = [{ fieldName: 'f', errorMessage: 'err' }];
            const spy = jest.spyOn(service, 'getCellErrorMessage').mockReturnValue('err');
            expect(service.getFieldError(field, errors, false, {} as UntypedFormGroup)).toBe('err');
            spy.mockRestore();
        });
        it('should return frontend error if present', () => {
            const field = { field: 'f', formControl: { touched: true, invalid: true, errors: { required: true } } };
            const spy1 = jest.spyOn(service, 'getCellErrorMessage').mockReturnValue(null);
            const spy2 = jest.spyOn(service, 'hasFormValidationErrors').mockReturnValue(true);
            const spy3 = jest.spyOn(service, 'getFormValidationErrors').mockReturnValue('frontend');
            expect(service.getFieldError(field, [], false, {} as UntypedFormGroup)).toBe('frontend');
            spy1.mockRestore(); spy2.mockRestore(); spy3.mockRestore();
        });
        it('should return null if no errors', () => {
            const field = { field: 'f', formControl: { touched: false, invalid: false } };
            const spy1 = jest.spyOn(service, 'getCellErrorMessage').mockReturnValue(null);
            const spy2 = jest.spyOn(service, 'hasFormValidationErrors').mockReturnValue(false);
            expect(service.getFieldError(field, [], false, {} as UntypedFormGroup)).toBeNull();
            spy1.mockRestore(); spy2.mockRestore();
        });
    });

    describe('hasErrorOnCell', () => {
        it('should return true if error exists for field', () => {
            const field = { field: 'foo' };
            const errors = [{ fieldName: 'foo', errorMessage: 'err' }];
            expect(service.hasErrorOnCell(field, errors, {} as UntypedFormGroup)).toBe(true);
        });
        it('should return false if no error for field', () => {
            const field = { field: 'foo' };
            const errors = [{ fieldName: 'bar', errorMessage: 'err' }];
            expect(service.hasErrorOnCell(field, errors, {} as UntypedFormGroup)).toBe(false);
        });
    });

    describe('compareObjects', () => {
        it('should compare strings', () => {
            expect(service.compareObjects('a', 'a')).toBe(true);
            expect(service.compareObjects('a', 'b')).toBe(false);
        });
        it('should compare by id', () => {
            expect(service.compareObjects({ id: 1 }, { id: 1 })).toBe(true);
            expect(service.compareObjects({ id: 1 }, { id: 2 })).toBe(false);
        });
        it('should compare by code', () => {
            expect(service.compareObjects({ code: 'x' }, { code: 'x' })).toBe(true);
            expect(service.compareObjects({ code: 'x' }, { code: 'y' })).toBe(false);
        });
        it('should compare object id to number', () => {
            expect(service.compareObjects({ id: 1 }, 1)).toBe(true);
            expect(service.compareObjects({ id: 2 }, 1)).toBe(false);
        });
        it('should compare number to object id', () => {
            expect(service.compareObjects(1, { id: 1 })).toBe(true);
            expect(service.compareObjects(2, { id: 1 })).toBe(false);
        });
        it('should fallback to !!o1 && !!o2', () => {
            expect(service.compareObjects({}, {})).toBe(true);
            expect(service.compareObjects(null, {})).toBe(false);
        });
    });
});














