import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { HasLayoutAccessPipe } from './has-layout-access.pipe';
import { LOCATION_LAYOUT_ROLES } from 'app/shared/constants/user-types.constants';

describe('HasLayoutAccessPipe', () => {
    let pipe: HasLayoutAccessPipe;

    beforeEach(() => {
        pipe = new HasLayoutAccessPipe();
    });

    it('should create an instance', () => {
        expect(pipe).toBeTruthy();
    });

    it('should return false if locationSqmData is null', () => {
        expect(pipe.transform(null as any, { hasAnyAuthority: jest.fn() })).toBe(false);
    });

    it('should return false if locationSqmData.location is missing', () => {
        const data = {} as ILocationSqmInfo;
        expect(pipe.transform(data, { hasAnyAuthority: jest.fn() })).toBe(false);
    });

    it('should return false if locationSqmData.location.id is missing', () => {
        const data = { location: {} } as ILocationSqmInfo;
        expect(pipe.transform(data, { hasAnyAuthority: jest.fn() })).toBe(false);
    });

    it('should return false if accountService is missing', () => {
        const data = { location: { id: 123 } } as ILocationSqmInfo;
        expect(pipe.transform(data, null as any)).toBe(false);
    });

    it('should return true if accountService.hasAnyAuthority returns true', () => {
        const data = { location: { id: 123 } } as ILocationSqmInfo;
        const accountService = { hasAnyAuthority: jest.fn().mockReturnValue(true) };

        const result = pipe.transform(data, accountService);

        expect(result).toBe(true);
        expect(accountService.hasAnyAuthority).toHaveBeenCalledWith(LOCATION_LAYOUT_ROLES);
    });

    it('should return false if accountService.hasAnyAuthority returns false', () => {
        const data = { location: { id: 123 } } as ILocationSqmInfo;
        const accountService = { hasAnyAuthority: jest.fn().mockReturnValue(false) };

        const result = pipe.transform(data, accountService);

        expect(result).toBe(false);
        expect(accountService.hasAnyAuthority).toHaveBeenCalledWith(LOCATION_LAYOUT_ROLES);
    });
});
