import { ILocationSqmCategory } from 'app/shared/models/location-sqm-category.model';
import { EditableInputFieldPropertyPipe } from './editable-input-field-property.pipe';
import { ILocationSizeRightPanelField } from 'app/shared/models/form-field.model';

describe('EditableInputFieldPropertyPipe', () => {
    let pipe: EditableInputFieldPropertyPipe;

    beforeEach(() => {
        pipe = new EditableInputFieldPropertyPipe();
    });

    it('should return empty string if field or property is missing', () => {
        expect(pipe.transform(null as any, 'locationSqmCategories', 'label')).toBe('');
        expect(pipe.transform({} as any, 'locationSqmCategories', '')).toBe('');
    });

    it('should return property from ILocationSqmCategory for locationSqmCategories', () => {
        const category: ILocationSqmCategory = { category: { code: 'cat1', label: 'Category 1' } } as any;
        expect(pipe.transform(category, 'locationSqmCategories', 'code')).toBe('cat1');
        expect(pipe.transform(category, 'locationSqmCategories', 'label')).toBe('Category 1');
        expect(pipe.transform(category, 'locationSqmCategories', 'nonexistent')).toBe('');
    });

    it('should return property from ILocationSizeRightPanelField for otherFohSqm, bohSqm, unmappedSpace', () => {
        const field: ILocationSizeRightPanelField = { field: 'testField', fieldLabel: 'Test Field', displayedField: 'disp' };
        expect(pipe.transform(field, 'otherFohSqm', 'field')).toBe('testField');
        expect(pipe.transform(field, 'otherFohSqm', 'fieldLabel')).toBe('Test Field');
        expect(pipe.transform(field, 'otherFohSqm', 'label')).toBe('Test Field');
        expect(pipe.transform(field, 'bohSqm', 'displayedField')).toBe('disp');
        expect(pipe.transform(field, 'unmappedSpace', 'nonexistent')).toEqual('');
    });

    it('should return empty string for unknown panelSection', () => {
        const field: ILocationSizeRightPanelField = { field: 'test' };
        expect(pipe.transform(field, 'unknownSection', 'field')).toBe('');
    });
});
