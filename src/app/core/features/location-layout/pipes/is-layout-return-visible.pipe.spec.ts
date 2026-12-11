import { TestBed } from '@angular/core/testing';
import { LAYOUT_STATUS } from 'app/core/features/location-layout/constants/location-layout-general.constants';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { LAYOUT_PIPES_TEST_PROVIDERS } from 'app/core/features/location-layout/pipes/layout-pipes-test.providers';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { IsLayoutReturnVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-return-visible.pipe';

describe('IsLayoutReturnVisiblePipe', () => {
    let pipe: IsLayoutReturnVisiblePipe;
    let permissionsService: jest.Mocked<LocationLayoutPermissionsService>;

    const layout: ILayoutVersion = {
        cad: 'CAD',
        versionLayoutStatus: 'Active',
        approvalStatus: LAYOUT_STATUS.PENDING_APPROVAL
    };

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
        pipe = TestBed.inject(IsLayoutReturnVisiblePipe);
    });

    it('should return true when manager can return pending layout', () => {
        expect(pipe.transform(true, true, layout)).toBe(true);
    });

    it('should return false when layout is not pending approval', () => {
        const approvedLayout: ILayoutVersion = { ...layout, approvalStatus: LAYOUT_STATUS.APPROVED };
        expect(pipe.transform(true, true, approvedLayout)).toBe(false);
    });
});
