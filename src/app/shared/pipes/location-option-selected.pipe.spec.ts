import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { LocationOptionSelectedPipe } from './location-option-selected.pipe';
import { LocationManagementFormDataService } from 'app/core/features/location-management/services/location-management-form-data.service';
import * as selectionUtil from 'app/shared/utils/location-multiselect-selection.util';

describe('LocationOptionSelectedPipe', () => {
    let pipe: LocationOptionSelectedPipe;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                LocationOptionSelectedPipe,
                { provide: LocationManagementFormDataService, useValue: {} }
            ]
        }).compileComponents();

        pipe = TestBed.inject(LocationOptionSelectedPipe);
    });

    it('should delegate to isLocationMultiselectOptionSelected', () => {
        const field = { field: 'multiBrand' } as any;
        const item = { id: 1 };
        const requestData = { multiBrand: [1] };
        const form = new FormGroup({});
        const spy = jest.spyOn(selectionUtil, 'isLocationMultiselectOptionSelected').mockReturnValue(true);

        const result = pipe.transform(field, item, requestData, form, 2, 3);

        expect(result).toBe(true);
        expect(spy).toHaveBeenCalledWith(expect.anything(), field, item, requestData, form, 2, 3);
    });
});
