import {LocationManagementOverviewActionsComponent} from './location-management-overview-actions.component';
import {of} from 'rxjs';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { SelectionService } from 'app/shared/services/selection.service';
import { LocationManagementOverviewService } from '../../../../services/location-management-overview.service';
import { LocationManagementOverviewDataService } from 'app/core/features/location-management/services/location-management-overview-data.service';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { AccountService } from 'app/core/services/account.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { MatMenuModule } from '@angular/material/menu';
import { NEW_LOCATION_NO_COMPANIES_TOOLTIP, NEW_LOCATION_TOOLTIP } from 'app/shared/constants/location-management-general.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';

const dataServiceMock = {
    getTableData: jest.fn().mockReturnValue(of({ exportParams: { locIds: [1, 2] }, gridHasRows: true }))
};
const overviewServiceMock = {
    exportStandardView: jest.fn().mockReturnValue(of({ body: new Blob(['data']), headers: new Map([['filename', 'a.xlsx']]) })),
    exportDetailedView: jest.fn().mockReturnValue(of({ body: new Blob(['data']), headers: new Map([['filename', 'b.xlsx']]) }))
};
const permissionsServiceMock = {
    getMostPermissiveRoleAvailable: jest.fn()
};
const accountServiceMock = {
    identity: jest.fn()
};
const parsingServiceMock = {
    openParsingInProgressDialog: jest.fn()
};


describe('LocationManagementOverviewActionsComponent', () => {
    let fixture: ComponentFixture<LocationManagementOverviewActionsComponent>;
    let comp: LocationManagementOverviewActionsComponent;

    beforeEach(() => {
        accountServiceMock.identity.mockReset();
        TestBed.configureTestingModule({
            imports: [MatMenuModule, LocationManagementOverviewActionsComponent],
            schemas: [CUSTOM_ELEMENTS_SCHEMA],
            providers: [
                provideHttpClient(), provideHttpClientTesting(),
                SelectionService,
                {provide: LocationManagementOverviewService, useValue: overviewServiceMock},
                {provide: LocationManagementOverviewDataService, useValue: dataServiceMock},
                {provide: LocationManagementPermissionsService, useValue: permissionsServiceMock},
                {provide: AccountService, useValue: accountServiceMock},
                {provide: ParsingInProgressService, useValue: parsingServiceMock}
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(LocationManagementOverviewActionsComponent);
        comp = fixture.componentInstance;
    });

    it('should reflect guest/non-guest correctly', () => {
        permissionsServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_GUEST,
            label: 'Location Guest'
        });
        comp.ngOnInit();
        expect(comp.isGuest).toBe(true);

        permissionsServiceMock.getMostPermissiveRoleAvailable.mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_MANAGER,
            label: 'Location Manager'
        });
        comp.ngOnInit();
        expect(comp.isGuest).toBe(false);
    });

    it('should subscribe to tableData and update state', done => {
        comp.ngOnInit();
        // subscription runs immediately since getTableData returns `of(...)`
        expect(comp.exportParams).toEqual({ locIds: [1, 2] });
        expect(comp.gridHasRows).toBe(true);
        done();
    });

    it('should open parsing dialog on exportExcel', () => {
        const fakeDialogRef = { close: jest.fn() };
        parsingServiceMock.openParsingInProgressDialog.mockReturnValue(fakeDialogRef);

        comp.unitOfMeasure = 'm²';
        comp.exportParams = { foo: 'bar' };

        comp.exportExcel('exportStandardView' as any);

        expect(parsingServiceMock.openParsingInProgressDialog).toHaveBeenCalled();
        expect(overviewServiceMock.exportStandardView).toHaveBeenCalledWith(
            { foo: 'bar', uom: 'm²', ids: [] }
        );
    });

    it('getAccount sets hasCompanies and tooltip when companies exist', async () => {
        accountServiceMock.identity.mockResolvedValue({ companies: ['c1'] });
        await comp.getAccount();
        expect(comp.hasCompanies).toBe(true);
        expect(comp.newLocationTooltip).toBe(NEW_LOCATION_TOOLTIP);
    });

    it('getAccount clears hasCompanies and sets tooltip when no companies', async () => {
        accountServiceMock.identity.mockResolvedValue({ companies: [] });
        await comp.getAccount();
        expect(comp.hasCompanies).toBe(false);
        expect(comp.newLocationTooltip).toBe(NEW_LOCATION_NO_COMPANIES_TOOLTIP);
    });

    it('getAccount handles missing account', async () => {
        accountServiceMock.identity.mockResolvedValue(null);
        await comp.getAccount();
        expect(comp.hasCompanies).toBe(false);
        expect(comp.newLocationTooltip).toBe(NEW_LOCATION_NO_COMPANIES_TOOLTIP);
    });
});
