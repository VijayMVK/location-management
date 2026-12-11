import { CompanyFormService } from 'app/core/features/company-management/services/company-form.service';
import { IsCompanyFieldMandatoryPipe } from './is-company-field-mandatory.pipe';
import { CompanyAddEditFormField } from 'app/shared/models/form-field.model';
import { TestBed } from '@angular/core/testing';

describe('IsCompanyFieldMandatoryPipe', () => {
    let pipe: IsCompanyFieldMandatoryPipe;
    let mockService: jest.Mocked<CompanyFormService>;

    beforeEach(() => {
        mockService = {
            isFieldMandatory: jest.fn()
        } as any;

        TestBed.configureTestingModule({
            providers: [IsCompanyFieldMandatoryPipe, {provide: CompanyFormService, useValue: mockService}]
        }).compileComponents();

        pipe = TestBed.inject(IsCompanyFieldMandatoryPipe);
    });

    const field: CompanyAddEditFormField = {
        field: 'testField',
        label: 'Test Field'
    };

    it('should return true when field is mandatory', () => {
        mockService.isFieldMandatory.mockReturnValue(true);

        const result = pipe.transform(field);
        expect(result).toBe(true);
        expect(mockService.isFieldMandatory).toHaveBeenCalledWith(field);
    });

    it('should return false when field is not mandatory', () => {
        mockService.isFieldMandatory.mockReturnValue(false);

        const result = pipe.transform(field);
        expect(result).toBe(false);
        expect(mockService.isFieldMandatory).toHaveBeenCalledWith(field);
    });
});
