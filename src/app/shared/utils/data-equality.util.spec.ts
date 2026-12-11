import { ILocationDetails } from '../models/location-details.model';
import { isDataEqual } from './data-equality.util';

const buildRequestData = (overrides: Partial<ILocationDetails> = {}): ILocationDetails => {
    const base: Partial<ILocationDetails> = {
        globalName: 'Default Name',
        localStoreName: 'Default Local Store',
        posNo: 10,
        isFranchise: false,
        contractEndDate: new Date('2026-01-01T00:00:00.000Z'),
        securityZone: { code: 'SZ', label: 'Security Zone' } as any,
        gpsInformation: {
            gpsLat: 40.7128,
            gpsLong: -74.006,
        } as any,
        localShopPosIds: ['1', '2'],
    };

    return {
        ...base,
        ...overrides,
    } as ILocationDetails;
};

describe('isDataEqual', () => {
    it('should return true for the same reference', () => {
        const sameRef = buildRequestData();
        expect(isDataEqual(sameRef, sameRef)).toBe(true);
    });

    it.each([
        {
            name: 'equal string field',
            prev: buildRequestData({ globalName: 'Store Alpha' }),
            curr: buildRequestData({ globalName: 'Store Alpha' }),
            expected: true,
        },
        {
            name: 'different string field',
            prev: buildRequestData({ globalName: 'Store Alpha' }),
            curr: buildRequestData({ globalName: 'Store Beta' }),
            expected: false,
        },
        {
            name: 'equal number field including zero',
            prev: buildRequestData({ posNo: 0 }),
            curr: buildRequestData({ posNo: 0 }),
            expected: true,
        },
        {
            name: 'different number field',
            prev: buildRequestData({ posNo: 1 }),
            curr: buildRequestData({ posNo: 2 }),
            expected: false,
        },
        {
            name: 'equal boolean field including false',
            prev: buildRequestData({ isFranchise: false }),
            curr: buildRequestData({ isFranchise: false }),
            expected: true,
        },
        {
            name: 'different boolean field',
            prev: buildRequestData({ isFranchise: false }),
            curr: buildRequestData({ isFranchise: true }),
            expected: false,
        },
        {
            name: 'equal Date values with different instances',
            prev: buildRequestData({ contractEndDate: new Date('2026-05-01T00:00:00.000Z') }),
            curr: buildRequestData({ contractEndDate: new Date('2026-05-01T00:00:00.000Z') }),
            expected: true,
        },
        {
            name: 'different Date values',
            prev: buildRequestData({ contractEndDate: new Date('2026-05-01T00:00:00.000Z') }),
            curr: buildRequestData({ contractEndDate: new Date('2026-06-01T00:00:00.000Z') }),
            expected: false,
        },
        {
            name: 'equal nested object field',
            prev: buildRequestData({ securityZone: { code: 'A', label: 'Zone A' } as any }),
            curr: buildRequestData({ securityZone: { code: 'A', label: 'Zone A' } as any }),
            expected: true,
        },
        {
            name: 'different nested object field',
            prev: buildRequestData({ securityZone: { code: 'A', label: 'Zone A' } as any }),
            curr: buildRequestData({ securityZone: { code: 'B', label: 'Zone B' } as any }),
            expected: false,
        },
        {
            name: 'equal deep nested object field',
            prev: buildRequestData({ gpsInformation: { gpsLat: 12.34, gpsLong: 56.78 } as any }),
            curr: buildRequestData({ gpsInformation: { gpsLat: 12.34, gpsLong: 56.78 } as any }),
            expected: true,
        },
        {
            name: 'different deep nested object field',
            prev: buildRequestData({ gpsInformation: { gpsLat: 12.34, gpsLong: 56.78 } as any }),
            curr: buildRequestData({ gpsInformation: { gpsLat: 12.34, gpsLong: 56.79 } as any }),
            expected: false,
        },
        {
            name: 'equal array field',
            prev: buildRequestData({ localShopPosIds: ['1', '2', '3'] }),
            curr: buildRequestData({ localShopPosIds: ['1', '2', '3'] }),
            expected: true,
        },
        {
            name: 'different array field',
            prev: buildRequestData({ localShopPosIds: ['1', '2', '3'] }),
            curr: buildRequestData({ localShopPosIds: ['1', '3', '2'] }),
            expected: false,
        },
        {
            name: 'undefined versus defined field',
            prev: buildRequestData({ address: undefined }),
            curr: buildRequestData({ address: 'Street 1' }),
            expected: false,
        },
        {
            name: 'undefined versus undefined field',
            prev: buildRequestData({ address: undefined }),
            curr: buildRequestData({ address: undefined }),
            expected: true,
        },
        {
            name: 'null versus undefined field',
            prev: buildRequestData({ address: null as any }),
            curr: buildRequestData({ address: undefined }),
            expected: false,
        },
    ])('should compare requestData correctly: $name', ({ prev, curr, expected }) => {
        expect(isDataEqual(prev, curr)).toBe(expected);
    });

    it.each([
        {
            name: 'prev is undefined',
            prev: undefined,
            curr: buildRequestData(),
            expected: false,
        },
        {
            name: 'curr is undefined',
            prev: buildRequestData(),
            curr: undefined,
            expected: false,
        },
        {
            name: 'prev is null',
            prev: null,
            curr: buildRequestData(),
            expected: false,
        },
        {
            name: 'curr is null',
            prev: buildRequestData(),
            curr: null,
            expected: false,
        },
    ])('should return false when top-level input is missing: $name', ({ prev, curr, expected }) => {
        expect(isDataEqual(prev as any, curr as any)).toBe(expected);
    });
});
