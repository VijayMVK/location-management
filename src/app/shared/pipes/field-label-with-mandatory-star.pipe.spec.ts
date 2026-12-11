import { FieldLabelWithMandatoryStarPipe } from './field-label-with-mandatory-star.pipe';

describe('FieldLabelWithMandatoryStarPipe', () => {
    const pipe = new FieldLabelWithMandatoryStarPipe();

    it('should append mandatory star span to field label', () => {
        const result = pipe.transform({ label: 'Field Name' });
        expect(result).toBe('Field Name<span class="red">*</span>');
    });

    it('should handle missing label', () => {
        expect(pipe.transform({})).toBe('<span class="red">*</span>');
    });

    it('should handle null field', () => {
        expect(pipe.transform(null)).toBe('<span class="red">*</span>');
    });
});
