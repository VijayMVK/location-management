import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpHeaders, HttpResponse, provideHttpClient } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { BehaviorSubject, Subject } from 'rxjs';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { LazyLoadEvent } from 'primeng/api';
import { Table } from 'primeng/table';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { faFilter } from '@fortawesome/free-solid-svg-icons';

import { LocationBrandOverviewTableComponent } from './location-brand-overview-table.component';
import { LocationBrandService } from '../../services/location-brand.service';
import { LocationBrandDataService } from '../../services/location-brand-data.service';
import { ConfigTableFilterService } from 'app/core/features/configuration/shared/services/config-table-filter.service';
import { HelperService } from 'app/core/services/helper.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { ILocationBrandAssociation } from 'app/core/features/configuration/location-brands/models/location-brand-association.model';
import { LocationBrandAddEditDialogComponent } from '../location-brand-add-edit-dialog/location-brand-add-edit-dialog.component';
import { SelectionService } from 'app/shared/services/selection.service';
import { ConfigurationPermissionsService } from 'app/core/features/configuration/shared/services/configuration-permissions.service';

describe('LocationBrandOverviewTableComponent', () => {
    let component: LocationBrandOverviewTableComponent;
    let fixture: ComponentFixture<LocationBrandOverviewTableComponent>;

    let locationBrandService: jest.Mocked<LocationBrandService>;
    let locationBrandDataService: jest.Mocked<LocationBrandDataService>;
    let helperService: jest.Mocked<HelperService>;
    let matDialog: jest.Mocked<MatDialog>;
    let search$ = new BehaviorSubject<string | null>(null);
    let tableRowsRefresh$ = new Subject<string | void>();

    beforeEach(async () => {
        search$ = new BehaviorSubject<string | null>(null);
        tableRowsRefresh$ = new Subject<string | void>();

        const mockLocationBrandService = {
            getLocationBrandAssociations: jest.fn().mockReturnValue(
                of(
                    new HttpResponse({
                        body: [],
                        headers: new HttpHeaders({ 'X-Total-Count': '0' }),
                        status: 200,
                    })
                )
            ),
        };

        const mockMatDialog = {
            open: jest.fn(),
            closeAll: jest.fn(),
            getDialogById: jest.fn(),
            afterOpened: jest.fn().mockReturnValue(of(null)),
            afterAllClosed: jest.fn().mockReturnValue(of(null)),
        } as unknown as MatDialog;

        await TestBed.configureTestingModule({
            imports: [
                LocationBrandOverviewTableComponent,
            ],
            providers: [
                {
                    provide: LocationBrandService,
                    useValue: mockLocationBrandService,
                },
                {
                    provide: LocationBrandDataService,
                    useValue: {
                        getCurrentSearch: jest.fn(() => search$.asObservable()),
                        getTableRowsRefresh: jest.fn(() => tableRowsRefresh$.asObservable()),
                        setTableData: jest.fn(),
                    },
                },
                {
                    provide: HelperService,
                    useValue: {
                        sort: jest.fn(() => ['brandId,desc']),
                        detectChanges: jest.fn(),
                    },
                },
                {
                    provide: LocationManagementTrackByService,
                    useValue: {
                        trackByField: jest.fn((field: string) => {
                            return (_: number, item: unknown) => (item as Record<string, unknown>)?.[field];
                        }),
                    },
                },
                {
                    provide: MatDialog,
                    useValue: mockMatDialog,
                },
                { provide: ConfigTableFilterService, useValue: {} },
                SelectionService,
                provideHttpClient(),
                { provide: ConfigurationPermissionsService, useValue: {isHiddenForMostPermissiveRole: jest.fn().mockReturnValue(false)} }
            ],
            schemas: [NO_ERRORS_SCHEMA],
        }).compileComponents();

        TestBed.inject(FaIconLibrary).addIcons(faFilter);
        fixture = TestBed.createComponent(LocationBrandOverviewTableComponent);
        component = fixture.componentInstance;

        component.locationBrandTable = {
            first: 0,
            rows: 10,
            reset: jest.fn(),
        } as unknown as Table;

        locationBrandService = TestBed.inject(LocationBrandService) as jest.Mocked<LocationBrandService>;
        locationBrandDataService = TestBed.inject(LocationBrandDataService) as jest.Mocked<LocationBrandDataService>;
        matDialog = TestBed.inject(MatDialog) as jest.Mocked<MatDialog>;
        helperService = TestBed.inject(HelperService) as jest.Mocked<HelperService>;

        fixture.detectChanges();
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('ngOnInit should initialize filters and listeners', () => {
        const spyResize = jest.spyOn(component, 'onResize');
        component.ngOnInit();

        expect(component.filters).toBeTruthy();
        expect(spyResize).toHaveBeenCalled();
    });

    it('onResize should update innerWidth', () => {
        window.innerWidth = 1234;
        component.onResize();
        expect(component.innerWidth).toBe(1234);
    });

    it('should react to search changes and clear filters', fakeAsync(() => {
        jest.spyOn(component, 'clearFilters');
        search$.next('test');
        flush();

        expect(component.currentSearch).toBe('test');
    }));

    it('should clear filters when search emits the same value again', fakeAsync(() => {
        const clearSpy = jest.spyOn(component, 'clearFilters');

        search$.next('test');
        flush();

        clearSpy.mockClear();
        search$.next('test');
        flush();
        expect(clearSpy).toHaveBeenCalledTimes(1);
    }));

    it('should react to grid refresh', fakeAsync(() => {
        const spy = jest.spyOn(component as never, 'populateLocationBrandTable' as never);
        tableRowsRefresh$.next('refreshed');
        flush();
        expect(spy).toHaveBeenCalled();
    }));

    it('lazyLoad should set params and load data', () => {
        const event: LazyLoadEvent = {
            first: 0,
            rows: 10,
            sortField: 'brandId',
            sortOrder: 1,
        };

        locationBrandService.getLocationBrandAssociations.mockReturnValue(
            of(
                new HttpResponse({
                    body: {
                        content: [],
                        totalElements: 0,
                        totalPages: 0,
                        last: true,
                        first: true,
                        numberOfElements: 0,
                        size: 0,
                        number: 0,
                        empty: true,
                    },
                    headers: new HttpHeaders({}),
                    status: 200,
                })
            )
        );

        component.requestParams = {};

        const spy = jest.spyOn(component as never, 'populateLocationBrandTable' as never);
        component.lazyLoad(event);

        expect(component.lazyLoadEvent).toBe(event);
        expect(spy).toHaveBeenCalled();
        expect(helperService.sort).toHaveBeenCalledWith('brandId', 1, 'brandId');
    });

    it('getRequestParams should include filters and sorting', () => {
        component.filters.locationBrand = 'TYPE';
        component.filters.displayBrand = 'BRAND';
        component.filters.brandRegion = 'Germany';

        const params = component.getRequestParams({
            first: 0,
            rows: 10,
            sortField: null,
            sortOrder: null,
        } as unknown as LazyLoadEvent);

        expect(params.locationBrand).toBe('TYPE');
        expect(params.displayBrand).toBe('BRAND');
        expect(params.brandRegion).toBe('Germany');
        expect(helperService.sort).toHaveBeenCalledWith(null, -1, 'brandId');
    });

    it('getRequestParams should use brandId as default sort when lazyLoadEvent has no sortField', () => {
        component.lazyLoadEvent = {
            first: 0,
            rows: 10,
            sortField: null,
            sortOrder: null,
        } as unknown as LazyLoadEvent;

        const params = component.getRequestParams();

        expect(helperService.sort).toHaveBeenCalledWith(null, -1, 'brandId');
        expect(params.sort).toBeDefined();
    });

    it('getRequestParams should use provided sortField when available', () => {
        const params = component.getRequestParams({
            first: 0,
            rows: 10,
            sortField: 'locationBrand',
            sortOrder: 1,
        } as LazyLoadEvent);

        expect(helperService.sort).toHaveBeenCalledWith('locationBrand', 1, 'brandId');
        expect(params.sort).toBeDefined();
    });

    it('clearFilters should reset filters and table', () => {
        component.clearFilters();
        expect(component.filters).toBeTruthy();
        expect(component.locationBrandTable.reset).toHaveBeenCalled();
    });

    it('populateLocationBrandTable should populate rows and emit table data', () => {
        const mockResponse: HttpResponse<any> = new HttpResponse({
            body: { content: [{ id: 1 } as ILocationBrandAssociation], totalElements: 1 },
            headers: new HttpHeaders({}),
            status: 200,
        });
        locationBrandService.getLocationBrandAssociations = jest.fn().mockReturnValue(of(mockResponse));

        component['populateLocationBrandTable']();

        expect(component.tableRows.length).toBe(1);
        expect(component.totalRecords).toBe(1);
        expect(locationBrandDataService.setTableData).toHaveBeenCalled();
        expect(helperService.detectChanges).toHaveBeenCalled();
    });

    it('populateLocationBrandTable should handle error', () => {
        locationBrandService.getLocationBrandAssociations.mockReturnValue(
            throwError(() => new Error('error'))
        );

        component['populateLocationBrandTable']();
        expect(component.loading$.value).toBe(false);
    });

    it('rowTrackById should return id', () => {
        const item: ILocationBrandAssociation = { id: 99 };
        expect(component.rowTrackById(0, item)).toBe(99);
    });

    describe('openEditDialog', () => {
        let mockDialogRef: MatDialogRef<LocationBrandAddEditDialogComponent>;

        beforeEach(() => {
            jest.clearAllMocks();
            mockDialogRef = {
                afterClosed: jest.fn().mockReturnValue(of(null)),
                close: jest.fn(),
            } as unknown as MatDialogRef<LocationBrandAddEditDialogComponent>;
            (matDialog.open as jest.Mock).mockReturnValue(mockDialogRef);
        });

        it('should open dialog with correct configuration and data', fakeAsync(() => {
            const row: ILocationBrandAssociation = {
                id: 1,
                locationBrand: 'Avolta F&B Brand',
                displayBrand: 'Test Brand',
                brandRegion: 'Global',
            };

            const dialogSpy = jest.spyOn(component['dialog'], 'open').mockReturnValue(mockDialogRef);

            component.openEditDialog(row);
            tick();

            expect(dialogSpy).toHaveBeenCalledWith(LocationBrandAddEditDialogComponent, expect.objectContaining({
                data: { association: row },
                width: '650px',
                autoFocus: false,
                restoreFocus: false,
                injector: expect.anything(),
            }));
        }));

        it('should open dialog with association data', fakeAsync(() => {
            const row: ILocationBrandAssociation = {
                id: 2,
                locationBrand: 'External &B Multibrand',
                displayBrand: 'Another Brand',
                brandRegion: 'Germany',
            };

            const dialogSpy = jest.spyOn(component['dialog'], 'open').mockReturnValue(mockDialogRef);

            component.openEditDialog(row);
            tick();

            expect(dialogSpy).toHaveBeenCalledTimes(1);
            const callArgs = dialogSpy.mock.calls[0];
            const config = callArgs[1] as { data: { association: ILocationBrandAssociation }; width: string; autoFocus: boolean; restoreFocus: boolean };
            expect(callArgs[0]).toBe(LocationBrandAddEditDialogComponent);
            expect(config.data.association).toEqual(row);
            expect(config.width).toBe('650px');
            expect(config.autoFocus).toBe(false);
            expect(config.restoreFocus).toBe(false);
        }));
    });
});
