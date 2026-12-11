import { TestBed } from '@angular/core/testing';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { LAYOUT_PIPES_TEST_PROVIDERS } from 'app/core/features/location-layout/pipes/layout-pipes-test.providers';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { IsLayoutDetailsClearVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-details-clear-visible.pipe';

describe('IsLayoutDetailsClearVisiblePipe', () => {
    let pipe: IsLayoutDetailsClearVisiblePipe;
    let permissionsService: jest.Mocked<LocationLayoutPermissionsService>;

    beforeEach(() => {
        permissionsService = {
            getMostPermissiveRoleAvailable: jest.fn().mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER })
        } as unknown as jest.Mocked<LocationLayoutPermissionsService>;

        TestBed.configureTestingModule({
            providers: [
                { provide: LocationLayoutPermissionsService, useValue: permissionsService },
                ...LAYOUT_PIPES_TEST_PROVIDERS
            ]
        });
        pipe = TestBed.inject(IsLayoutDetailsClearVisiblePipe);
    });

    it('should return true when clear is visible', () => {
        const layout: ILayoutVersion = { versionName: 'v1' };
        expect(pipe.transform('Active', true, layout)).toBe(true);
    });

    it('should return false when field value is empty', () => {
        const layout: ILayoutVersion = { versionName: 'v1' };
        expect(pipe.transform(null, true, layout)).toBe(false);
    });
});
