import { TestBed } from '@angular/core/testing';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { LAYOUT_PIPES_TEST_PROVIDERS } from 'app/core/features/location-layout/pipes/layout-pipes-test.providers';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { IsLayoutMarkForDeletionVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-mark-for-deletion-visible.pipe';

describe('IsLayoutMarkForDeletionVisiblePipe', () => {
    let pipe: IsLayoutMarkForDeletionVisiblePipe;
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
        pipe = TestBed.inject(IsLayoutMarkForDeletionVisiblePipe);
    });

    it('should return true when mark for deletion is visible', () => {
        permissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER });
        const layout: ILayoutVersion = {};
        expect(pipe.transform(true, layout)).toBe(true);
    });

    it('should return false when user is guest', () => {
        permissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_GUEST });
        const layout: ILayoutVersion = {};
        expect(pipe.transform(true, layout)).toBe(false);
    });
});
