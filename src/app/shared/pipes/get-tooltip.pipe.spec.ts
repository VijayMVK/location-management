import { GetTooltipPipe } from './get-tooltip.pipe';
import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import * as shopSizeUtils from 'app/shared/utils/shop-size-utils';


describe('GetTooltipPipe', () => {
    let pipe: GetTooltipPipe;

    beforeEach(() => {
        pipe = new GetTooltipPipe();
    });
    

    it('should create an instance', () => {
        expect(pipe).toBeTruthy();
    });

    it('should return tooltip message if isShopSizeDisabled returns true', () => {
        const locationSqmData = {} as ILocationSqmInfo;
        const mockPermissionsService = {};
        const mockHelperService = {};

        jest.spyOn(shopSizeUtils, 'isShopSizeDisabled').mockReturnValue(true);

        const result = pipe.transform(locationSqmData, mockPermissionsService, mockHelperService);

        expect(result).toBe(
            'The value change for this field is disabled. You can contact a Supervisor for any changes needed.'
        );
        expect(shopSizeUtils.isShopSizeDisabled).toHaveBeenCalledWith(
            locationSqmData,
            mockPermissionsService,
            mockHelperService
        );
    });

    it('should return empty string if isShopSizeDisabled returns false', () => {
        const locationSqmData = {} as ILocationSqmInfo;
        const mockPermissionsService = {};
        const mockHelperService = {};

        jest.spyOn(shopSizeUtils, 'isShopSizeDisabled').mockReturnValue(false);

        const result = pipe.transform(locationSqmData, mockPermissionsService, mockHelperService);

        expect(result).toBe('');
        expect(shopSizeUtils.isShopSizeDisabled).toHaveBeenCalledWith(
            locationSqmData,
            mockPermissionsService,
            mockHelperService
        );
    });
});
