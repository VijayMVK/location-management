import { TestBed } from '@angular/core/testing';
import { LAYOUT_STATUS } from 'app/core/features/location-layout/constants/location-layout-general.constants';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { LAYOUT_PIPES_TEST_PROVIDERS } from 'app/core/features/location-layout/pipes/layout-pipes-test.providers';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { IsLayoutRequestForApprovalVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-request-for-approval-visible.pipe';

describe('IsLayoutRequestForApprovalVisiblePipe', () => {
    let pipe: IsLayoutRequestForApprovalVisiblePipe;
    let permissionsService: jest.Mocked<LocationLayoutPermissionsService>;

    const layout: ILayoutVersion = {
        cad: 'CAD',
        versionLayoutStatus: 'Active',
        approvalStatus: LAYOUT_STATUS.NOT_APPROVED
    };

    beforeEach(() => {
        permissionsService = {
            getMostPermissiveRoleAvailable: jest.fn().mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR })
        } as unknown as jest.Mocked<LocationLayoutPermissionsService>;

        TestBed.configureTestingModule({
            providers: [
                { provide: LocationLayoutPermissionsService, useValue: permissionsService },
                ...LAYOUT_PIPES_TEST_PROVIDERS
            ]
        });
        pipe = TestBed.inject(IsLayoutRequestForApprovalVisiblePipe);
    });

    it('should return true when contributor can request approval', () => {
        expect(pipe.transform(true, true, layout)).toBe(true);
    });

    it('should return false when there are no files', () => {
        expect(pipe.transform(false, true, layout)).toBe(false);
    });
});
