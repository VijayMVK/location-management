import { DisplayWsrl3FieldsPipe } from './display-wsrl3-fields.pipe';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';


describe('DisplayWsrl3FieldsPipe', () => {
  let pipe: DisplayWsrl3FieldsPipe;

  beforeEach(() => {
    pipe = new DisplayWsrl3FieldsPipe();
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  it('should return true if the field is not a WSRL3 field', () => {
    const subfield: LocationAddEditFormField = { field: 'non_wsrl3_field' };
    const result = pipe.transform(subfield, false);
    expect(result).toBe(true);
  });

  it('should return the value of wsrl3FieldsVisible if the field is a WSRL3 field', () => {
    const subfield: LocationAddEditFormField = { field: 'wsrl3_1' };
    const result = pipe.transform(subfield, true);
    expect(result).toBe(true);
  });

  it('should return the value of wsrl3FieldsVisible if the field is a WSRL3 field and wsrl3FieldsVisible is false', () => {
    const subfield: LocationAddEditFormField = { field: 'wsrl3_2' };
    const result = pipe.transform(subfield, false);
    expect(result).toBe(false);
  });

  it('should correctly identify WSRL3 fields', () => {
    const wsrl3Fields = ['wsrl3_1', 'wsrl3_2', 'wsrl3_3'];
    const subfield: LocationAddEditFormField = { field: 'wsrl3_3' };
    const result = (pipe as any).isWsrl3Field(wsrl3Fields, subfield);
    expect(result).toBe(true);
  });

  it('should correctly identify non-WSRL3 fields', () => {
    const wsrl3Fields = ['wsrl3_1', 'wsrl3_2', 'wsrl3_3'];
    const subfield: LocationAddEditFormField = { field: 'non_wsrl3_field' };
    const result = (pipe as any).isWsrl3Field(wsrl3Fields, subfield);
    expect(result).toBe(false);
  });
});

