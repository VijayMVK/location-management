import { OTHER_FOH_FIELDS } from 'app/shared/constants/other-foh-sqm-fields.constants';
import { HasAnyFormChangesPipe } from './has-any-form-changes.pipe';
import { BOH_FIELDS } from 'app/shared/constants/boh-fields.constants';
import { UNMAPPED_SPACE_FIELDS } from 'app/shared/constants/unmapped-space-fields.constants';
import { BUSINESS_TYPE } from 'app/shared/constants/location-management-form.constants';

describe('HasAnyFormChangesPipe', () => {
    let pipe: HasAnyFormChangesPipe;

    beforeEach(() => {
        pipe = new HasAnyFormChangesPipe();
    });

    it('should create an instance', () => {
        expect(pipe).toBeTruthy();
    });

    it('should return false if isCheckingInProgress is true', () => {
        expect(pipe.transform({}, {}, 1, true)).toBe(false);
    });

    it('should return false if initialSqmData is null', () => {
        expect(pipe.transform(null, {}, 1, false)).toBe(false);
    });

    it('should return false if locationSqmData is null', () => {
        expect(pipe.transform({}, null, 1, false)).toBe(false);
    });

    it('should return false if changeCounter is 0', () => {
        expect(pipe.transform({}, {}, 0, false)).toBe(false);
    });

    it('should return false when there are no changes', () => {
        const initial = {
            locationSqmCategories: [{ area: 10 }],
            otherFohSqm: { [OTHER_FOH_FIELDS[0].field]: 5 },
            bohSqm: { [BOH_FIELDS[0].field]: 7 },
            [UNMAPPED_SPACE_FIELDS[0].field]: 12,
            location: { businessType: BUSINESS_TYPE.RETAIL }
        };
        const actual = structuredClone(initial);
        expect(pipe.transform(initial, actual, 1, false)).toBe(false);
    });

    it('should detect change in categories', () => {
        const initial = { locationSqmCategories: [{ area: 10, displayedArea: 10 }] };
        const actual = {
            locationSqmCategories: [{ area: 20, displayedArea: 20 }],
            location: { businessType: BUSINESS_TYPE.RETAIL },
        };
        expect(pipe.transform(initial, actual, 1, false)).toBe(true);
    });

    it('should detect SQF-only category edit via displayedArea / editedIn', () => {
        const initial = {
            locationSqmCategories: [{ area: 0, areaSqf: null, displayedArea: 0 }],
            location: { businessType: BUSINESS_TYPE.RETAIL },
        };
        const actual = {
            locationSqmCategories: [
                { area: 0, areaSqf: 100, displayedArea: 100, editedIn: 'SQF' as const },
            ],
            location: { businessType: BUSINESS_TYPE.RETAIL },
        };
        expect(pipe.transform(initial as any, actual as any, 1, false)).toBe(true);
    });

    it('should detect change in other FOH sqm', () => {
        const field = OTHER_FOH_FIELDS[0].field;
        const displayedField = OTHER_FOH_FIELDS[0].displayedField;
        const initial = { otherFohSqm: { [field]: 1, [displayedField]: 1 } };
        const actual = {
            otherFohSqm: { [field]: 2, [displayedField]: 2 },
            location: { businessType: BUSINESS_TYPE.RETAIL },
        };
        expect(pipe.transform(initial, actual, 1, false)).toBe(true);
    });

    it('should detect change in back of house sqm', () => {
        const field = BOH_FIELDS[0].field;
        const displayedField = BOH_FIELDS[0].displayedField;
        const initial = { bohSqm: { [field]: 3, [displayedField]: 3 } };
        const actual = {
            bohSqm: { [field]: 4, [displayedField]: 4 },
            location: { businessType: BUSINESS_TYPE.RETAIL },
        };
        expect(pipe.transform(initial, actual, 1, false)).toBe(true);
    });

    it('should detect change in unmapped space sqm', () => {
        const field = UNMAPPED_SPACE_FIELDS[0].field;
        const displayedField = UNMAPPED_SPACE_FIELDS[0].displayedField;
        const reasonField = UNMAPPED_SPACE_FIELDS[0].reasonField;
        const initial = { [field]: 100, [displayedField]: 100 };
        const actual = {
            [field]: 200,
            [displayedField]: 200,
            [reasonField]: 'Reason',
            location: { businessType: BUSINESS_TYPE.RETAIL },
        };
        expect(pipe.transform(initial, actual, 1, false)).toBe(true);
    });

    it('should return false if unmapped space changed but reasons are missing', () => {
        const initialSqmData: any = { sizeValues: [{ propertyValue: 1, displayedValue: 1 }] };
        const locationSqmData: any = { sizeValues: [{ propertyValue: 1, displayedValue: 1 }] };
        for (const f of UNMAPPED_SPACE_FIELDS) {
            initialSqmData[f.field] = 10;
            initialSqmData[f.displayedField] = 10;
            locationSqmData[f.field] = 15;
            locationSqmData[f.displayedField] = 15;
            locationSqmData[f.reasonField] = null;
        }

        expect(pipe['checkFBChanges'](initialSqmData, locationSqmData)).toBe(false);
    });

    it('should return true if sizeValues changed and unmapped space reasons are present', () => {
        const initialSqmData: any = { sizeValues: [{ propertyValue: 1, displayedValue: 1 }] };
        const locationSqmData: any = { sizeValues: [{ propertyValue: 2, displayedValue: 2 }] };
        for (const f of UNMAPPED_SPACE_FIELDS) {
            initialSqmData[f.field] = 10;
            initialSqmData[f.displayedField] = 10;
            locationSqmData[f.field] = 10;
            locationSqmData[f.displayedField] = 10;
            locationSqmData[f.reasonField] = 'Reason';
        }

        expect(pipe['checkFBChanges'](initialSqmData, locationSqmData)).toBe(true);
    });

    it('should detect FB SQF-only sizeValue edit via displayedValue', () => {
        const initialSqmData: any = {
            sizeValues: [{ propertyValue: 0, propertyValueSqf: null, displayedValue: 0 }],
        };
        const locationSqmData: any = {
            sizeValues: [
                { propertyValue: 0, propertyValueSqf: 100, displayedValue: 100, editedIn: 'SQF' },
            ],
        };
        for (const f of UNMAPPED_SPACE_FIELDS) {
            initialSqmData[f.field] = 10;
            initialSqmData[f.displayedField] = 10;
            locationSqmData[f.field] = 10;
            locationSqmData[f.displayedField] = 10;
            locationSqmData[f.reasonField] = 'Reason';
        }

        expect(pipe['checkFBChanges'](initialSqmData, locationSqmData)).toBe(true);
    });
});
