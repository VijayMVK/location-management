import { FormControl, FormGroup } from '@angular/forms';
import {
    areAllCategoriesSelected,
    areAllFormMultiselectOptionsSelected,
    areAllLocationMultiselectOptionsSelected,
    isLocationMultiselectOptionSelected
} from './location-multiselect-selection.util';

describe('location-multiselect-selection.util', () => {
    let formDataService: {
        categories?: { id: number }[];
        brands?: { id: number }[];
        fbMultiBrands?: { id: number }[];
    };

    const form = () =>
        new FormGroup({
            multiBrand: new FormControl([1, 2]),
            fbMultiBrand: new FormControl([1, 2])
        });

    beforeEach(() => {
        formDataService = {
            categories: [{ id: 1 }, { id: 2 }],
            brands: [{ id: 1 }, { id: 2 }],
            fbMultiBrands: [{ id: 1 }, { id: 2 }]
        };
    });

    describe('areAllCategoriesSelected', () => {
        const field = { field: 'categories', options: 'categories' } as any;

        it('should return true when all categories are selected', () => {
            expect(areAllCategoriesSelected(formDataService as any, field, { categories: [{ id: 1 }, { id: 2 }] })).toBe(
                true
            );
        });

        it('should return false when not all categories are selected', () => {
            expect(areAllCategoriesSelected(formDataService as any, field, { categories: [{ id: 1 }] })).toBe(false);
        });

        it('should return false when options or selection are missing', () => {
            formDataService.categories = null as any;
            expect(areAllCategoriesSelected(formDataService as any, field, {})).toBe(false);
        });
    });

    describe('areAllFormMultiselectOptionsSelected', () => {
        const field = { field: 'multiBrand', options: 'brands' } as any;

        it('should return true when all options are selected', () => {
            expect(
                areAllFormMultiselectOptionsSelected(
                    formDataService as any,
                    field,
                    { multiBrand: [1, 2] },
                    form(),
                    'multiBrand',
                    2
                )
            ).toBe(true);
        });

        it('should return false when selection count differs', () => {
            const partialForm = new FormGroup({ multiBrand: new FormControl([1]) });
            expect(
                areAllFormMultiselectOptionsSelected(
                    formDataService as any,
                    field,
                    { multiBrand: [1] },
                    partialForm,
                    'multiBrand',
                    2
                )
            ).toBe(false);
        });

        it('should return false when total count is zero', () => {
            expect(
                areAllFormMultiselectOptionsSelected(
                    formDataService as any,
                    field,
                    { multiBrand: [1, 2] },
                    form(),
                    'multiBrand',
                    0
                )
            ).toBe(false);
        });

        it('should return false when control is missing', () => {
            expect(
                areAllFormMultiselectOptionsSelected(
                    formDataService as any,
                    field,
                    { multiBrand: [1, 2] },
                    new FormGroup({}),
                    'multiBrand',
                    2
                )
            ).toBe(false);
        });

        it('should return false when options are missing', () => {
            formDataService.brands = null as any;
            expect(
                areAllFormMultiselectOptionsSelected(
                    formDataService as any,
                    field,
                    { multiBrand: [1] },
                    form(),
                    'multiBrand',
                    2
                )
            ).toBe(false);
        });
    });

    describe('areAllLocationMultiselectOptionsSelected', () => {
        it('should return false for unknown field', () => {
            expect(
                areAllLocationMultiselectOptionsSelected(
                    formDataService as any,
                    { field: 'unknown', options: 'x' } as any,
                    {},
                    form(),
                    0,
                    0
                )
            ).toBe(false);
        });

        it('should handle categories, multiBrand, and fbMultiBrand', () => {
            expect(
                areAllLocationMultiselectOptionsSelected(
                    formDataService as any,
                    { field: 'categories', options: 'categories' } as any,
                    { categories: [{ id: 1 }, { id: 2 }] },
                    form(),
                    0,
                    0
                )
            ).toBe(true);

            expect(
                areAllLocationMultiselectOptionsSelected(
                    formDataService as any,
                    { field: 'multiBrand', options: 'brands' } as any,
                    { multiBrand: [1, 2] },
                    form(),
                    2,
                    0
                )
            ).toBe(true);

            expect(
                areAllLocationMultiselectOptionsSelected(
                    formDataService as any,
                    { field: 'fbMultiBrand', options: 'fbMultiBrands' } as any,
                    { fbMultiBrand: [1, 2] },
                    form(),
                    0,
                    2
                )
            ).toBe(true);
        });
    });

    describe('isLocationMultiselectOptionSelected', () => {
        it('should return false when request data has no value', () => {
            expect(
                isLocationMultiselectOptionSelected(
                    formDataService as any,
                    { field: 'categories' } as any,
                    { code: 'a' },
                    {},
                    form(),
                    0,
                    0
                )
            ).toBe(false);
        });

        it('should return false for unknown field', () => {
            expect(
                isLocationMultiselectOptionSelected(
                    formDataService as any,
                    { field: 'unknown' } as any,
                    {},
                    { unknown: [1] } as any,
                    form(),
                    0,
                    0
                )
            ).toBe(false);
        });

        it('should match category by code', () => {
            const field = { field: 'categories' } as any;
            const requestData = { categories: [{ code: 'A' }] };
            expect(isLocationMultiselectOptionSelected(formDataService as any, field, { code: 'A' }, requestData, form(), 0, 0)).toBe(
                true
            );
            expect(isLocationMultiselectOptionSelected(formDataService as any, field, { code: 'Z' }, requestData, form(), 0, 0)).toBe(
                false
            );
        });

        it('should handle multiBrand selection', () => {
            const field = { field: 'multiBrand', options: 'brands' } as any;
            const partialForm = new FormGroup({ multiBrand: new FormControl([1]) });
            expect(
                isLocationMultiselectOptionSelected(formDataService as any, field, { id: 99 }, { multiBrand: [1, 2] }, form(), 2, 0)
            ).toBe(true);
            expect(
                isLocationMultiselectOptionSelected(formDataService as any, field, { id: 1 }, { multiBrand: [1] }, partialForm, 2, 0)
            ).toBe(true);
            expect(
                isLocationMultiselectOptionSelected(formDataService as any, field, { id: 99 }, { multiBrand: [1] }, partialForm, 2, 0)
            ).toBe(false);
        });

        it('should handle fbMultiBrand selection', () => {
            const field = { field: 'fbMultiBrand', options: 'fbMultiBrands' } as any;
            expect(
                isLocationMultiselectOptionSelected(
                    formDataService as any,
                    field,
                    { id: 99 },
                    { fbMultiBrand: [1, 2] },
                    form(),
                    0,
                    2
                )
            ).toBe(true);
            expect(
                isLocationMultiselectOptionSelected(
                    formDataService as any,
                    field,
                    { id: 2 },
                    { fbMultiBrand: [2] },
                    form(),
                    0,
                    2
                )
            ).toBe(true);
        });
    });
});
