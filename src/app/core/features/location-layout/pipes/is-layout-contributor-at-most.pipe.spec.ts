import { TestBed } from '@angular/core/testing';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { LAYOUT_PIPES_TEST_PROVIDERS } from 'app/core/features/location-layout/pipes/layout-pipes-test.providers';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { IsLayoutContributorAtMostPipe } from 'app/core/features/location-layout/pipes/is-layout-contributor-at-most.pipe';

describe('IsLayoutContributorAtMostPipe', () => {
    let pipe: IsLayoutContributorAtMostPipe;
    let permissionsService: jest.Mocked<LocationLayoutPermissionsService>;

    beforeEach(() => {
        permissionsService = {
            getMostPermissiveRoleAvailable: jest.fn()
        } as unknown as jest.Mocked<LocationLayoutPermissionsService>;

        TestBed.configureTestingModule({
            providers: [
                { provide: LocationLayoutPermissionsService, useValue: permissionsService },
                ...LAYOUT_PIPES_TEST_PROVIDERS
            ]
        });
        pipe = TestBed.inject(IsLayoutContributorAtMostPipe);
    });

    it('should return true when user is contributor', () => {
        permissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR });
        expect(pipe.transform()).toBe(true);
    });

    it('should return false when user is manager', () => {
        permissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER });
        expect(pipe.transform()).toBe(false);
    });
});

