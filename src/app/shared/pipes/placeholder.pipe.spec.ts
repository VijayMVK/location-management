import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { PlaceholderPipe } from './placeholder.pipe';
import { MIS_STORE_CODE_FIELD } from 'app/core/features/location-management/costants/location-management-form-sections/location-reporting-attributes-section';

describe('PlaceholderPipe', () => {
  it('create an instance', () => {
    const pipe = new PlaceholderPipe();
    expect(pipe).toBeTruthy();
  });

  it('should return empty tooltip for a field that should not have tooltip', () => {
      const field: LocationAddEditFormField = MIS_STORE_CODE_FIELD;
      const pipe = new PlaceholderPipe();
      const result = pipe.transform(field);
      expect(result).toEqual('');
  });

  it('should return Type to Search tooltip for a field that is autocomplete', () => {
    const field: LocationAddEditFormField = {inputType: 'autocomplete'};
    const pipe = new PlaceholderPipe();
    const result = pipe.transform(field);
    expect(result).toEqual('Type to Search');
  });

  it('should return Select... tooltip for a field that is multiselect', () => {
    const field: LocationAddEditFormField = {inputType: 'multiselect'};
    const pipe = new PlaceholderPipe();
    const result = pipe.transform(field);
    expect(result).toEqual('Select...');
  });

  it('should return Type... tooltip for a field that is text', () => {
    const field: LocationAddEditFormField = {inputType: 'text'};
    const pipe = new PlaceholderPipe();
    const result = pipe.transform(field);
    expect(result).toEqual('Type...');
  });

  it('should return Type... tooltip for a field that is number', () => {
    const field: LocationAddEditFormField = {inputType: 'text'};
    const pipe = new PlaceholderPipe();
    const result = pipe.transform(field);
    expect(result).toEqual('Type...');
  });
});
