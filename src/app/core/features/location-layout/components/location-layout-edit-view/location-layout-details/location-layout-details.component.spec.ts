import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationLayoutDetailsComponent } from './location-layout-details.component';
import { FormsModule } from '@angular/forms';
import { AlertService } from 'app/core/services/alert.service';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { of, throwError } from 'rxjs';
import { IsLayoutArchivedPipe } from 'app/core/features/location-layout/pipes/is-layout-archived.pipe';
import { IsLayoutGuestAtMostPipe } from 'app/core/features/location-layout/pipes/is-layout-guest-at-most.pipe';
import { IsLayoutSaveVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-save-visible.pipe';
import { LAYOUT_PIPES_TEST_PROVIDERS } from 'app/core/features/location-layout/pipes/layout-pipes-test.providers';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';

describe('LocationLayoutDetailsComponent', () => {
    let component: LocationLayoutDetailsComponent;
    let fixture: ComponentFixture<LocationLayoutDetailsComponent>;
    let alertService: jest.Mocked<AlertService>;
    let locationLayoutEditViewService: jest.Mocked<LocationLayoutEditViewService>;
    let locationLayoutPermissionsService: jest.Mocked<LocationLayoutPermissionsService>;
    let locationLayoutEditViewDataService: jest.Mocked<LocationLayoutEditViewDataService>;
    let isLayoutSaveVisiblePipe: IsLayoutSaveVisiblePipe;
    let isLayoutArchivedPipe: IsLayoutArchivedPipe;
    let isLayoutGuestAtMostPipe: IsLayoutGuestAtMostPipe;

    beforeEach(async () => {
        const alertServiceMock = {
            success: jest.fn(),
            error: jest.fn(),
            get: jest.fn(() => [])
        };

        const locationLayoutEditViewServiceMock = {
            updateLocationLayout: jest.fn()
        };

        const locationLayoutPermissionsServiceMock = {
            getMostPermissiveRoleAvailable: jest.fn()
        };

        const locationLayoutEditViewDataServiceMock = {
            setVersionsTreeRefresh: jest.fn()
        };

        await TestBed.configureTestingModule({
            imports: [FormsModule, LocationLayoutDetailsComponent],
            providers: [
                { provide: AlertService, useValue: alertServiceMock },
                { provide: LocationLayoutEditViewService, useValue: locationLayoutEditViewServiceMock },
                { provide: LocationLayoutPermissionsService, useValue: locationLayoutPermissionsServiceMock },
                { provide: LocationLayoutEditViewDataService, useValue: locationLayoutEditViewDataServiceMock },
                ...LAYOUT_PIPES_TEST_PROVIDERS
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationLayoutDetailsComponent);
        component = fixture.componentInstance;
        alertService = TestBed.inject(AlertService) as jest.Mocked<AlertService>;
        locationLayoutEditViewService = TestBed.inject(LocationLayoutEditViewService) as jest.Mocked<LocationLayoutEditViewService>;
        locationLayoutPermissionsService = TestBed.inject(LocationLayoutPermissionsService) as jest.Mocked<LocationLayoutPermissionsService>;
        locationLayoutEditViewDataService = TestBed.inject(LocationLayoutEditViewDataService) as jest.Mocked<LocationLayoutEditViewDataService>;
        isLayoutSaveVisiblePipe = TestBed.inject(IsLayoutSaveVisiblePipe);
        isLayoutArchivedPipe = TestBed.inject(IsLayoutArchivedPipe);
        isLayoutGuestAtMostPipe = TestBed.inject(IsLayoutGuestAtMostPipe);
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should update layout successfully', () => {
        const mockLayoutDetails = { id: 1, name: 'Layout 1' } as any;
        component.layoutDetails = mockLayoutDetails;
        locationLayoutEditViewService.updateLocationLayout.mockReturnValue(of({ body: mockLayoutDetails } as any));

        component.updateLocationLayout();

        expect(locationLayoutEditViewService.updateLocationLayout).toHaveBeenCalledWith(mockLayoutDetails);
        expect(alertService.success).toHaveBeenCalledWith('The layout has been successfully updated!', null, null);
    });

    it('should handle error when updating layout', () => {
        const mockLayoutDetails = { id: 1, name: 'Layout 1' } as any;
        const mockError = { error: { message: 'Error updating layout' } };
        component.layoutDetails = mockLayoutDetails;
        locationLayoutEditViewService.updateLocationLayout.mockReturnValue(throwError(() => mockError));

        component.updateLocationLayout();

        expect(alertService.error).toHaveBeenCalledWith('Error updating layout', null, null);
    });

    it('should determine if save button is visible', () => {
        component.layoutDetails = { id: 1, name: 'Layout 1' } as any;
        component.isPageInEditMode = true;
        locationLayoutPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER
        });

        expect(isLayoutSaveVisiblePipe.transform(true, component.layoutDetails)).toBe(true);
    });

    it('should close layout details', () => {
        jest.spyOn(component.layoutDetailsClosed, 'next');
        component.closeLayoutDetails();
        expect(component.layoutDetailsClosed.next).toHaveBeenCalled();
    });

    it('should determine if layout is unarchived', () => {
        component.layoutDetails = { id: 1, name: 'Layout 1' } as any;
        expect(isLayoutArchivedPipe.transform(component.layoutDetails)).toBe(false);
    });

    it('should call onSuccess when layout is updated successfully', () => {
        const mockLayoutDetails = { id: 1, name: 'Layout 1' } as any;
        component.layoutDetails = mockLayoutDetails;
        locationLayoutEditViewService.updateLocationLayout.mockReturnValue(of({ body: mockLayoutDetails } as any));

        component.updateLocationLayout();
        expect(alertService.success).toHaveBeenCalledWith('The layout has been successfully updated!', null, null);
    });

    it('should call onError when layout update fails', () => {
        const mockLayoutDetails = { id: 1, name: 'Layout 1' } as any;
        const mockError = { error: { message: 'Error updating layout' } };
        component.layoutDetails = mockLayoutDetails;
        locationLayoutEditViewService.updateLocationLayout.mockReturnValue(throwError(() => mockError));

        component.updateLocationLayout();
        expect(alertService.error).toHaveBeenCalledWith('Error updating layout', null, null);
    });

    it('should check if user is at most a guest', () => {
        locationLayoutPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_MEDIA_GUEST
        });
        expect(isLayoutGuestAtMostPipe.transform()).toBe(true);

        locationLayoutPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER
        });
        expect(isLayoutGuestAtMostPipe.transform()).toBe(false);
    });

    it('should call setVersionsTreeRefresh on successful layout update', () => {
        const mockLayoutDetails = { id: 1, name: 'Layout 1' } as any;
        component.layoutDetails = mockLayoutDetails;
        locationLayoutEditViewService.updateLocationLayout.mockReturnValue(of({ body: mockLayoutDetails } as any));

        component.updateLocationLayout();
        expect(locationLayoutEditViewDataService.setVersionsTreeRefresh).toHaveBeenCalled();
    });
});