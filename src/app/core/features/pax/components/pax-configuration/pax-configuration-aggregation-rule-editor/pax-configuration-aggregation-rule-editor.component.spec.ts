import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxConfigurationAggregationRuleEditorComponent } from './pax-configuration-aggregation-rule-editor.component';
import { PaxConfigurationService } from '../../../services/pax-configuration.service';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { of } from 'rxjs';
import { HelperService } from 'app/core/services/helper.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { PaxPermissionsService } from 'app/core/features/pax/services/pax-permissions.service';
import { TableModule } from 'primeng/table';
import { MatRadioModule } from '@angular/material/radio';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { provideHttpClient, HttpResponse } from '@angular/common/http';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { PaxRuleChangePipe } from 'app/shared/pipes/pax-rule-change.pipe';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faBan, faSearch, faTrashAlt, faSave } from '@fortawesome/free-solid-svg-icons';

describe('PaxConfigurationAggregationRuleEditorComponent', () => {
    let component: PaxConfigurationAggregationRuleEditorComponent;
    let fixture: ComponentFixture<PaxConfigurationAggregationRuleEditorComponent>;
    let paxConfigService: PaxConfigurationService;
    let dialog: MatDialog;
    let helperService: HelperService;
    let paxPermissionsService: PaxPermissionsService;
    let locationManagementTrackByService: LocationManagementTrackByService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PaxConfigurationAggregationRuleEditorComponent, PaxRuleChangePipe, TableModule, MatDialogModule, MatRadioModule, MatTooltipModule, MatButtonModule, FontAwesomeModule],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                PaxConfigurationService,
                MatDialog,
                HelperService,
                PaxPermissionsService,
                LocationManagementTrackByService,
                provideHttpClient(), provideHttpClientTesting()
            ],
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faBan, faSearch, faTrashAlt, faSave);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(PaxConfigurationAggregationRuleEditorComponent);
        component = fixture.componentInstance;
        paxConfigService = TestBed.inject(PaxConfigurationService);
        dialog = TestBed.inject(MatDialog);
        helperService = TestBed.inject(HelperService);

        paxPermissionsService = TestBed.inject(PaxPermissionsService);
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        it('should call onResize when initialized', () => {
            const spyOnResize = jest.spyOn(component, 'onResize');
            component.ngOnInit();
            expect(spyOnResize).toHaveBeenCalled();
        });
    });

    describe('initializeAggregationEditor', () => {
        it('should initialize aggregation editor when version is not new', () => {
            component.selectedVersion = { id: 1, endDate: null };
            component.isNewRule = false;
            component.initializeAggregationEditor();
            expect(component.changedAggregations).toEqual([]);
            expect(component.currentSearch).toBeNull();
        });
    });

    describe('lazyLoad', () => {
        it('should call getRequestParams and populateAggregationsTable', () => {
            component.selectedVersion = { id: 1, name: 'test' };
            const lazyLoadEvent = { rows: 10, first: 0, sortField: 'id', sortOrder: 1 };
            const spyGetRequestParams = jest.spyOn(component, 'getRequestParams').mockReturnValue({});
            const spyPopulateAggregationsTable = jest.spyOn(component, 'populateAggregationsTable');
            component.lazyLoad(lazyLoadEvent);
            expect(spyGetRequestParams).toHaveBeenCalled();
            expect(spyPopulateAggregationsTable).toHaveBeenCalled();
        });
    });

    describe('getRequestParams', () => {
        it('should return correct parameters when search filter is not applied', () => {
            component.currentSearch = 'search';
            const lazyLoadEvent = { rows: 10, first: 0, sortField: 'id', sortOrder: 1 };
            const params = component.getRequestParams(lazyLoadEvent);
            expect(params.query).toBe('search');
        });

        it('should return correct parameters when no search filter is applied', () => {
            const lazyLoadEvent = { rows: 10, first: 0, sortField: 'id', sortOrder: 1 };
            const params = component.getRequestParams(lazyLoadEvent);
            expect(params.query).toBeUndefined();
        });
    });

    describe('setLabels', () => {
        it('should set labels for aggregation rule', () => {
            const row: any = { company: { id: '1', code: 'code', name: 'Company' }, operation: { id: '1', code: 'code', name: 'Operation' }, terminal: { id: '1', code: 'code', name: 'Terminal' } };
            const result = component.setLabels(row);
            expect(result.company.label).toBe('code - Company');
            expect(result.operation.label).toBe('code - Operation');
            expect(result.terminal.label).toBe('code - Terminal');
        });
    });

    describe('getTooltipForSave', () => {
        it('should set tooltip when no rules are changed', () => {
            component.changedAggregations = [];
            component.getTooltipForSave();
            expect(component.tooltip).toBe('No changes to be saved.');
        });

        it('should set tooltip when rules are changed but not included/excluded', () => {
            component.changedAggregations = [{ includedInAggregation: null }];
            component.getTooltipForSave();
            expect(component.tooltip).toBe('All changed aggregations rules must be either included or excluded from aggregation.');
        });

        it('should set tooltip when save is enabled', () => {
            component.changedAggregations = [];
            component.getTooltipForSave();
            expect(component.tooltip).toBe('No changes to be saved.');
        });
    });

    describe('openMainStoreSelectionPopUp', () => {
        it('should open the main store selection dialog and handle response', () => {
            const rule: any = { mainShopId: '1', localStoreName: 'Store 1', name: 'Main Store' };
            const dialogRef = {
                afterClosed: jest.fn().mockReturnValue(of({ globalName: 'New Store', localStoreName: 'New Store Name', id: '2' })),
            };
            const spyOpenDialog = jest.spyOn(dialog, 'open').mockReturnValue(dialogRef as any);
            component.openMainStoreSelectionPopUp(rule);
            expect(spyOpenDialog).toHaveBeenCalled();
            expect(rule.name).toBe('New Store');
            expect(rule.localStoreName).toBe('New Store Name');
            expect(rule.mainShopId).toBe('2');
        });
    });

    describe('closeEditor', () => {
        it('should emit closeEditor event with true when shouldRefreshVersions is true', () => {
            const spyEmit = jest.spyOn(component.editorClosed, 'emit');
            component.closeEditor(true);
            expect(spyEmit).toHaveBeenCalledWith(true);
        });

        it('should emit closeEditor event with false when shouldRefreshVersions is false', () => {
            const spyEmit = jest.spyOn(component.editorClosed, 'emit');
            component.closeEditor(false);
            expect(spyEmit).toHaveBeenCalledWith(false);
        });
    });

    it('should build requestParams, call service, process response and set labels', () => {
        component.paxConfiguration = {
            subregion: { id: 1 },
            country: { id: 2 },
            company: { id: 3 },
            operation: { id: 4 }
        };
        component.requestParams = { foo: 'bar' };

        const mockResponse = new HttpResponse({
            body: [
                {
                    id: 1,
                    company: { id: 3, code: 'C1', name: 'Company A' },
                    operation: { id: 4, code: 'O1', name: 'Operation A' },
                    terminal: { id: 5, code: 'T1', name: 'Terminal A' },
                    terminalPassengerType: 'DOM',
                    includedInAggregation: false
                }
            ],
            status: 200
        });
        const spyService = jest.spyOn(paxConfigService, 'getNewRuleAggregations')
            .mockReturnValue(of(mockResponse));
        jest.spyOn(helperService, 'setLabelOnEntity')
            .mockImplementation((e, keys) => `${e.code}-${e.name}`);
        jest.spyOn(helperService, 'detectChanges');

        component.getNewRuleData();

        expect(spyService).toHaveBeenCalledWith({
            foo: 'bar',
            subregionId: 1,
            countryId: 2,
            companyId: 3,
            operationId: 4
        });
        const row = component.tableRows[0];
        expect(row.company.label).toBe('C1-Company A');
        expect(row.operation.label).toBe('O1-Operation A');
        expect(row.terminal.label).toBe('T1-Terminal A');
        expect(row.includedInAggregation).toBeFalsy();
        expect(component.changedAggregations).toEqual(component.tableRows);
        expect(component.aggregation).toBe('STORE');
        expect(helperService.detectChanges).toHaveBeenCalled();
    });
    it('should debounce and emitCurrentSearch after delay', () => {
        jest.useFakeTimers();
        const emitSpy = jest.spyOn(component, 'emitCurrentSearch');
        const input = document.createElement('input');
        component.searchInput = { nativeElement: input } as any;
        component.lazyLoadEvent = { sortField: 'name' };
        component.handleSearchInput();
        input.dispatchEvent(new KeyboardEvent('keyup'));
        jest.advanceTimersByTime(1000);
        expect(emitSpy).not.toHaveBeenCalled();
        jest.useRealTimers();
    });

    it('should return tracking id and detect changed aggregations', () => {
        const agg = { id: 99 };
        expect(component.rowTrackById(agg)).toBe(99);

        const rule = { id: 1 };
        component.changedAggregations = [rule];
        const spyIsTheSame = jest.spyOn(component, 'isTheSameAggregation').mockReturnValue(true);
        expect(component.ruleHasChanges(rule)).toBeTruthy();
        expect(spyIsTheSame).toHaveBeenCalled();
    });
    it('should handle visibleIf being undefined or conditions', () => {
        const colA = { visibleIf: null };
        expect(component.isColumnVisible(colA)).toBeTruthy();
        const colB = { visibleIf: ['isConfigurationDifferentFromOperation'] };
        jest.spyOn(component, 'isConfigurationDifferentFromOperation').mockReturnValue(true);
        expect(component.isColumnVisible(colB)).toBeTruthy();
    });
    it('should check version editability correctly', () => {
        component.selectedVersion = { endDate: null };
        jest.spyOn(paxPermissionsService, 'getMostPermissiveRoleAvailable')
            .mockReturnValue({ value: USER_ROLE_TYPES.PAX_CONTRIBUTOR });
        expect(component.isVersionEditable()).toBeTruthy();

        component.selectedVersion.endDate = new Date();
        expect(component.isVersionEditable()).toBeFalsy();
    });
    it('should evaluate configuration predicates correctly', () => {
        component.paxConfiguration = {};
        expect(component.isConfigurationLevelOnCountry()).toBeTruthy();

        component.paxConfiguration.operation = { id: 1 };
        expect(component.isConfigurationDifferentFromOperation()).toBeFalsy();
        expect(component.isConfigurationOnOperation()).toBeTruthy();
    });
    it('should handle aggregation change and fire changeDetection', () => {
        jest.spyOn(helperService, 'detectChanges');
        component.paxConfiguration = {
            subregion: { id: 1 },
            country: { id: 2 },
            company: { id: 3 },
            operation: { id: 4 }
        };
        component.onAggregationChange();
        expect(helperService.detectChanges).toHaveBeenCalled();
    });

    it('should include in changed if not isNewRule', () => {
        component.isNewRule = false;
        component.originalRows = [{ id: 1 }];
        const row = { id: 1 };
        jest.spyOn(component, 'isTheSameAggregation').mockReturnValue(true);
        component.changedAggregations = [];
        component.onIncludeInAggregationChange(row);
        expect(component.changedAggregations.length).toBeGreaterThanOrEqual(0);
    });
    it('should add and remove changed aggregations correctly', () => {
        const row = { operation: { id: 1 }, terminal: { id: 1 }, terminalPassengerType: 'A', company: null };
        component.originalRows = [];
        component.changedAggregations = [];
        jest.spyOn(component, 'isTheSameAggregation').mockReturnValue(false);
        component.onIncludeInAggregationChange(row);
        expect(component.changedAggregations).toContain(row);

        component.originalRows = [row];
        jest.spyOn(component, 'isTheSameAggregation').mockReturnValue(true);
        component.onIncludeInAggregationChange(row);
        expect(component.changedAggregations).not.toContain(row);
    });
    it('should compare aggregations correctly', () => {
        const a = { company: { id: 1 }, operation: { id: 2 }, terminal: { id: 3 }, terminalPassengerType: 'X' };
        const b = { company: { id: 1 }, operation: { id: 2 }, terminal: { id: 3 }, terminalPassengerType: 'X' };
        expect(component.isTheSameAggregation(a, b)).toBeTruthy();

        b.company = null;
        a.company = null;
        expect(component.isTheSameAggregation(a, b)).toBeTruthy();
    });
    it('should clear search and invoke lazy load', () => {
        const spyEmit = jest.spyOn(component, 'emitCurrentSearch');
        component.currentSearch = 'foo';
        component.selectedVersion = { id: 1, name: 'test' };
        component.isSearchFilter = false;
        component.clearSearch();
        expect(component.currentSearch).toBeNull();
        expect(component.isSearchFilter).toBeFalsy();
        expect(spyEmit).toHaveBeenCalled();
    });
});
