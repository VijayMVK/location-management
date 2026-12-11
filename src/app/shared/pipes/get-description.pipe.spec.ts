import { fieldType } from 'app/shared/models/location-sqm-info.model';
import { GetDescriptionPipe } from './get-description.pipe';

describe('GetDescriptionPipe', () => {
  const pipe = new GetDescriptionPipe();

  it('should return the property group description for fbProperty section', () => {
    const field: fieldType = { property: { description: 'Test Description' } };
    expect(pipe.transform(field, 'fbProperty')).toBe('Test Description');
  });

  it('should return empty string for non-fbProperty section', () => {
    const field: fieldType = { property: { description: 'Should Not Show' } };
    expect(pipe.transform(field, 'otherSection')).toBe('');
  });
});