import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { of, throwError } from 'rxjs';
import { HelperService } from 'app/core/services/helper.service';
import { REQUEST_STATUS } from 'app/shared/constants/location-management-general.constants';
import { runInInjectionContext } from '@angular/core';
import { layoutEditViewPageGuard } from './layout-edit-view-page.guard';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';

describe('layoutEditViewPageGuard', () => {
    let mockLocationManagementAddEditService: jest.Mocked<LocationManagementAddEditService>;
    let mockHelperService: jest.Mocked<HelperService>;
    let mockActivatedRouteSnapshot: ActivatedRouteSnapshot;
    let mockRouterStateSnapshot: RouterStateSnapshot;
    let injector: any;

    beforeEach(() => {
        mockLocationManagementAddEditService = {
            getLocationDetails: jest.fn()
        } as any;

        mockHelperService = {
            triggerSnackBar: jest.fn()
        } as any;

        mockActivatedRouteSnapshot = {
            params: { id: '123' }
        } as unknown as ActivatedRouteSnapshot;

        mockRouterStateSnapshot = {} as RouterStateSnapshot;

        TestBed.configureTestingModule({
            providers: [
                { provide: LocationManagementAddEditService, useValue: mockLocationManagementAddEditService },
                { provide: HelperService, useValue: mockHelperService }
            ]
        });

        injector = TestBed.inject(TestBed);
    });

    it('should allow access when location status is SUBMITTED', async () => {
        const mockResponse = { requestStatus: REQUEST_STATUS.SUBMITTED };
        mockLocationManagementAddEditService.getLocationDetails.mockReturnValue(of(mockResponse));

        const result = await runInInjectionContext(injector, () =>
            layoutEditViewPageGuard(mockActivatedRouteSnapshot, mockRouterStateSnapshot)
        );

        expect(result).toBe(true);
        expect(mockLocationManagementAddEditService.getLocationDetails).toHaveBeenCalledWith('123');
        expect(mockHelperService.triggerSnackBar).not.toHaveBeenCalled();
    });

    it('should deny access and show snackbar when location status is not SUBMITTED', async () => {
        const mockResponse = { requestStatus: 'DRAFT' };
        mockLocationManagementAddEditService.getLocationDetails.mockReturnValue(of(mockResponse));

        const result = await runInInjectionContext(injector, () =>
            layoutEditViewPageGuard(mockActivatedRouteSnapshot, mockRouterStateSnapshot)
        );

        expect(result).toBe(false);
        expect(mockLocationManagementAddEditService.getLocationDetails).toHaveBeenCalledWith('123');
        expect(mockHelperService.triggerSnackBar).toHaveBeenCalledWith(
            'This location is not available for layout actions.',
            5,
            'dismissable'
        );
    });

    it('should deny access and show error snackbar when location does not exist', async () => {
        mockLocationManagementAddEditService.getLocationDetails.mockReturnValue(throwError(() => new Error('Not found')));

        const result = await runInInjectionContext(injector, () =>
            layoutEditViewPageGuard(mockActivatedRouteSnapshot, mockRouterStateSnapshot)
        );

        expect(result).toBe(false);
        expect(mockLocationManagementAddEditService.getLocationDetails).toHaveBeenCalledWith('123');
        expect(mockHelperService.triggerSnackBar).toHaveBeenCalledWith(
            'Location does not exist.',
            5,
            'dismissable'
        );
    });

    it('should handle different location IDs correctly', async () => {
        const mockResponse = { requestStatus: REQUEST_STATUS.SUBMITTED };
        mockLocationManagementAddEditService.getLocationDetails.mockReturnValue(of(mockResponse));

        const routeWithDifferentId = {
            params: { id: '456' }
        } as unknown as ActivatedRouteSnapshot;

        await runInInjectionContext(injector, () =>
            layoutEditViewPageGuard(routeWithDifferentId, mockRouterStateSnapshot)
        );

        expect(mockLocationManagementAddEditService.getLocationDetails).toHaveBeenCalledWith('456');
    });
});
