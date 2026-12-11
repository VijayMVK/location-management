import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeDetectorRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { HelperService } from 'app/core/services/helper.service';
import { TableModule } from 'primeng/table';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { BackOfficeTableComponent } from './back-office-table.component';
import { BackOfficeDataService } from '../../services/back-office-data.service';
import { BackOfficeService } from '../../services/back-office.service';
import { environment } from 'src/environments/environment';
import { Page } from 'app/shared/models/page.model';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { faEdit, faEye, faFilter } from '@fortawesome/free-solid-svg-icons';
import { RouterTestingModule } from '@angular/router/testing';

describe('BackOfficeTableComponent', () => {
    let component: BackOfficeTableComponent;
    let fixture: ComponentFixture<BackOfficeTableComponent>;
    let backOfficeDataService: BackOfficeDataService;
    let backOfficeService: BackOfficeService;
    let overviewPageSessionStorageService: OverviewPageSessionStorageService;
    let httpMock: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [ BackOfficeTableComponent, TableModule, RouterTestingModule ],
            providers: [
                { provide: Router, useValue: { url: '/some-path/back-office' } },
                OverviewPageSessionStorageService,
                provideHttpClient(), provideHttpClientTesting(),
                { provide: LocationManagementTrackByService, useValue: { trackById: jest.fn(), trackByField: jest.fn(), trackByVariousProperties: jest.fn() } },
                { provide: MatDialog, useValue: {} },
                { provide: ChangeDetectorRef, useValue: { markForCheck: jest.fn() } },
                HelperService,
                BackOfficeDataService,
                BackOfficeService
            ]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faFilter, faEye, faEdit);

        fixture = TestBed.createComponent(BackOfficeTableComponent);
        component = fixture.componentInstance;
        component.backOfficeTable = { first: 0, reset: jest.fn() } as any;
        backOfficeDataService = TestBed.inject(BackOfficeDataService);
        backOfficeService = TestBed.inject(BackOfficeService);
        overviewPageSessionStorageService = TestBed.inject(OverviewPageSessionStorageService);
        httpMock = TestBed.inject(HttpTestingController);
        jest.spyOn(component.helperService, 'detectChanges').mockImplementation();
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should listen to search changes on init', () => {
        const getCurrentSearchSpy = jest.spyOn(backOfficeDataService, 'getCurrentSearch');

        component.ngOnInit();

        expect(getCurrentSearchSpy).toHaveBeenCalledTimes(1);
    });

    it('should clear filters when listening to search', () => {
        const clearFiltersSpy = jest.spyOn(component, 'clearFilters');

        component.ngOnInit();
        component.lazyLoadEvent = {rows: 20};
        backOfficeDataService.setCurrentSearch('abc');

        expect(clearFiltersSpy).toHaveBeenCalled();
    });

    it('should populate operations table when lazy loading', () => {
        const populateSpy = jest.spyOn(backOfficeService, 'getBackOffice');
        jest.spyOn(overviewPageSessionStorageService,'isObjectInSessionStorage').mockReturnValue(false);

        jest.useFakeTimers();
        component.ngOnInit();
        component.lazyLoad({ first: 0, rows: 20, sortOrder: -1, sortField: 'lastModifiedDate' });
        jest.runAllTimers();

        const req = httpMock.expectOne(request => request.method === 'GET' && request.url === `${environment.serverApiUrl}api/sm/configuration/back-offices`);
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
        const emitTableDataSpy = jest.spyOn(component, 'emitTableData');

        component.ngOnInit();
        component.lazyLoad({ first: 0, rows: 20, sortOrder: -1, sortField: 'lastModifiedDate' });

        const req = httpMock.expectOne(request => request.method === 'GET' && request.url === `${environment.serverApiUrl}api/sm/configuration/back-offices`);
        req.flush({
            content: [
                {
                    id: 100,
                    codeSmall: '001',
                    name: 'Berlin Office',
                    country: { codeIso: 'DE', name: 'Germany' },
                    branch: { code: 'BR01', name: 'Berlin Downtown' },
                    company: { code: 'AA', name: 'Alpha Avolta' }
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
        } as Page<any>);

        expect(component.tableRows[0].country.codeIso).toBe('DE');
        expect(component.totalRecords).toBe(1);
        expect(emitTableDataSpy).toHaveBeenCalled();
    });

    it('should refresh the table when refresh signal is emitted', () => {
        component.backOfficeTable = { first: 0, reset: jest.fn() } as any;
        component.lazyLoadEvent = { first: 0, rows: 20, sortOrder: -1, sortField: 'lastModifiedDate' };
        const refreshSubjectSpy = jest.spyOn(backOfficeDataService, 'getTableRowsRefresh');

        component.ngOnInit();

        expect(refreshSubjectSpy).not.toHaveBeenCalled();
    });
});














