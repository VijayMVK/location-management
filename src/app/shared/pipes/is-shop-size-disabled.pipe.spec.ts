import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { IsShopSizeDisabledPipe } from './is-shop-size-disabled.pipe';
import * as shopSizeUtils from 'app/shared/utils/shop-size-utils';

describe('IsShopSizeDisabledPipe', () => {
    let pipe: IsShopSizeDisabledPipe;

    beforeEach(() => {
        pipe = new IsShopSizeDisabledPipe();
    });

    it('should create an instance', () => {
        expect(pipe).toBeTruthy();
    });

    it('should return true when util returns true', () => {
        const locationSqmData = {} as ILocationSqmInfo;
        const permissionsService = {};
        const helperService = {};

        jest.spyOn(shopSizeUtils, 'isShopSizeDisabled').mockReturnValue(true);

        const result = pipe.transform(locationSqmData, permissionsService, helperService);

        expect(result).toBe(true);
        expect(shopSizeUtils.isShopSizeDisabled).toHaveBeenCalledWith(
            locationSqmData,
            permissionsService,
            helperService
        );
    });

    it('should return false when util returns false', () => {
        const locationSqmData = {} as ILocationSqmInfo;
        const permissionsService = {};
        const helperService = {};

        jest.spyOn(shopSizeUtils, 'isShopSizeDisabled').mockReturnValue(false);

        const result = pipe.transform(locationSqmData, permissionsService, helperService);

        expect(result).toBe(false);
        expect(shopSizeUtils.isShopSizeDisabled).toHaveBeenCalledWith(
            locationSqmData,
            permissionsService,
            helperService
        );
    });
});
