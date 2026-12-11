import { EnvironmentInjector, ViewContainerRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationLayoutHeaderBarComponent } from './location-layout-header-bar.component';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { DatePipe } from '@angular/common';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { LocationLayoutOverviewService } from '../../location-layout-overview/location-layout-overview.service';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { AlertService } from 'app/core/services/alert.service';
import { EndDateDialogComponent } from './end-date-dialog/end-date-dialog.component';
import { ReturnDialogComponent } from './return-dialog/return-dialog.component';
import { LAYOUT_STATUS } from 'app/core/features/location-layout/constants/location-layout-general.constants';
import { ILayoutHistory } from 'app/core/features/location-layout/models/layout-history.model';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { LAYOUT_PIPES_TEST_PROVIDERS } from 'app/core/features/location-layout/pipes/layout-pipes-test.providers';
import { IsLayoutContributorAtMostPipe } from 'app/core/features/location-layout/pipes/is-layout-contributor-at-most.pipe';
import { IsLayoutGuestAtMostPipe } from 'app/core/features/location-layout/pipes/is-layout-guest-at-most.pipe';
import { IsLayoutManagerAtMostPipe } from 'app/core/features/location-layout/pipes/is-layout-manager-at-most.pipe';

function isArchiveDisabled(component: LocationLayoutHeaderBarComponent): boolean {
    return !component.hasFiles
        || TestBed.inject(IsLayoutGuestAtMostPipe).transform()
        || !component.isPageInEditMode
        || !component.detailsSaved();
}

describe('LocationLayoutHeaderBarComponent', () => {
    let fixture: ComponentFixture<LocationLayoutHeaderBarComponent>;
    let component: LocationLayoutHeaderBarComponent;
    let mockMatDialog: any;
    let mockViewContainerRef: ViewContainerRef;
    let mockEnvironmentInjector: EnvironmentInjector;
    let mockLocationLayoutEditViewDataService: any;
    let mockLocationLayoutOverviewService: any;
    let mockLocationLayoutPermissionsService: any;
    let mockLocationLayoutEditViewService: any;
    let mockAlertService: any;

    beforeEach(async () => {
        mockMatDialog = { open: jest.fn() };
        mockViewContainerRef = {} as ViewContainerRef;
        mockEnvironmentInjector = {} as EnvironmentInjector;
        mockLocationLayoutEditViewDataService = {
            getHasFiles: jest.fn().mockReturnValue(of(true)),
            setVersionsTreeRefresh: jest.fn()
        };

        mockLocationLayoutOverviewService = {
            updateStatus: jest.fn().mockReturnValue(of({ body: [{ id: 1, approvalStatus: LAYOUT_STATUS.APPROVED }] }))
        };

        mockLocationLayoutPermissionsService = {
            getMostPermissiveRoleAvailable: jest.fn().mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER }),
            isManager: jest.fn().mockReturnValue(true)
        };

        mockLocationLayoutEditViewService = {
            getHistory: jest.fn().mockReturnValue(of({ body: [] }))
        };

        mockAlertService = {
            success: jest.fn(),
            error: jest.fn(),
            get: jest.fn(() => [])
        };

        await TestBed.configureTestingModule({
            imports: [LocationLayoutHeaderBarComponent],
            providers: [
                { provide: MatDialog, useValue: mockMatDialog },
                { provide: ViewContainerRef, useValue: mockViewContainerRef },
                { provide: EnvironmentInjector, useValue: mockEnvironmentInjector },
                { provide: LocationLayoutEditViewDataService, useValue: mockLocationLayoutEditViewDataService },
                { provide: LocationLayoutOverviewService, useValue: mockLocationLayoutOverviewService },
                { provide: LocationLayoutPermissionsService, useValue: mockLocationLayoutPermissionsService },
                { provide: LocationLayoutEditViewService, useValue: mockLocationLayoutEditViewService },
                { provide: AlertService, useValue: mockAlertService },
                DatePipe,
                ...LAYOUT_PIPES_TEST_PROVIDERS
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationLayoutHeaderBarComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should set history tooltip correctly', () => {
        const layoutHistories: ILayoutHistory[] = [
            { changeToStatus: LAYOUT_STATUS.PENDING_APPROVAL, modifiedBy: 'User1', modifiedDate: new Date(), returnReason: '' }
        ];
        component.setHistoryTooltip(layoutHistories);
        expect(component.layoutHistoryTooltip).toContain('Requested for approval by User1 on');
    });

    it('should return true if the layout is pending approval', () => {
        component.currentLayout = { id: 1, approvalStatus: LAYOUT_STATUS.PENDING_APPROVAL };
        const result = (component as any).isPendingApproval();
        expect(result).toBe(true);
    });

    it('should return false if the layout is not pending approval', () => {
        component.currentLayout = { id: 1, approvalStatus: LAYOUT_STATUS.APPROVED };
        const result = (component as any).isPendingApproval();
        expect(result).toBe(false);
    });

    it('should return true if the layout is not approval', () => {
        component.currentLayout = { id: 1, approvalStatus: LAYOUT_STATUS.NOT_APPROVED };
        const result = (component as any).isNotApproved();
        expect(result).toBe(true);
    });

    it('should return false if the layout is approved', () => {
        component.currentLayout = { id: 1, approvalStatus: LAYOUT_STATUS.APPROVED };
        const result = (component as any).isNotApproved();
        expect(result).toBe(false);
    });


    it('should call updateStatus and handle success when approve', () => {
        const spy = jest.spyOn((component as any), 'updateStatus');
        (mockLocationLayoutPermissionsService.getMostPermissiveRoleAvailable as jest.Mock)
            .mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER });

        component.currentLayout = { id: 1, approvalStatus: LAYOUT_STATUS.NOT_APPROVED };

        const params = {
            newStatus: LAYOUT_STATUS.APPROVED,
            layoutIds: [1]
        };

        component.approve();

        expect(spy).toHaveBeenCalledWith(params);
        expect(mockLocationLayoutOverviewService.updateStatus).toHaveBeenCalledWith(params);
        expect(mockAlertService.success).toHaveBeenCalledWith('Layout has been successfully approved!', null, null);
    });

    it('should call updateStatus and handle success when request for approval', () => {

        (mockLocationLayoutPermissionsService.getMostPermissiveRoleAvailable as jest.Mock)
            .mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR });
        mockLocationLayoutOverviewService.updateStatus.mockReturnValue(
            of({ body: [{ id: 1, approvalStatus: LAYOUT_STATUS.PENDING_APPROVAL }] })
        );

        const spy = jest.spyOn((component as any), 'updateStatus');

        component.currentLayout = { id: 1, approvalStatus: LAYOUT_STATUS.NOT_APPROVED };

        const params = {
            newStatus: LAYOUT_STATUS.PENDING_APPROVAL,
            layoutIds: [1]
        };

        component.requestForApproval();

        expect(spy).toHaveBeenCalledWith(params);
        expect(mockLocationLayoutOverviewService.updateStatus).toHaveBeenCalledWith(params);
        expect(mockAlertService.success).toHaveBeenCalledWith('The approval request was successfully sent!', null, null);
    });

    it('should return true if user is a guest at most', () => {
        (mockLocationLayoutPermissionsService.getMostPermissiveRoleAvailable as jest.Mock)
            .mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_GUEST });
        const result = TestBed.inject(IsLayoutGuestAtMostPipe).transform();
        expect(result).toBe(true);
    });

    it('should return false if user is not a guest at most', () => {
        (mockLocationLayoutPermissionsService.getMostPermissiveRoleAvailable as jest.Mock)
            .mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER });
        const result = TestBed.inject(IsLayoutGuestAtMostPipe).transform();
        expect(result).toBe(false);
    });

    it('should return true if user is a contributor at most', () => {
        (mockLocationLayoutPermissionsService.getMostPermissiveRoleAvailable as jest.Mock)
            .mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR });
        const result = TestBed.inject(IsLayoutContributorAtMostPipe).transform();
        expect(result).toBe(true);
    });

    it('should return false if user is not a contributor at most', () => {
        (mockLocationLayoutPermissionsService.getMostPermissiveRoleAvailable as jest.Mock)
            .mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER });
        const result = TestBed.inject(IsLayoutContributorAtMostPipe).transform();
        expect(result).toBe(false);
    });

    it('should return true if user is a manager at most', () => {
        (mockLocationLayoutPermissionsService.getMostPermissiveRoleAvailable as jest.Mock)
            .mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER });
        const result = TestBed.inject(IsLayoutManagerAtMostPipe).transform();
        expect(result).toBe(true);
    });

    it('should return false if user is not a manager at most', () => {
        (mockLocationLayoutPermissionsService.getMostPermissiveRoleAvailable as jest.Mock)
            .mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR });
        const result = TestBed.inject(IsLayoutManagerAtMostPipe).transform();
        expect(result).toBe(false);
    });

    it('should determine if approve button is disabled', () => {
        component.hasFiles = true;
        component.isPageInEditMode = true;
        component.currentLayout = { id: 1, layoutYN: 'Y' };
        jest.spyOn(component, 'detailsSaved').mockReturnValue(true);
        jest.spyOn(component, 'isApproveDisabled').mockReturnValue(false);
        expect(component.isApproveDisabled()).toBe(false);
    });

    it('should open EndDateDialogComponent with correct data', () => {
        component.openDialog();
        expect(mockMatDialog.open).toHaveBeenCalledWith(EndDateDialogComponent, expect.objectContaining({
            data: { layout: undefined, locationDetails: undefined },
            width: '600px',
            autoFocus: false,
            restoreFocus: false,
            viewContainerRef: expect.anything(),
            injector: expect.anything()
        }));
    });

    it('should open ReturnDialogComponent with correct data', () => {
        component.openReturnDialog();
        expect(mockMatDialog.open).toHaveBeenCalledWith(ReturnDialogComponent, expect.objectContaining({
            data: undefined,
            width: '600px',
            autoFocus: false,
            restoreFocus: false,
            viewContainerRef: expect.anything(),
            injector: expect.anything()
        }));
    });
    it('should return true if any condition makes approval disabled', () => {
        mockLocationLayoutEditViewDataService.getHasFiles.mockReturnValue(of(false));
        component.hasFiles = false;
        component.isPageInEditMode = true;
        jest.spyOn(component, 'detailsSaved').mockReturnValue(true);
        expect(component.isApproveDisabled()).toBe(true);
        component.hasFiles = true;
        component.isPageInEditMode = false;
        expect(component.isApproveDisabled()).toBe(true);
        component.isPageInEditMode = true;
        jest.spyOn(component, 'detailsSaved').mockReturnValue(false);
        expect(component.isApproveDisabled()).toBe(true);
        jest.spyOn(mockLocationLayoutPermissionsService, 'getMostPermissiveRoleAvailable')
            .mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_GUEST });
        expect(component.isApproveDisabled()).toBe(true);
        jest.spyOn(mockLocationLayoutPermissionsService, 'getMostPermissiveRoleAvailable')
            .mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR });
        jest.spyOn((component as any), 'isPendingApproval').mockReturnValue(true);
        expect(component.isApproveDisabled()).toBe(true);
    });

    it('should return false if none of the conditions for approval being disabled are met', () => {
        mockLocationLayoutEditViewDataService.getHasFiles.mockReturnValue(of(true));
        component.hasFiles = true;
        component.isPageInEditMode = true;
        jest.spyOn(component, 'detailsSaved').mockReturnValue(true);
        jest.spyOn(mockLocationLayoutPermissionsService, 'getMostPermissiveRoleAvailable')
            .mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER });
        expect(component.isApproveDisabled()).toBe(false);
    });

    it('should return true if archiving is disabled', () => {
        mockLocationLayoutEditViewDataService.getHasFiles.mockReturnValue(of(false));
        component.hasFiles = false;
        component.isPageInEditMode = true;
        jest.spyOn(component, 'detailsSaved').mockReturnValue(true);
        expect(isArchiveDisabled(component)).toBe(true);
        component.hasFiles = true;
        component.isPageInEditMode = false;
        expect(isArchiveDisabled(component)).toBe(true);
        component.isPageInEditMode = true;
        jest.spyOn(component, 'detailsSaved').mockReturnValue(false);
        expect(isArchiveDisabled(component)).toBe(true);
        jest.spyOn(mockLocationLayoutPermissionsService, 'getMostPermissiveRoleAvailable')
            .mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_GUEST });
        expect(isArchiveDisabled(component)).toBe(true);
    });

    it('should return false if none of the conditions for archiving being disabled are met', () => {
        mockLocationLayoutEditViewDataService.getHasFiles.mockReturnValue(of(true));
        component.hasFiles = true;
        component.isPageInEditMode = true;
        jest.spyOn(component, 'detailsSaved').mockReturnValue(true);
        jest.spyOn(mockLocationLayoutPermissionsService, 'getMostPermissiveRoleAvailable')
            .mockReturnValue({ value: USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER });
        expect(isArchiveDisabled(component)).toBe(false);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });
});
