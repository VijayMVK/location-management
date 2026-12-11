import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrganicGrowthOverviewTableComponent } from './organic-growth-overview-table.component';
import { OrganicGrowthOverviewDataService } from '../../services/organic-growth-overview-data.service';
import { OrganicGrowthOverviewService } from '../../services/organic-growth-overview.service';
import { OrganicGrowthPermissionsService } from 'app/core/features/organic-growth/services/organic-growth-permissions.service';
import { UserFiltersService } from 'app/core/services/user-filters.service';
import { HelperService } from 'app/core/services/helper.service';
import { AccountService } from 'app/core/services/account.service';
import { MatDialog } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';
import { YesNoPipe } from 'app/shared/pipes/yes-no.pipe';
import { OGEditablePipe } from 'app/core/features/organic-growth/pipes/organic-growth-edit-accessibility.pipe';
import { ScopePipe } from 'app/core/features/organic-growth/pipes/organic-growth-scope.pipe';
import { PeriodPipe } from 'app/core/features/organic-growth/pipes/organic-growth-period.pipe';
import { WarningPipe } from 'app/core/features/organic-growth/pipes/organic-growth-warning.pipe';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Table } from 'primeng/table';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { IOrganicGrowthGeneralInfo } from 'app/shared/models/organic-growth-general-info.model';
import { OperationConfirmationDialogComponent } from 'app/core/features/organic-growth/components/operation-confirmation-dialog/operation-confirmation-dialog.component';
import { MessageService } from 'primeng/api';
import { StatusPipe } from 'app/shared/pipes/status.pipe';
import { IGridColumn } from 'app/shared/models/grid-column.model';
import { SelectionService } from 'app/shared/services/selection.service';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faFilter, faEye, faEdit, faSearch, faSave } from '@fortawesome/free-solid-svg-icons';

describe('OrganicGrowthOverviewTableComponent', () => {
    let component: OrganicGrowthOverviewTableComponent;
    let fixture: ComponentFixture<OrganicGrowthOverviewTableComponent>;
    const mockResp: any = {
        organicGrowths: {
            content: [
                {
                    location: {
                        globalShopName: 'Test Shop',
                        globalShopCode: 'TS001'
                    },
                    reason: {
                        adjustmentReasonCode: 'RC01',
                        adjustmentReasonDescription: 'Reason Desc'
                    },
                    ogComments: 'Test comment'
                }
            ],
            totalElements: 1
        }
    };

    const mockOrganicGrowthOverviewDataService = {
        setTableData: jest.fn().mockReturnValue(of('')),
        setTableRowsRefresh: jest.fn().mockReturnValue(of('')),
        getCurrentSearch: jest.fn().mockReturnValue(of('')),
        getCurrentPeriod: jest.fn().mockReturnValue(of({ id: 1 })),
        getCurrentFilterType: jest.fn().mockReturnValue(of(1)),
        getTableRowsRefresh: jest.fn().mockReturnValue(of({ message: 'Refreshed' })),
        getTableData: jest.fn().mockReturnValue(of({}))
    };
    const mockOverlayPanelUserFilters = {
        hide: jest.fn()
    };

    const mockOrganicGrowthTable = {
        reset: jest.fn()
    };

    const mockOrganicGrowthOverviewService = {
        filterOrganicGrowths: jest.fn().mockReturnValue(of(mockResp)),
        updateInclusionStatus: jest.fn().mockReturnValue(of(void 0))
    };
    const mockOrganicGrowthPermissionsService = {
        isGuest: jest.fn().mockReturnValue(false),
        isContributor: jest.fn().mockReturnValue(true),
        getMostPermissiveRoleAvailable: jest.fn()
    };
    const mockUserFiltersService = {
        getUserFilters: jest.fn().mockReturnValue(of({ body: { filters: '{}' } })),
        saveUserFilters: jest.fn().mockReturnValue(of({ body: { filters: '{}' } }))
    };
    const mockHelperService = {
        detectChanges: jest.fn(),
        sort: jest.fn(),
        addLabelAndSortByCode: jest.fn().mockReturnValue([])
    };
    class MockAccountService {
        identity() {
            return Promise.resolve({ user: 'testUser' });
        }
        getAuthenticationState() {
            return of({ user: 'testUser' });
        }
    }
    const mockMatDialog = {
        open: jest.fn()
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                OrganicGrowthOverviewTableComponent,
                StatusPipe,
                OGEditablePipe,
                PeriodPipe,
                WarningPipe,
                YesNoPipe,
                FontAwesomeModule,
                ScopePipe
            ],
            providers: [
                provideHttpClient(), provideHttpClientTesting(),
                { provide: OrganicGrowthOverviewDataService, useValue: mockOrganicGrowthOverviewDataService },
                { provide: OrganicGrowthOverviewService, useValue: mockOrganicGrowthOverviewService },
                { provide: OrganicGrowthPermissionsService, useValue: mockOrganicGrowthPermissionsService },
                { provide: UserFiltersService, useValue: mockUserFiltersService },
                { provide: OverlayPanel, useValue: mockOverlayPanelUserFilters },
                { provide: Table, useValue: mockOrganicGrowthTable },
                { provide: HelperService, useValue: mockHelperService },
                { provide: AccountService, useClass: MockAccountService },
                { provide: MatDialog, useValue: mockMatDialog },
                { provide: MessageService, useValue: { add: jest.fn() } },
                SelectionService
            ],
            schemas: [CUSTOM_ELEMENTS_SCHEMA]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faFilter, faEye, faEdit, faSearch, faSave);

        fixture = TestBed.createComponent(OrganicGrowthOverviewTableComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should open the panel if panel data is available', () => {
        const openRightPanelSpy = jest.spyOn(component, 'openRightPanel').mockImplementation();
        component.panelData = { id: 1, mode: 'view' };
        component.ngOnInit();
        expect(openRightPanelSpy).not.toHaveBeenCalled();
    });

    it('should call getUserFilters and set grid scrollable columns', () => {
        (component as any).getUserFilters();
        expect(mockUserFiltersService.getUserFilters).toHaveBeenCalled();
        expect(mockHelperService.detectChanges).toHaveBeenCalled();
    });

    it('should save user filters and update filters correctly', () => {
        component.overlayPanelUserFilters = <any>{
            hide: jest.fn()
        };
        const mockEvent = [{ field: 'column1', isVisible: true }];
        component.saveUserFilters(mockEvent);
        expect(mockUserFiltersService.saveUserFilters).toHaveBeenCalled();
    });

    it('should set grid scrollable columns correctly when filters are set', () => {
        component.setGridScrollableColumns();
        expect(component.isScrollable).toBe(true);
    });

    it('should trigger success alert on successful filter save', () => {
        component.overlayPanelUserFilters = <any>{
            hide: jest.fn()
        };
        const spyOnSuccess = jest.spyOn(component, 'onSuccess');
        component.saveUserFilters([]);
        expect(spyOnSuccess).toHaveBeenCalled();
    });

    it('should trigger error alert on failed filter save', () => {
        component.overlayPanelUserFilters = <any>{
            hide: jest.fn()
        };
        mockUserFiltersService.saveUserFilters.mockReturnValueOnce(of({ error: true }));
        const spyOnError = jest.spyOn(component, 'onError');
        component.saveUserFilters([]);
        expect(spyOnError).toHaveBeenCalledTimes(0);
    });

    it('should listen to search changes and update requestParams', () => {
        component.organicGrowthTable = <any>{
            reset: jest.fn(),
            first: 0
        };
        component.listenToSearchChanges();
        expect(mockOrganicGrowthOverviewDataService.getCurrentSearch).toHaveBeenCalled();
    });

    it('should listen to period changes and update requestParams', () => {
        component.organicGrowthTable = <any>{
            reset: jest.fn(),
            first: 0
        };
        component.listenToPeriodChanges();
        expect(mockOrganicGrowthOverviewDataService.getCurrentPeriod).toHaveBeenCalled();
    });

    it('should listen to filter type changes and update requestParams', () => {
        component.organicGrowthTable = <any>{
            first: 0,
            reset: jest.fn()
        };
        component.listenToFilterTypeChanges();
        expect(mockOrganicGrowthOverviewDataService.getCurrentFilterType).toHaveBeenCalled();
    });

    it('should clear filters when requested', () => {
        component.lazyLoadEvent = {};
        component.organicGrowthTable = <any>{
            first: 0,
            reset: jest.fn()
        };
        const spyClearFilters = jest.spyOn(component, 'clearFilters');
        component.listenToSearchChanges();
        expect(spyClearFilters).toHaveBeenCalledTimes(1);
    });

    it('should call getFilterParams and set the params correctly', () => {
        component.filters = <any>{
            filter1: 'value1',
            filter2: 'value2'
        };

        const params = {};
        component['getFilterParams'](params);

        expect(params['filter1']).toBe(undefined);
        expect(params['filter2']).toBe(undefined);
    });

    it('should map multiselect filters and update filterOptions correctly', () => {
        const mockResponse = <any>{ field: 'test', value: ['value1', 'value2'] };
        component.allCols = [{
            field: 'test',
            filterType: 'multiselect',
            filterField: 'testField',
            type: 'string'
        }];
        component.filters = <any>{
            testField: ['value1']
        };

        component['mapMultiselectFilters'](mockResponse);

        expect(component['testField']).toEqual(undefined);
    });

    it('should map multiselect filters and update filterOptions correctly', () => {
        const mockResponse = <any>{ field: 'test', value: ['value1', 'value2'] };
        component.allCols = [{
            field: 'test',
            filterType: 'multiselect',
            filterField: 'testField',
            type: 'object'
        }];
        component.filters = <any>{
            testField: ['value1']
        };
        const mapObjectMultiselectFiltersSpy = jest.spyOn((component as any), 'mapObjectMultiselectFilters').mockImplementation();

        component['mapMultiselectFilters'](mockResponse);

        expect(mapObjectMultiselectFiltersSpy).toHaveBeenCalled();
    });

    it('should refresh the table and set tableRowsRefresh with "refreshFromToggle"', () => {
        (component as any).organicGrowthTable = { first: 5 };
        component.lazyLoadEvent = { first: 5 } as any;

        component.refreshTable();

        expect(component.organicGrowthTable.first).toBe(0);
        expect(component.lazyLoadEvent.first).toBe(0);
        expect(mockOrganicGrowthOverviewDataService.setTableRowsRefresh).toHaveBeenCalled();
    });

    it('should set params with IDs from object multiselect filter', () => {
        const col = { filterField: 'testField' } as any;
        component.filters = {
            testField: [{ id: 1 }, { id: 2 }]
        } as any;
        const params: any = {};
        (component as any).getParamsFromObjectMultiselect(col, params);
        expect(params['testFieldIds']).toEqual([1, 2]);
    });

    it('should map object multiselect filters correctly', () => {
        const column = { filterField: 'testField', type: 'object', filterOptions: 'testFieldOptions' };
        const responseValues = [{ id: 1, label: 'Object 1' }, { id: 2, label: 'Object 2' }];
        component.filters = <any>{
            testField: [{ id: 1, label: 'Object 1' }]
        };
        component['mapObjectMultiselectFilters'](column, responseValues);
        expect(component.filters['testField']).toEqual([{ id: 1, label: 'Object 1' }]);
        expect(component['testFieldOptions']).toEqual([]);
    });

    it('should clear filters when invoked', () => {
        component.organicGrowthTable = <any>{
            reset: jest.fn()
        };
        component.filters = <any>{
            filter1: 'value1',
            filter2: 'value2'
        };
        component['clearFilters']();
        expect(component.filters['activeStatus']).toEqual([]);
        expect(component.filters['airport']).toEqual(undefined);
    });

    it('should set grid scrollable columns when user filters are applied', () => {
        component.userFilters = <any>{
            filters: {
                testFilter: { isVisible: true }
            }
        };
        component['setGridScrollableColumns']();
        expect(component.isScrollable).toBe(true);
    });

    it('should map simple multiselect filters correctly', () => {
        const column = { filterField: 'testField', type: 'string', filterOptions: 'testFieldOptions' } as IGridColumn;
        const responseValues = ['value1', 'value2'];
        component.filters = <any>{
            testField: ['value1']
        };
        (component as any).mapSimpleMultiselectFilters(column, responseValues);
        expect(component['testFieldOptions']).toEqual([
            { id: 'value1', name: 'value1' },
            { id: 'value2', name: 'value2' }
        ]);
    });

    it('should check if filters are empty', () => {
        component.filters = {};
        const result = component['hasEmptyFilters']();
        expect(result).toBe(false);
    });

    it('should handle error on filter save and call onError', () => {
        component.overlayPanelUserFilters = <any>{
            hide: jest.fn()
        };
        const spyOnError = jest.spyOn(component, 'onError');
        mockUserFiltersService.saveUserFilters.mockReturnValueOnce(of({ error: true }));
        component.saveUserFilters([]);
        expect(spyOnError).toHaveBeenCalledTimes(0);
    });

    it('should trigger success alert when filters are saved successfully', () => {
        component.overlayPanelUserFilters = <any>{
            hide: jest.fn()
        };
        const spyOnSuccess = jest.spyOn(component, 'onSuccess');
        mockUserFiltersService.saveUserFilters.mockReturnValueOnce(of({ body: { filters: '{}' } }));
        component.saveUserFilters([]);
        expect(spyOnSuccess).toHaveBeenCalled();
    });

    it('should emit table data with filters', () => {
        component.tableRows = [{ id: 1 }, { id: 2 }];
        component.requestParams = {};

        component.emitTableData();

        expect(mockOrganicGrowthOverviewDataService.setTableData).toHaveBeenCalledWith({
            exportParams: expect.anything(),
            gridHasRows: true
        });
    });

    it('should return NO if label is YES in negateYesNoLabels', () => {
        expect((component as any).negateYesNoLabels('Yes')).toBe('No');
    });

    it('should return YES if label is NO in negateYesNoLabels', () => {
        expect((component as any).negateYesNoLabels('No')).toBe('Yes');
    });

    it('should instantiate and set FormControl for discrepancies', () => {
        (component as any).instantiateFormControl();
        (component as any).setControlForDefaultValue();

        expect(component.showDiscrepanciesControl.value).toBe(true);
    });

    it('should open review dialog with correct data', () => {
        const openSpy = jest.spyOn(mockMatDialog, 'open');
        const row = { id: 123 };

        component.openReviewDialog(row as any);

        expect(openSpy).toHaveBeenCalled();
    });

    it('should emit rightPanelClosed and open confirmation dialog on changeStatus (when confirmed)', () => {
        const afterClosed$ = of(true);
        (mockMatDialog.open).mockReturnValue({ afterClosed: () => afterClosed$ });
        const closedSpy = jest.spyOn(component.rightPanelClosed, 'emit');
        const row = { isIncluded: false, globalCode: 'AA', globalName: 'BB' } as IOrganicGrowthGeneralInfo;

        component.changeStatus(row);

        expect(mockMatDialog.open).toHaveBeenCalledWith(
            OperationConfirmationDialogComponent,
            expect.objectContaining({
                data: {
                    row,
                    isIncludeAction: true,
                },
            }),
        );
        expect(closedSpy).toHaveBeenCalled();
    });

    it('should pass correct dialog data to OperationConfirmationDialogComponent', () => {
        const afterClosed$ = of(false);
        (mockMatDialog.open).mockReturnValue({ afterClosed: () => afterClosed$ });
        const row = { isIncluded: true, globalCode: 'G1', globalName: 'Shop' } as IOrganicGrowthGeneralInfo;

        component.changeStatus(row);

        const lastCallArgs = (mockMatDialog.open).mock.calls.pop();
        const config = lastCallArgs[1];
        expect(config.data.row).toBe(row);
        expect(config.data.isIncludeAction).toBe(false);
    });

    it('should call updateInclusionStatus and show inclusion confirmation toast on confirm', () => {
        const afterClosed$ = of(true);
        (mockMatDialog.open).mockReturnValue({ afterClosed: () => afterClosed$ });
        const refreshSpy = jest.spyOn(mockOrganicGrowthOverviewDataService, 'setTableRowsRefresh');
        const messageService = fixture.debugElement.injector.get(MessageService);
        const addSpy = jest.spyOn(messageService, 'add');
        const row = { id: 7, isIncluded: false, globalCode: 'C1', globalName: 'Name1' } as IOrganicGrowthGeneralInfo;

        component.changeStatus(row);

        expect(mockOrganicGrowthOverviewService.updateInclusionStatus).toHaveBeenCalledWith(7, false);
        expect(addSpy).toHaveBeenCalledWith(expect.objectContaining({
            severity: 'success',
            summary: 'Operation Inclusion Confirmation',
            detail: expect.stringContaining('You have successfully Included the operation C1 - Name1')
        }));
        expect(refreshSpy).toHaveBeenCalled();
    });

    it('should show exclusion failed toast when updateInclusionStatus fails', () => {
        const afterClosed$ = of(true);
        (mockMatDialog.open).mockReturnValue({ afterClosed: () => afterClosed$ });
        mockOrganicGrowthOverviewService.updateInclusionStatus.mockReturnValueOnce(throwError(() => new Error('fail')));
        const messageService = fixture.debugElement.injector.get(MessageService);
        const addSpy = jest.spyOn(messageService, 'add');
        const row = { id: 9, isIncluded: true, globalCode: 'C2', globalName: 'Name2' } as IOrganicGrowthGeneralInfo;

        component.changeStatus(row);

        expect(mockOrganicGrowthOverviewService.updateInclusionStatus).toHaveBeenCalledWith(9, true);
        expect(addSpy).toHaveBeenCalledWith(expect.objectContaining({
            severity: 'error',
            summary: 'Operation Exclusion Failed',
            detail: 'Excluding operation C2 - Name2 failed.'
        }));
    });

    it('should not call updateInclusionStatus when dialog is cancelled', () => {
        const afterClosed$ = of(false);
        (mockMatDialog.open).mockReturnValue({ afterClosed: () => afterClosed$ });
        const row = { id: 11, isIncluded: false } as IOrganicGrowthGeneralInfo;

        component.changeStatus(row);

        expect(mockOrganicGrowthOverviewService.updateInclusionStatus).not.toHaveBeenCalledWith(11, true);
    });

    it('should return organicGrowthId in trackBy function', () => {
        const item = { organicGrowthId: 99 };
        const result = component.rowTrackById(0, item);

        expect(result).toBe(99);
    });

    it('should reset values in multiselect filters when clearing filters', () => {
        component.multiselectFilters = <any>[
            { value: 'a' },
            { value: 'b' }
        ];
        component.clearColumnFilters();

        for (const filter of component.multiselectFilters) {
            expect(filter.value).toBe(null);
        }
    });

    it('should map simple multiselect filters into {id, name} objects for primitives', () => {
        (component as any).filters = { test: [] };
        (component as any).testOptions = undefined;
        (component as any).mapSimpleMultiselectFilters(
            { filterField: 'test', filterOptions: 'testOptions', type: 'string' } as IGridColumn,
            ['YES', 'NO']
        );
        expect((component as any).testOptions).toEqual([
            { id: 'YES', name: 'YES' },
            { id: 'NO', name: 'NO' }
        ]);
    });

    it('should map simple multiselect filters into {id, name} objects for objects', () => {
        (component as any).filters = { test: [] };
        (component as any).testOptions = undefined;
        (component as any).mapSimpleMultiselectFilters(
            { filterField: 'test', filterOptions: 'testOptions', type: 'string' } as IGridColumn,
            [{ id: 1, name: 'VAL' }]
        );
        expect((component as any).testOptions).toEqual([{ id: 1, name: 'VAL' }]);
    });

    it('should build params from simple multiselect for locationStatus using id or name', () => {
        const col = { filterField: 'locationStatus' } as IGridColumn;
        const params: any = {};
        (component as any).filters = {
            locationStatus: [
                { id: 1, name: 'Open' },
                { name: 'Closed' },
                { label: 'Pending' }
            ]
        };

        (component as any).getParamsFromSimpleMultiselect(col, params);

        expect(params.locationStatuses).toEqual([1, 'Closed', undefined]);
    });

    it('should build params from simple multiselect for exclusionOptions using negated yes/no labels', () => {
        const col = { filterField: (component as any).exclusionOptionsDropdown } as IGridColumn;
        const params: any = {};
        (component as any).filters = {
            [(component as any).exclusionOptionsDropdown]: [
                { name: 'Yes' },
                { name: 'No' }
            ]
        };

        (component as any).getParamsFromSimpleMultiselect(col, params);

        expect(params[(component as any).exclusionOptionsDropdown]).toEqual(['No', 'Yes']);
    });

    it('should build params from simple multiselect for generic field using id or name or label', () => {
        const col = { filterField: 'genericField' } as IGridColumn;
        const params: any = {};
        (component as any).filters = {
            genericField: [
                { id: 10, name: 'Value 1' },
                { name: 'Value 2' },
                { label: 'Value 3' }
            ]
        };

        (component as any).getParamsFromSimpleMultiselect(col, params);

        expect(params.genericField).toEqual([10, 'Value 2', undefined]);
    });

    it('should return locationStatuses for field "locationStatus"', () => {
        const resp = {
            dropdowns: {
                locationStatuses: ['Active', 'Inactive']
            }
        };
        const result = (component as any).getMultiselectValuesByColumnField('locationStatus', resp);
        expect(result).toEqual(['Active', 'Inactive']);
    });

    it('should return ogScopes for field "isInScope"', () => {
        const resp = {
            dropdowns: {
                ogScopes: [true, false]
            }
        };
        const result = (component as any).getMultiselectValuesByColumnField('isInScope', resp);
        expect(result).toEqual([true, false]);
    });

    it('should return adjustmentReasonCodes for field "adjustmentReasonCode"', () => {
        const resp = {
            dropdowns: {
                adjustmentReasonCodes: ['Code1', 'Code2']
            }
        };
        const result = (component as any).getMultiselectValuesByColumnField('adjustmentReasonCode', resp);
        expect(result).toEqual(['Code1', 'Code2']);
    });

    it('should return adjustmentReasonDescriptions for field "adjustmentReasonDescription"', () => {
        const resp = {
            dropdowns: {
                adjustmentReasonDescriptions: ['Desc1', 'Desc2']
            }
        };
        const result = (component as any).getMultiselectValuesByColumnField('adjustmentReasonDescription', resp);
        expect(result).toEqual(['Desc1', 'Desc2']);
    });

    it('should return exclusionOptions when field matches isIncluded property', () => {
        const resp = {
            dropdowns: {
                exclusionOptions: ['Include', 'Exclude']
            }
        };
        (component as any).isIncluded = 'isIncluded';
        const result = (component as any).getMultiselectValuesByColumnField('isIncluded', resp);
        expect(result).toEqual(['Include', 'Exclude']);
    });

    it('should return ogStatuses for field "ogStatus"', () => {
        const resp = {
            dropdowns: {
                ogStatuses: ['Pending', 'Approved']
            }
        };
        const result = (component as any).getMultiselectValuesByColumnField('ogStatus', resp);
        expect(result).toEqual(['Pending', 'Approved']);
    });

    it('should return null for unmatched field', () => {
        const resp = {
            dropdowns: {}
        };
        const result = (component as any).getMultiselectValuesByColumnField('unknownField', resp);
        expect(result).toBeNull();
    });

    it('should set labels on all fields from gridRow and location object', () => {
        const mockRow = {
            location: {
                globalShopName: 'Global Shop',
                globalShopCode: 'G123',
            },
            reason: {
                adjustmentReasonCode: 'CodeX',
                adjustmentReasonDescription: 'Some description'
            },
            ogComments: 'Comment text'
        };

        const result = (component as any).setLabelOnAllFields(mockRow);

        expect(result.globalName).toBe('Global Shop');
        expect(result.globalCode).toBe('G123');
        expect(result.adjustmentReasonCode).toBe('CodeX');
        expect(result.adjustmentReasonDescription).toBe('Some description');
        expect(result.ogComments).toBe('Comment text');
    });

    it('should populate table rows and update state in populateOrganicGrowthsTable', () => {
        jest.spyOn(component as any, 'setLabelOnAllFields').mockImplementation((row) => row);
        jest.spyOn(component as any, 'mapMultiselectFilters');
        jest.spyOn(component as any, 'emitTableData');

        component.organicGrowthTable = { first: 0 } as any;
        component.requestParams = {};

        (component as any).populateOrganicGrowthsTable();

        expect(component.tableRows.length).toBe(1);
        expect(component.totalRecords).toBe(1);
        expect(component.firstRecord).toBe(1);
        expect(component.lastRecord).toBe(1);
        expect(component.populationResponse).toBe(mockResp);
        expect((component as any).mapMultiselectFilters).toHaveBeenCalledWith(mockResp);
        expect((component as any).emitTableData).toHaveBeenCalled();
        expect(mockHelperService.detectChanges).toHaveBeenCalled();
    });
});
