import { ICategory } from 'app/shared/models/category.model';
import { GetFieldValueViewPipe } from './get-field-value-view.pipe';

describe('GetFieldValueViewPipe', () => {
  it('create an instance', () => {
    const pipe = new GetFieldValueViewPipe();
    expect(pipe).toBeTruthy();
  });
  it('should return selection value when selection is provided', () => {
    const pipe = new GetFieldValueViewPipe();
    const field = { labelToDisplay: 'label' } as any;
    const locationDetails = {} as any;
    const selection: ICategory = { code: 'TestCode', description: 'Test Selection', label: 'TestCode - TestDescription' };
    expect(pipe.transform(field, locationDetails, selection)).toBe('TestCode - TestDescription');
  });

  it('should return field value when no selection or fieldContainer is provided', () => {
    const pipe = new GetFieldValueViewPipe();
    const field = { field: 'field', labelToDisplay: 'label' } as any;
    const locationDetails = { field: { label: 'Test Value' } } as any;
    expect(pipe.transform(field, locationDetails)).toBe('Test Value');
  });

  it('should return selection value using field.labelToDisplay as key when selection is provided', () => {
    const pipe = new GetFieldValueViewPipe();
    const field = { labelToDisplay: 'description' } as any;
    const selection: ICategory = {
      code: 'TestCode',
      description: 'Test Description',
      label: 'Some Label'
    };

    const result = pipe.transform(field, {} as any, selection);

    expect(result).toBe('Test Description');
  });

  it('should return the whole selection object if field.labelToDisplay is falsy and selection is provided', () => {
    const pipe = new GetFieldValueViewPipe();

    const field = { labelToDisplay: null } as any;

    const selection: ICategory = {
      code: 'TestCode',
      description: 'Test Description',
      label: 'Some Label'
    };

    const result = pipe.transform(field, {} as any, selection);

    expect(result).toBe(selection);
  });
});
