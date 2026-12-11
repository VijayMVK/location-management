import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectorRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { HelperService } from 'app/core/services/helper.service';
import { TableModule } from 'primeng/table';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { BranchTableComponent } from './branch-table.component';
import { BranchDataService } from '../../services/branch-data.service';
import { BranchService } from '../../services/branch.service';
import { provideHttpClient } from '@angular/common/http';
import { BranchLockService } from 'app/core/features/configuration/branch/services/branch-lock.service';
import { ConfigurationPermissionsService } from 'app/core/features/configuration/shared/services/configuration-permissions.service';
import { environment } from 'src/environments/environment';
import { Page } from 'app/shared/models/page.model';

describe('BranchTableComponent', () => {
    let component: BranchTableComponent;
    let fixture: ComponentFixture<BranchTableComponent>;
    let branchDataService: BranchDataService;
    let branchService: BranchService;
    let httpMock: HttpTestingController;
    let configurationPermissionsServiceMock: { isHiddenForMostPermissiveRole: jest.Mock };

    beforeEach(() => {
        configurationPermissionsServiceMock = {
            isHiddenForMostPermissiveRole: jest.fn().mockReturnValue(false)
        };

        TestBed.configureTestingModule({
            imports: [BranchTableComponent, TableModule],
            providers: [
                LocationManagementTrackByService,
                { provide: MatDialog, useValue: {} },
                ChangeDetectorRef,
                provideHttpClient(), provideHttpClientTesting(),
                HelperService,
                BranchLockService,
                BranchDataService,
                BranchService,
                { provide: ConfigurationPermissionsService, useValue: configurationPermissionsServiceMock }
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(BranchTableComponent);
        component = fixture.componentInstance;
        branchDataService = TestBed.inject(BranchDataService);
        branchService = TestBed.inject(BranchService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should create component', () => {
        expect(component).toBeTruthy();
    });

    it('should keep buttons column when user is not configuration guest', () => {
        const hasButtonsColumn = component.allCols.some(col => col.field === 'buttons');

        expect(hasButtonsColumn).toBe(true);
    });

    it('should hide buttons column when user is configuration guest', () => {
        configurationPermissionsServiceMock.isHiddenForMostPermissiveRole.mockReturnValue(true);
        const guestFixture = TestBed.createComponent(BranchTableComponent);
        const guestComponent = guestFixture.componentInstance;

        const hasButtonsColumn = guestComponent.allCols.some(col => col.field === 'buttons');

        expect(hasButtonsColumn).toBe(false);
    });

    it('should listen to search changes on init', () => {
        const getCurrentSearchSpy = jest.spyOn(branchDataService, 'getCurrentSearch');

        component.ngOnInit();

        expect(getCurrentSearchSpy).toHaveBeenCalledTimes(1);
    });

    it('should clear filters when listening to search', () => {
        const clearFiltersSpy = jest.spyOn(component, 'clearFilters');

        component.ngOnInit();
        component.lazyLoadEvent = { rows: 20 };
        branchDataService.setCurrentSearch('abc');

        expect(clearFiltersSpy).toHaveBeenCalled();
    });

    it('should populate transit location table when lazy loading', () => {
        const populateSpy = jest.spyOn(branchService, 'getBranch');
        component.branchTable = {
            first: 0,
            reset: jest.fn()
        } as any;

        component.ngOnInit();
        component.lazyLoad({ first: 0, rows: 20, sortOrder: -1, sortField: 'lastModifiedDate' });

        const req = httpMock.expectOne(request => request.method === 'GET' && request.url === `${environment.serverApiUrl}api/sm/configuration/branches`);
        req.flush({
            content: [],
            totalPages: 0,
            totalElements: 0,
            last: true,
            first: true,
            numberOfElements: 0,
            size: 20,
            number: 0,
            empty: true
        } as Page<any>);

        expect(populateSpy).toHaveBeenCalled();
    });

    it('should set records when populating', () => {
        const backendPage = {
            content: [
                {
                    id: 100,
                    code: 'B100',
                    name: 'Berlin Downtown',
                    country: {
                        code: 'DE',
                        name: 'Germany',
                    },
                }
            ],
            totalPages: 1,
            totalElements: 1,
            last: true,
            first: true,
            numberOfElements: 1,
            size: 20,
            number: 0,
            empty: false
        } as Page<any>;

        component.branchTable = {
            first: 0,
            reset: jest.fn()
        } as any;

        const emitTableDataSpy = jest.spyOn(component, 'emitTableData');
        component.ngOnInit();
        component.lazyLoad({ first: 0, rows: 20, sortOrder: -1, sortField: 'lastModifiedDate' });

        const req = httpMock.expectOne(request => request.method === 'GET' && request.url === `${environment.serverApiUrl}api/sm/configuration/branches`);
        expect(req.request.method).toBe('GET');
        req.flush(backendPage);

        expect(component.tableRows).toEqual([
            {
                id: 100,
                code: 'B100',
                name: 'Berlin Downtown',
                country: {
                    code: 'DE',
                    name: 'Germany',
                    label: 'DE - Germany'
                },
                label: 'B100 - Berlin Downtown'
            }
        ]);
        expect(component.totalRecords).toBe(1);
        expect(emitTableDataSpy).toHaveBeenCalled();
    });
});














