import { createRequestOption } from './request-util';

describe('createRequestOption', () => {
    it('should coerce null and undefined values to empty string', () => {
        const params = createRequestOption({
            locationType: 'Kitchen',
            businessType: undefined,
            salesType: null,
            query: ''
        });

        expect(params.get('locationType')).toBe('Kitchen');
        expect(params.get('businessType')).toBe('');
        expect(params.get('salesType')).toBe('');
        expect(params.get('query')).toBe('');
    });
});
