import { CompanyFormService } from 'app/core/features/company-management/services/company-form.service';
import { DependentFieldTooltipPipe } from './dependent-field-tooltip.pipe';
import { FormGroup, FormControl } from '@angular/forms';
import { CompanyAddEditFormField } from 'app/shared/models/form-field.model';
import { ICompanyDetails } from 'app/core/features/company-management/models/company-details.model';
import { TestBed } from '@angular/core/testing';

describe('DependentFieldTooltipPipe', () => {
    let pipe: DependentFieldTooltipPipe;
    let mockService: jest.Mocked<CompanyFormService>;

    beforeEach(() => {
        mockService = {
            isFormInFinalStatus: jest.fn(),
            isEditableInFinalStatus: jest.fn()
        } as any;

        TestBed.configureTestingModule({
            providers: [DependentFieldTooltipPipe, {provide: CompanyFormService, useValue: mockService}]
        }).compileComponents();

        pipe = TestBed.inject(DependentFieldTooltipPipe);
    });

    const field: CompanyAddEditFormField = {
        field: 'childField',
        label: 'Child Field',
        parentField: 'parentField'
    };

    const parentFieldMeta: CompanyAddEditFormField = {
        field: 'parentField',
        label: 'Parent Field'
    };

    const requestData: ICompanyDetails = {} as any;

    it('should return tooltip when form is in final status and field is not editable', () => {
        mockService.isFormInFinalStatus.mockReturnValue(true);
        mockService.isEditableInFinalStatus.mockReturnValue(false);

        const result = pipe.transform(field, requestData, new FormGroup({}), []);
        expect(result).toBe('Child Field is not editable if the company is in a final status.');
    });

    it('should return tooltip when parent field is required but empty', () => {
        mockService.isFormInFinalStatus.mockReturnValue(false);

        const form = new FormGroup({
            parentField: new FormControl('')
        });

        const result = pipe.transform(field, requestData, form, [parentFieldMeta]);
        expect(result).toBe('First you will need to choose a Parent Field.');
    });

    it('should return null when none of the conditions are met', () => {
        mockService.isFormInFinalStatus.mockReturnValue(false);

        const form = new FormGroup({
            parentField: new FormControl('value')
        });

        const result = pipe.transform(field, requestData, form, [parentFieldMeta]);
        expect(result).toBeNull();
    });

    it('should return null when field has no parent', () => {
        const fieldWithoutParent = {
            field: 'noParent',
            label: 'No Parent'
        };

        mockService.isFormInFinalStatus.mockReturnValue(false);

        const form = new FormGroup({});

        const result = pipe.transform(fieldWithoutParent, requestData, form, []);
        expect(result).toBeNull();
    });
});
