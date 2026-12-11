import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { LocationAllOptionsSelectedPipe } from './location-all-options-selected.pipe';
import { LocationManagementFormDataService } from 'app/core/features/location-management/services/location-management-form-data.service';
import * as selectionUtil from 'app/shared/utils/location-multiselect-selection.util';

describe('LocationAllOptionsSelectedPipe', () => {
    let pipe: LocationAllOptionsSelectedPipe;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                LocationAllOptionsSelectedPipe,
                { provide: LocationManagementFormDataService, useValue: {} }
            ]
        }).compileComponents();

        pipe = TestBed.inject(LocationAllOptionsSelectedPipe);
    });

    it('should delegate to areAllLocationMultiselectOptionsSelected', () => {
        const field = { field: 'categories' } as any;
        const requestData = { categories: [{ id: 1 }] };
        const form = new FormGroup({});
        const spy = jest.spyOn(selectionUtil, 'areAllLocationMultiselectOptionsSelected').mockReturnValue(true);

        const result = pipe.transform(field, requestData, form, 2, 3);

        expect(result).toBe(true);
        expect(spy).toHaveBeenCalledWith(expect.anything(), field, requestData, form, 2, 3);
    });
});
