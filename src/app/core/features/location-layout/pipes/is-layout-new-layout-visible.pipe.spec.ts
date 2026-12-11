import { TestBed } from '@angular/core/testing';
import { ARCHIVE_VERSIONS_NODE_NAME } from 'app/core/features/location-layout/constants/location-layout-general.constants';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { LAYOUT_PIPES_TEST_PROVIDERS } from 'app/core/features/location-layout/pipes/layout-pipes-test.providers';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { IsLayoutNewLayoutVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-new-layout-visible.pipe';

describe('IsLayoutNewLayoutVisiblePipe', () => {
    let pipe: IsLayoutNewLayoutVisiblePipe;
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
        pipe = TestBed.inject(IsLayoutNewLayoutVisiblePipe);
    });

    it('should return true when all conditions are met', () => {
        const layout: ILayoutVersion = { versionName: 'v1' };
        expect(pipe.transform(true, layout)).toBe(true);
    });

    it('should return false on archive versions node', () => {
        const layout: ILayoutVersion = { versionName: ARCHIVE_VERSIONS_NODE_NAME };
        expect(pipe.transform(true, layout)).toBe(false);
    });
});
