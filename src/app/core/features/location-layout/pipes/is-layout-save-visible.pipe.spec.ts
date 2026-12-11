import { TestBed } from '@angular/core/testing';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { LAYOUT_PIPES_TEST_PROVIDERS } from 'app/core/features/location-layout/pipes/layout-pipes-test.providers';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { IsLayoutSaveVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-save-visible.pipe';

describe('IsLayoutSaveVisiblePipe', () => {
    let pipe: IsLayoutSaveVisiblePipe;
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
        pipe = TestBed.inject(IsLayoutSaveVisiblePipe);
    });

    it('should return true when all conditions are met', () => {
        const layout: ILayoutVersion = { versionName: 'v1' };
        expect(pipe.transform(true, layout)).toBe(true);
    });

    it('should return false when layout is archived', () => {
        const layout: ILayoutVersion = { endDate: new Date('2024-01-01') };
        expect(pipe.transform(true, layout)).toBe(false);
    });
});
