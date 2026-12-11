import { LocationViewEditPageGuard } from './location-view-edit-page.guard';
import { HelperService } from 'app/core/services/helper.service';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { ActivatedRouteSnapshot } from '@angular/router';
import { throwError } from 'rxjs';
import { SOMETHING_WENT_WRONG_MESSAGE } from 'app/shared/constants/location-management-messages.constants';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';
import { TestBed } from '@angular/core/testing';

describe('LocationViewEditPageGuard - catchError block', () => {
    let guard: LocationViewEditPageGuard;
    let helperService: jest.Mocked<HelperService>;
    let addEditService: jest.Mocked<LocationManagementAddEditService>;
    let permissionsService: jest.Mocked<LocationManagementPermissionsService>;

    beforeEach(() => {
        helperService = {
            triggerSnackBar: jest.fn(),
        } as any;

        addEditService = {
            getLocationDetails: jest.fn(),
        } as any;

        permissionsService = {
            isEditDisabled: jest.fn(),
        } as any;

        TestBed.configureTestingModule({
            providers: [
                LocationViewEditPageGuard,
                { provide: HelperService, useValue: helperService },
                { provide: LocationManagementPermissionsService, useValue: permissionsService },
                { provide: LocationManagementAddEditService, useValue: addEditService }
            ]
        }).compileComponents();

        guard = TestBed.inject(LocationViewEditPageGuard);
    });

    it('should return false and show error message on service failure', (done) => {
        const errorMessage = 'API failed';
        addEditService.getLocationDetails.mockReturnValueOnce(
            throwError(() => ({
                error: { message: errorMessage }
            }))
        );

        const snapshot = {
            params: { id: 123 },
            routeConfig: { path: 'edit' }
        } as unknown as ActivatedRouteSnapshot;

        guard.canActivate(snapshot).subscribe(result => {
            expect(result).toBe(false);
            expect(helperService.triggerSnackBar).toHaveBeenCalledWith(errorMessage, 10, 'dismissable');
            done();
        });
    });

    it('should fallback to default error message if error message is missing', (done) => {
        addEditService.getLocationDetails.mockReturnValueOnce(
            throwError(() => ({}))
        );

        const snapshot = {
            params: { id: 123 },
            routeConfig: { path: 'edit' }
        } as unknown as ActivatedRouteSnapshot;

        guard.canActivate(snapshot).subscribe(result => {
            expect(result).toBe(false);
            expect(helperService.triggerSnackBar).toHaveBeenCalledWith(SOMETHING_WENT_WRONG_MESSAGE, 10, 'dismissable');
            done();
        });
    });
});
