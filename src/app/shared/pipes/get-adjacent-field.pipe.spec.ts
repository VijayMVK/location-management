import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { GetAdjacentFieldPipe } from './get-adjacent-field.pipe';

describe('GetAdjacentFieldPipe', () => {
  let pipe: GetAdjacentFieldPipe;

  beforeEach(() => {
    pipe = new GetAdjacentFieldPipe();
  });

  it('should return the matching field if found', () => {
    const fields: LocationAddEditFormField[] = [
      { field: 'field1', label: 'Label 1' },
      { field: 'field2', label: 'Label 2' }
    ];

    const result = pipe.transform(fields, 'field2');
    expect(result).toEqual(fields[1]);
  });

  it('should return undefined if field not found', () => {
    const fields: LocationAddEditFormField[] = [
      { field: 'field1', label: 'Label 1' }
    ];

    const result = pipe.transform(fields, 'nonExistentField');
    expect(result).toBeUndefined();
  });

  it('should return undefined if fields is undefined', () => {
    const result = pipe.transform(undefined, 'field1');
    expect(result).toBeUndefined();
  });

  it('should return undefined if fields is null', () => {
    const result = pipe.transform(null, 'field1');
    expect(result).toBeUndefined();
  });

  it('should return undefined if field string is null', () => {
    const fields: LocationAddEditFormField[] = [
      { field: 'field1', label: 'Label 1' }
    ];

    const result = pipe.transform(fields, null);
    expect(result).toBeUndefined();
  });

  it('should return undefined if field string is undefined', () => {
    const fields: LocationAddEditFormField[] = [
      { field: 'field1', label: 'Label 1' }
    ];

    const result = pipe.transform(fields, undefined);
    expect(result).toBeUndefined();
  });
});
