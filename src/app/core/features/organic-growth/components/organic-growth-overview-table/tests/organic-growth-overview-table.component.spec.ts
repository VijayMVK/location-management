import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrganicGrowthOverviewTableComponent } from './../organic-growth-overview-table.component';
import { OrganicGrowthOverviewDataService } from '../../../services/organic-growth-overview-data.service';
import { OrganicGrowthOverviewService } from '../../../services/organic-growth-overview.service';
import { OrganicGrowthPermissionsService } from 'app/core/features/organic-growth/services/organic-growth-permissions.service';
import { CONFIRMATION_OPTIONS } from 'app/shared/constants/binary-options.constants';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { IGridColumn } from 'app/shared/models/grid-column.model';
import { IDropdowns, IOrganicGrowthGeneralInfo } from 'app/shared/models/organic-growth-general-info.model';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { LazyLoadEvent, MessageService } from 'primeng/api';
import { ORGANIC_GROWTH_ALL_COLUMNS } from 'app/shared/constants/organic-growth-overview-table.constants';
import { TableModule } from 'primeng/table';
import { LocationOverviewFilters } from 'app/shared/models/location-overview-filters.model';
import { AccountService } from 'app/core/services/account.service';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DatePipe } from '@angular/common';
import { OrganicGrowthReviewDialogComponent } from '../../organic-growth-review-dialog/organic-growth-review-dialog.component';
import { provideHttpClient } from '@angular/common/http';
import { PeriodPipe } from 'app/core/features/organic-growth/pipes/organic-growth-period.pipe';
import { YesNoPipe } from 'app/shared/pipes/yes-no.pipe';
import { SelectionService } from 'app/shared/services/selection.service';
import { UserFiltersService } from 'app/core/services/user-filters.service';
import { HelperService } from 'app/core/services/helper.service';
import { MatDialog } from '@angular/material/dialog';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faFilter, faEye, faEdit, faSearch, faSave } from '@fortawesome/free-solid-svg-icons';
import { NEVER, of } from 'rxjs';
import { provideRouter } from '@angular/router';

describe('OrganicGrowthOverviewTableComponent', () => {
    let component: OrganicGrowthOverviewTableComponent;
    let fixture: ComponentFixture<OrganicGrowthOverviewTableComponent>;
    let httpMock: HttpTestingController;
    let organicGrowthData: IOrganicGrowthGeneralInfo = { id: 1 };
    let rightPanelOpeningMode = RIGHT_PANEL_OPENING_MODS.EDIT;

    const INCLUDED_COLUMN: IGridColumn = {
        field: 'isIncluded',
        filterType: 'multiselect',
        type: 'boolean',
        filterField: 'exclusionOptions',
        filterOptions: 'exclusionOptions'
    };

    const LOCATION_STATUS_COLUMN: IGridColumn = {
        field: 'locationStatus',
        filterType: 'multiselect',
        type: 'string',
        filterField: 'status',
        filterOptions: 'locationStatusOptions'
    };

    const MOCK_COLUMNS: IGridColumn[] = [
        LOCATION_STATUS_COLUMN,
        INCLUDED_COLUMN
    ];

    const OrganicGrowthPermissionServiceMock = {
        isGuest: jest.fn(),
        isContributor: jest.fn(),
        getMostPermissiveRoleAvailable: jest.fn()
    };

    const organicGrowthOverviewDataServiceMock = {
        setTableData: jest.fn().mockReturnValue(of('')),
        setTableRowsRefresh: jest.fn().mockReturnValue(of('')),
        getCurrentSearch: jest.fn().mockReturnValue(NEVER),
        getCurrentPeriod: jest.fn().mockReturnValue(NEVER),
        getCurrentFilterType: jest.fn().mockReturnValue(NEVER),
        getTableRowsRefresh: jest.fn().mockReturnValue(NEVER),
        getTableData: jest.fn().mockReturnValue(NEVER)
    };

    const helperServiceMock = {
        detectChanges: jest.fn(),
        sort: jest.fn(),
        addLabelAndSortByCode: jest.fn().mockReturnValue([])
    };

    const matDialogMock = {
        open: jest.fn()
    };

    class MockAccountService {
        identity() {
            return Promise.resolve({ login: 'test-user' });
        }
    }

    const flushOutstandingRequests = (): void => {
        const requests = httpMock.match(() => true);
        requests.forEach(request => {
            if (request.request.method === 'GET' && request.request.url.includes('/sm/user-filters')) {
                request.flush({ filters: '{}' });
                return;
            }

            if (request.request.method === 'GET' && request.request.url.includes('/sm/og/data')) {
                request.flush({ organicGrowths: { content: [], totalElements: 0 }, dropdowns: {} });
                return;
            }

            if (request.request.method === 'POST' && request.request.url.includes('/sm/user-filters')) {
                request.flush({ filters: '{}' });
                return;
            }

            request.flush({});
        });
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TableModule, FontAwesomeModule, YesNoPipe, OrganicGrowthOverviewTableComponent, OrganicGrowthReviewDialogComponent],
            providers: [
                provideHttpClient(), provideHttpClientTesting(),
                provideRouter([]),
                { provide: MessageService, useValue: { add: jest.fn() } },
                { provide: OrganicGrowthOverviewDataService, useValue: organicGrowthOverviewDataServiceMock },
                OrganicGrowthOverviewService,
                { provide: OrganicGrowthPermissionsService, useValue: OrganicGrowthPermissionServiceMock },
                UserFiltersService,
                { provide: HelperService, useValue: helperServiceMock },
                { provide: MatDialog, useValue: matDialogMock },
                { provide: AccountService, useClass: MockAccountService },
                PeriodPipe,
                DatePipe,
                SelectionService
            ],
        }).compileComponents();
    });

    beforeEach(async () => {
        httpMock = TestBed.inject(HttpTestingController);
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faFilter, faEye, faEdit, faSearch, faSave);
        fixture = TestBed.createComponent(OrganicGrowthOverviewTableComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        await fixture.whenStable();
        flushOutstandingRequests();
    });

    afterEach(() => {
        flushOutstandingRequests();
        httpMock.verify();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should listen to events', () => {
        jest.spyOn(component, 'listenToTableRefresh');
        jest.spyOn(component, 'listenToSearchChanges');
        jest.spyOn(component, 'listenToPeriodChanges');
        jest.spyOn(component, 'listenToFilterTypeChanges');
        jest.spyOn(component, 'listenToDiscrepanciesChanges');

        component.ngOnInit();
        flushOutstandingRequests();

        expect(component.listenToTableRefresh).toHaveBeenCalled();
        expect(component.listenToSearchChanges).toHaveBeenCalled();
        expect(component.listenToPeriodChanges).toHaveBeenCalled();
        expect(component.listenToFilterTypeChanges).toHaveBeenCalled();
        expect(component.listenToDiscrepanciesChanges).toHaveBeenCalled();
    });

    it('should filter by OG status', () => {
        const getRequestParamsSpy: jest.SpyInstance = jest.spyOn(component, 'getRequestParams');
        const hasEmptyFiltersSpy: jest.SpyInstance = jest.spyOn(component, 'hasEmptyFilters').mockReturnValue(false);

        component.allCols = ORGANIC_GROWTH_ALL_COLUMNS;
        component.filters['ogStatuses'] = [{ id: 0, name: 'Open' }];
        const lazyLoadEvent: LazyLoadEvent = { first: 1, rows: ITEMS_PER_PAGE };
        const params = component.getRequestParams(lazyLoadEvent);

        expect(getRequestParamsSpy).toHaveBeenCalled();
        expect(hasEmptyFiltersSpy).toHaveBeenCalled();
        expect(params).toBeDefined();
        expect(params['ogStatuses']).toEqual([0]);
    });

    it('should call openRightPanel method', () => {
        jest.spyOn(component, 'openRightPanel');
        component.openRightPanel(organicGrowthData.id, rightPanelOpeningMode);
        expect(component.openRightPanel).toHaveBeenCalledWith(organicGrowthData.id, rightPanelOpeningMode);
    });

    it('should call openReviewDialog method', () => {
        jest.spyOn(component, 'openReviewDialog');
        component.openReviewDialog(organicGrowthData);
        expect(component.openReviewDialog).toHaveBeenCalledWith(organicGrowthData);
    });

    it('should clear filters on ShowDiscrepancies change', () => {
        const clearFiltersSpy: jest.SpyInstance = jest.spyOn(component, 'clearFilters');
        component.showDiscrepanciesControl.setValue(true);
        expect(clearFiltersSpy).toHaveBeenCalled();
    });

    it('should clear the filters and reset table on clearFilters call', () => {
        const clearColumnFiltersSpy: jest.SpyInstance = jest.spyOn(component, 'clearColumnFilters');
        const resetTableSpy: jest.SpyInstance = jest.spyOn(component.organicGrowthTable, 'reset');

        component.filters = { name: 'abc' };
        component.clearFilters();

        expect(component.filters).toEqual(new LocationOverviewFilters());
        expect(resetTableSpy).toHaveBeenCalled();
        expect(clearColumnFiltersSpy).toHaveBeenCalled();
    });

    it('should clear selected rows when filters are cleared', () => {
        const selectionService = TestBed.inject(SelectionService);
        selectionService.selectedIds = [1, 2];
        selectionService.allSelectedOnPage = true;

        component.clearFilters();

        expect(selectionService.selectedIds).toEqual([]);
        expect(selectionService.allSelectedOnPage).toBe(false);
    });

    it('should clear selected rows when a column filter is applied', () => {
        const selectionService = TestBed.inject(SelectionService);
        selectionService.selectedIds = [1, 2];

        component.organicGrowthTable.onFilter.emit({ filters: {}, filteredValue: [] });

        expect(selectionService.selectedIds).toEqual([]);
    });

    describe('mapMultiselectFilters', () => {
        it('should correctly map multiselect filters for simple column types', () => {
            const mockResponse = {
                dropdowns: { locationStatuses: ['Active', 'Inactive'] }
            };
            component.allCols = MOCK_COLUMNS;
            component.filters = {};
            (component as any).mapMultiselectFilters(mockResponse);
            expect(component.locationStatusOptions).toEqual([
                { id: 'Active', name: 'Active' },
                { id: 'Inactive', name: 'Inactive' }
            ]);
        });

        it('should map reverse boolean filters using YesNoPipe', () => {
            const mockResponse = {
                dropdowns: <IDropdowns>{
                    exclusionOptions: [true, false]
                }
            };
            component.allCols = MOCK_COLUMNS;
            component.filters = {};
            (component as any).mapMultiselectFilters(mockResponse);
            expect(component.exclusionOptions).toEqual([
                { id: true, name: 'No' },
                { id: false, name: 'Yes' }
            ]);
        });

        it('should negate values for exclusion options', () => {
            component.allCols = MOCK_COLUMNS;
            component.filters.exclusionOptions = [{ id: 0, label: CONFIRMATION_OPTIONS.YES }, { id: 1, label: CONFIRMATION_OPTIONS.NO }];

            const requestParams = component.getRequestParams({});

            expect(requestParams.exclusionOptions).toEqual([CONFIRMATION_OPTIONS.NO, CONFIRMATION_OPTIONS.YES]);
        });

        it('should not override existing filters if they already exist', () => {
            const mockResponse = {
                dropdowns: {
                    exclusionOptions: [true, false]
                }
            };
            component.allCols = MOCK_COLUMNS;
            component.filters = { exclusionOptions: [true] };
            (component as any).mapMultiselectFilters(mockResponse);
            expect(component.exclusionOptions).toStrictEqual([
                { id: true, name: 'No' },
                { id: false, name: 'Yes' }
            ]);
        });
    });

    describe('getMultiselectValuesByColumnField', () => {
        it('should return exclusion options for isIncluded field', () => {
            const mockResponse = {
                dropdowns: <IDropdowns>{ exclusionOptions: [true, false] }
            };
            const result = (component as any).getMultiselectValuesByColumnField('isIncluded', mockResponse);
            expect(result).toEqual([true, false]);
        });

        it('should return null if isExcluded field is not present in dropdowns', () => {
            const mockResponse = {
                dropdowns: {}
            };
            const result = (component as any).getMultiselectValuesByColumnField('isIncluded', mockResponse);
            expect(result).toStrictEqual([]);
        });
    });
});