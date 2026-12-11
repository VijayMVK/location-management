import { isShopSizeDisabled } from './shop-size-utils';
import { LOCATION_STATUS } from 'app/shared/constants/location-management-form.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';

describe('isShopSizeDisabled', () => {
    let mockPermissionsService: any;
    let mockHelperService: any;

    beforeEach(() => {
        mockPermissionsService = {
            getMostPermissiveRoleAvailable: jest.fn(),
        };
        mockHelperService = {
            getCode: jest.fn(),
        };
    });

    it('should return false if locationSqmData is null', () => {
        expect(isShopSizeDisabled(null as any, mockPermissionsService, mockHelperService)).toBe(false);
    });

    it('should return false if location is missing', () => {
        const data = {} as ILocationSqmInfo;
        expect(isShopSizeDisabled(data, mockPermissionsService, mockHelperService)).toBe(false);
    });

    it('should return false if location status is not CLOSED', () => {
        const data = { location: { locationStatus: 'OPEN' } } as ILocationSqmInfo;
        mockHelperService.getCode.mockReturnValue('OPEN');
        mockPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: 'ANY_ROLE' });

        const result = isShopSizeDisabled(data, mockPermissionsService, mockHelperService);

        expect(result).toBe(false);
        expect(mockHelperService.getCode).toHaveBeenCalledWith(data.location.locationStatus);
        expect(mockPermissionsService.getMostPermissiveRoleAvailable).toHaveBeenCalled();
    });

    it('should return true if location status is CLOSED and user is not supervisor', () => {
        const data = { location: { locationStatus: 'CLOSED' } } as ILocationSqmInfo;
        mockHelperService.getCode.mockReturnValue(LOCATION_STATUS.CLOSED);
        mockPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: 'OTHER_ROLE' });

        const result = isShopSizeDisabled(data, mockPermissionsService, mockHelperService);

        expect(result).toBe(true);
    });

    it('should return false if location status is CLOSED but user is supervisor', () => {
        const data = { location: { locationStatus: 'CLOSED' } } as ILocationSqmInfo;
        mockHelperService.getCode.mockReturnValue(LOCATION_STATUS.CLOSED);
        mockPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_SUPERVISOR });

        const result = isShopSizeDisabled(data, mockPermissionsService, mockHelperService);

        expect(result).toBe(false);
    });

    it('should handle gracefully if services are null/undefined', () => {
        const data = { location: { locationStatus: 'CLOSED' } } as ILocationSqmInfo;
        const result = isShopSizeDisabled(data, null as any, null as any);
        expect(result).toBe(false);
    });
});
