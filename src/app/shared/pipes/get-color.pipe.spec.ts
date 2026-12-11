import { GetColorPipe } from './get-color.pipe';

describe('GetColorPipe', () => {
  let pipe: GetColorPipe;

  beforeEach(() => {
    pipe = new GetColorPipe();
  });

  it('should return empty string if field is null or undefined', () => {
    expect(pipe.transform(null, 'locationSqmCategories')).toBe('');
    expect(pipe.transform(undefined, 'otherFohSqm')).toBe('');
  });

  it('should return categoryRGBValue for locationSqmCategories section', () => {
    const field = { category: { categoryRGBValue: '#123456' } };
    expect(pipe.transform(field, 'locationSqmCategories')).toBe('#123456');
  });

  it('should return empty string if categoryRGBValue is missing for locationSqmCategories', () => {
    const field = { category: {} };
    expect(pipe.transform(field, 'locationSqmCategories')).toBe('');
  });

  it('should return rgbValue for otherFohSqm section', () => {
    const field = { rgbValue: '#abcdef' };
    expect(pipe.transform(field, 'otherFohSqm')).toBe('#abcdef');
  });

  it('should return rgbValue for bohSqm section', () => {
    const field = { rgbValue: '#fedcba' };
    expect(pipe.transform(field, 'bohSqm')).toBe('#fedcba');
  });

  it('should return empty string if rgbValue is missing for otherFohSqm or bohSqm', () => {
    const field = {};
    expect(pipe.transform(field, 'otherFohSqm')).toBe('');
    expect(pipe.transform(field, 'bohSqm')).toBe('');
  });

  it('should return empty string for unknown panelSection', () => {
    const field = { rgbValue: '#000000', category: { categoryRGBValue: '#111111' } };
    expect(pipe.transform(field, 'unknownSection')).toBe('');
  });
});