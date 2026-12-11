import { TestBed } from '@angular/core/testing';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { HasLayoutApprovalAccessPipe } from 'app/core/features/location-layout/pipes/has-layout-approval-access.pipe';

describe('HasLayoutApprovalAccessPipe', () => {
    let pipe: HasLayoutApprovalAccessPipe;
    let permissionsService: jest.Mocked<LocationLayoutPermissionsService>;

    beforeEach(() => {
        permissionsService = {
            getMostPermissiveRoleAvailable: jest.fn()
        } as unknown as jest.Mocked<LocationLayoutPermissionsService>;

        TestBed.configureTestingModule({
            providers: [
                HasLayoutApprovalAccessPipe,
                { provide: LocationLayoutPermissionsService, useValue: permissionsService }
            ]
        });
        pipe = TestBed.inject(HasLayoutApprovalAccessPipe);
    });

    it('should return true for manager role', () => {
        permissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER });
        expect(pipe.transform()).toBe(true);
    });

    it('should return false for guest role', () => {
        permissionsService.getMostPermissiveRoleAvailable.mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_GUEST });
        expect(pipe.transform()).toBe(false);
    });
});
