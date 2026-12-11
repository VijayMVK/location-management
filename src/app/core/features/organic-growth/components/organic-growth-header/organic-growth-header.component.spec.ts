import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrganicGrowthHeaderComponent } from './organic-growth-header.component';
import { HttpErrorResponse, HttpEventType, HttpResponse, provideHttpClient } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { OrganicGrowthOverviewService } from '../../services/organic-growth-overview.service';
import { MessageService } from 'primeng/api';
import { CLOSE_ACTION, ORGANIC_GROWTH_PERIOD_STATUS, REOPEN_ACTION } from 'app/core/features/organic-growth/constants/organic-growth-general.constants';
import { CLOSED_STATUS_TOOLTIP } from 'app/shared/constants/organic-growth-messages.constants';
import { OrganicGrowthOverviewDataService } from '../../services/organic-growth-overview-data.service';
import { MatDialog } from '@angular/material/dialog';
import { OrganicGrowthUtilsService } from '../../services/organic-growth-utils.service';
import { BulkCloseWarningDialogComponent } from '../bulk-close-warning-dialog/bulk-close-warning-dialog.component';
import { ToastModule } from 'primeng/toast';
import { MatButton } from '@angular/material/button';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { OrganicGrowthPermissionsService } from 'app/core/features/organic-growth/services/organic-growth-permissions.service';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { IOrganicGrowthWarningsParameter } from 'app/core/features/organic-growth/models/organic-growth.model';
import { AlertService } from 'app/core/services/alert.service';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActionVisibilityPipe } from 'app/core/features/organic-growth/pipes/organic-growth-visibility.pipe';
import { SelectionService } from 'app/shared/services/selection.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';

describe('OrganicGrowthHeaderComponent', () => {
    let component: OrganicGrowthHeaderComponent;
    let fixture: ComponentFixture<OrganicGrowthHeaderComponent>;
    let organicGrowthOverviewService: OrganicGrowthOverviewService;
    let organicGrowthOverviewDataService: OrganicGrowthOverviewDataService;
    let organicGrowthUtilsService: jest.Mocked<OrganicGrowthUtilsService>;
    let organicGrowthPermissionsService: OrganicGrowthPermissionsService;
    let locationManagementPermissionsService: LocationManagementPermissionsService;
    let alertService: AlertService;
    let dialog: jest.Mocked<MatDialog>;
    let mockDialogRef: { afterClosed: jest.Mock };
    const cutOffDate = '2024-08-15';
    const cutOffDateFormatted = 'Thursday, August 15, 2024';
    const PERIOD = { id: 1, period: null, cutOffDate: cutOffDate };

    beforeEach(async () => {
        organicGrowthUtilsService = {
            isAfterHardCutOffDate: jest.fn(),
            isAfterCutOffDate: jest.fn(),
        } as unknown as jest.Mocked<OrganicGrowthUtilsService>;

        mockDialogRef = { afterClosed: jest.fn() };

        dialog = {
            open: jest.fn(() => mockDialogRef as any),
        } as unknown as jest.Mocked<MatDialog>;

        await TestBed.configureTestingModule({
            imports: [OrganicGrowthHeaderComponent, ActionVisibilityPipe, ToastModule, MatButton],
            providers: [
                OrganicGrowthOverviewService,
                OrganicGrowthOverviewDataService,
                MessageService,
                OrganicGrowthPermissionsService,
                LocationManagementPermissionsService,
                SelectionService,
                { provide: OrganicGrowthUtilsService, useValue: organicGrowthUtilsService },
                { provide: MatDialog, useValue: dialog },
                provideHttpClient(), provideHttpClientTesting()
            ],
            schemas: [NO_ERRORS_SCHEMA],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(OrganicGrowthHeaderComponent);
        component = fixture.componentInstance;
        organicGrowthOverviewService = TestBed.inject(OrganicGrowthOverviewService);
        organicGrowthOverviewDataService = TestBed.inject(OrganicGrowthOverviewDataService);
        organicGrowthPermissionsService = TestBed.inject(OrganicGrowthPermissionsService);
        locationManagementPermissionsService = TestBed.inject(LocationManagementPermissionsService);
        alertService = TestBed.inject(AlertService);

        component.ngOnInit();

        jest.spyOn(organicGrowthPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.ORGANIC_GROWTH_CONTRIBUTOR
        } as any);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_GUEST
        } as any);

    });

    afterEach(() => {
        fixture.destroy();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should listen to period changes', () => {
        const listenToPeriodChangesSpy: jest.SpyInstance = jest.spyOn(component, 'listenToPeriodChanges');
        component.ngOnInit();
        expect(listenToPeriodChangesSpy).toHaveBeenCalled();
    });

    it('should get status for entries on period change', () => {
        jest.spyOn(organicGrowthOverviewDataService, 'getCurrentPeriod').mockReturnValue(of(PERIOD));
        const getStatusForEntriesSpy: jest.SpyInstance = jest.spyOn(component, 'getStatusForEntries');
        component.listenToPeriodChanges();

        expect(component.currentPeriod).toEqual(PERIOD);
        expect(getStatusForEntriesSpy).toHaveBeenCalled();
    });


    it('should add messages when get warnings', () => {
        component.currentPeriod = PERIOD;
        const httpResponse: HttpResponse<string> = new HttpResponse({ body: String.raw`warning1 \n warning2` });
        jest.spyOn(organicGrowthOverviewService, 'getWarnings').mockReturnValue(of(httpResponse));
        jest.spyOn(component, 'getWarnings');

        component.getWarnings();

        const params: IOrganicGrowthWarningsParameter = {
            periodId: PERIOD.id
        }
        expect(organicGrowthOverviewService.getWarnings).toHaveBeenCalledWith(params, []);
    });

    it('should update statusByEntries and tooltip when getStatus', () => {
        component.currentPeriod = PERIOD;
        const httpResponse: HttpResponse<string> = new HttpResponse({ body: ORGANIC_GROWTH_PERIOD_STATUS.CLOSED });
        jest.spyOn(organicGrowthOverviewService, 'getStatusForEntries').mockReturnValue(of(httpResponse));

        component.getStatusForEntries();

        expect(component.statusByEntries).toEqual(ORGANIC_GROWTH_PERIOD_STATUS.CLOSED);
        expect(component.CLOSED_STATUS_TOOLTIP).toEqual(CLOSED_STATUS_TOOLTIP);
    });

    it('should call updateStatus minding the selected ids', () => {
        component.currentPeriod = PERIOD;
        const updateStatusSpy: jest.SpyInstance = jest.spyOn(organicGrowthOverviewService, 'updateStatus');

        component.updateStatus(CLOSE_ACTION);

        expect(updateStatusSpy).toHaveBeenCalledWith({ periodId: 1, status: CLOSE_ACTION.status }, []);
    });


    it('should emit refresh table when updating status', () => {
        const updateStatusSpy: jest.SpyInstance = jest.spyOn(organicGrowthOverviewService, 'updateStatus').mockReturnValue(of(PERIOD));
        const setTableRowsRefreshSpy: jest.SpyInstance = jest.spyOn(organicGrowthOverviewDataService, 'setTableRowsRefresh');

        component.currentPeriod = PERIOD;
        component.updateStatus(CLOSE_ACTION);

        expect(updateStatusSpy).toHaveBeenCalled();
        expect(setTableRowsRefreshSpy).toHaveBeenCalled();
    });

    it('should render cutOffDate for period', () => {
        component.currentPeriod = PERIOD;
        fixture.detectChanges();

        const cutOffDateLabel: HTMLLabelElement = fixture.debugElement.nativeElement.querySelector('#cutOffDateLabel');
        expect(cutOffDateLabel.textContent).toEqual(cutOffDateFormatted);
    });

    it('should call triggerWarningDialog when BulkClose is true', () => {
        const action = CLOSE_ACTION;
        mockDialogRef.afterClosed.mockReturnValue(of(true));
        jest.spyOn(component, 'triggerWarningDialog');
        jest.spyOn(component, 'updateStatus').mockImplementation();
        component.performBulkUpdate(action);
        expect(component.triggerWarningDialog).toHaveBeenCalledWith(action);
    });

    it('should call updateStatus when not after hard cutoff date', () => {
        const action = REOPEN_ACTION;
        component.currentPeriod = { id: 1, period: 11 };
        organicGrowthUtilsService.isAfterHardCutOffDate.mockReturnValue(false);
        jest.spyOn(component, 'updateStatus');
        component.updateStatusByConfirmationDialogIfNecessary(action);
        expect(component.updateStatus).toHaveBeenCalledWith(action);
    });

    it('should open confirmation when after hard cutoff date is due', () => {
        const action = REOPEN_ACTION;
        component.currentPeriod = { id: 1, period: 12 };
        organicGrowthUtilsService.isAfterHardCutOffDate.mockReturnValue(true);
        jest.spyOn(component, 'triggerConfirmationDialog').mockImplementation();
        component.updateStatusByConfirmationDialogIfNecessary(action);
        expect(component.triggerConfirmationDialog).toHaveBeenCalledWith(action);
    });

    it('should call updateStatusByConfirmationDialogIfNecessary when dialog is confirmed in triggerWarningDialog', () => {
        const action = CLOSE_ACTION;
        mockDialogRef.afterClosed.mockReturnValue(of(true));
        jest.spyOn(component, 'updateStatusByConfirmationDialogIfNecessary');
        component.triggerWarningDialog(action);
        expect(dialog.open).toHaveBeenCalledWith(
            BulkCloseWarningDialogComponent,
            expect.objectContaining({
                width: '500px',
                autoFocus: false,
                restoreFocus: false
            })
        );
        expect(component.updateStatusByConfirmationDialogIfNecessary).toHaveBeenCalledWith(action);
    });

    it('should not call updateStatusByConfirmationDialogIfNecessary when dialog is cancelled in triggerWarningDialog', () => {
        const action = CLOSE_ACTION;
        mockDialogRef.afterClosed.mockReturnValue(of(false));
        jest.spyOn(component, 'updateStatusByConfirmationDialogIfNecessary');
        component.triggerWarningDialog(action);
        expect(dialog.open).toHaveBeenCalledWith(
            BulkCloseWarningDialogComponent,
            expect.objectContaining({
                width: '500px',
                autoFocus: false,
                restoreFocus: false
            })
        );
        expect(component.updateStatusByConfirmationDialogIfNecessary).not.toHaveBeenCalled();
    });

    it('should trigger alertService error when updateStatus fails using custom error message', () => {
        const error: HttpErrorResponse = {
            name: 'HttpErrorResponse',
            message: 'Message',
            error: {
                message: 'Error Message'
            },
            ok: false,
            headers: null,
            status: 400,
            statusText: 'text',
            url: 'URL',
            type: HttpEventType.Response
        };
        const updateStatusSpy: jest.SpyInstance = jest.spyOn(organicGrowthOverviewService, 'updateStatus').mockReturnValue(throwError(() => error));
        const errorSpy: jest.SpyInstance = jest.spyOn(alertService, 'error');

        component.currentPeriod = PERIOD;
        component.updateStatus(CLOSE_ACTION);

        expect(updateStatusSpy).toHaveBeenCalled();
        expect(errorSpy).toHaveBeenCalledWith(error.error.message, null, null);
    });

    it('should trigger alertService error when updateStatus fails using default error message', () => {
        const error: HttpErrorResponse = {
            name: 'HttpErrorResponse',
            message: 'Message',
            error: null,
            ok: false,
            headers: null,
            status: 400,
            statusText: 'text',
            url: 'URL',
            type: HttpEventType.Response
        };
        const updateStatusSpy: jest.SpyInstance = jest.spyOn(organicGrowthOverviewService, 'updateStatus').mockReturnValue(throwError(() => error));
        const errorSpy: jest.SpyInstance = jest.spyOn(alertService, 'error');

        component.currentPeriod = PERIOD;
        component.updateStatus(CLOSE_ACTION);

        expect(updateStatusSpy).toHaveBeenCalled();
        expect(errorSpy).toHaveBeenCalledWith(`The status could not be updated!`, null, null);
    });

});