import {
    formatConfiguredBrandDisplayLabel,
    formatDisplayBrandWithRegion,
    resolveConfiguredBrandName,
} from './brand-region-display.util';

describe('brand-region-display util', () => {
    it('formats Display Brand and Brand Region', () => {
        expect(formatDisplayBrandWithRegion('Pop-up', 'Germany')).toBe('Pop-up - Germany');
    });

    it('returns the available value when one part is missing', () => {
        expect(formatDisplayBrandWithRegion('Boutique', '')).toBe('Boutique');
        expect(formatDisplayBrandWithRegion('', 'Global')).toBe('Global');
    });

    it('resolves the configured brand name from displayBrand first', () => {
        expect(resolveConfiguredBrandName({
            displayBrand: 'World Duty Free',
            description: 'WDF',
            code: 'BR-00219',
        })).toBe('World Duty Free');
    });

    it('formats configured brand labels as Display Brand - Brand Region', () => {
        expect(formatConfiguredBrandDisplayLabel({
            code: 'BR-10042',
            description: 'Pop-up',
            displayBrand: 'Pop-up',
            brandRegion: 'Germany',
        })).toBe('Pop-up - Germany');
    });

    it('formats location brand payloads that expose region instead of brandRegion', () => {
        expect(formatConfiguredBrandDisplayLabel({
            code: '2005375',
            name: 'Artesanias & Electronicos',
            region: 'Global',
        })).toBe('Artesanias & Electronicos - Global');
    });

    it('keeps the existing fallback label when Brand Region is absent', () => {
        expect(formatConfiguredBrandDisplayLabel({
            code: 'AB1',
            description: 'Avolta Brand 1',
        }, 'AB1 - Avolta Brand 1')).toBe('AB1 - Avolta Brand 1');
    });

    it('does not duplicate Brand Region when the brand name is already formatted', () => {
        expect(formatConfiguredBrandDisplayLabel({
            displayBrand: 'Boutique - Global',
            brandRegion: 'Global',
        })).toBe('Boutique - Global');
    });

    it('trims Display Brand and Brand Region before formatting', () => {
        expect(formatDisplayBrandWithRegion('  Pop-up  ', '  Germany  ')).toBe('Pop-up - Germany');
        expect(formatDisplayBrandWithRegion(null, undefined)).toBe('');
        expect(formatDisplayBrandWithRegion('   ', '   ')).toBe('');
    });

    it('returns an empty brand name for missing or string values', () => {
        expect(resolveConfiguredBrandName(null)).toBe('');
        expect(resolveConfiguredBrandName(undefined)).toBe('');
        expect(resolveConfiguredBrandName('  SAP Brand  ')).toBe('SAP Brand');
        expect(resolveConfiguredBrandName({})).toBe('');
    });

    it('falls back through description, name and code when displayBrand is missing', () => {
        expect(resolveConfiguredBrandName({ description: 'Description Brand' })).toBe('Description Brand');
        expect(resolveConfiguredBrandName({ name: 'Named Brand' })).toBe('Named Brand');
        expect(resolveConfiguredBrandName({ code: 'BR-1' })).toBe('BR-1');
    });

    it('returns the fallback label when no brand is provided', () => {
        expect(formatConfiguredBrandDisplayLabel(null, 'Existing')).toBe('Existing');
        expect(formatConfiguredBrandDisplayLabel(undefined)).toBe('');
    });

    it('keeps string brands unchanged', () => {
        expect(formatConfiguredBrandDisplayLabel('FMB1')).toBe('FMB1');
    });

    it('uses the configured label chain when Brand Region is missing', () => {
        expect(formatConfiguredBrandDisplayLabel({
            description: 'Avolta Brand 1',
            label: 'Existing label',
        })).toBe('Existing label');
        expect(formatConfiguredBrandDisplayLabel({
            description: 'Avolta Brand 1',
        })).toBe('Avolta Brand 1');
        expect(formatConfiguredBrandDisplayLabel({
            brandRegion: 'Germany',
        })).toBe('');
    });
});
