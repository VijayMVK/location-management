import { DatePipe } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { PaxNodeType } from './paxTreeTable';
import { MONTHLY_GRANULARITY } from 'app/shared/constants/pax-granularity-options.constants';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import {
    API_SM_PAX_DATA_COMPANIES_BY_DESTINATION_BY_TERMINAL,
    API_SM_PAX_DATA_DESTINATION_COUNTRIES_BY_DESTINATION_BY_TERMINAL,
    API_SM_PAX_DATA_OPERATIONS_BY_DESTINATION_BY_TERMINAL,
    API_SM_PAX_DATA_TERMINALS_BY_DESTINATION_BY_TERMINAL,
    PaxOverviewService,
} from '../../../../services/pax-overview.service';
import { PaxGridService } from '../../../../services/pax-grid.service';
import { PaxOverviewDataService } from '../../../../services/pax-overview-data.service';
import { PaxOverviewParamsService } from '../../../../services/pax-overview-params.service';
import { PaxByDestinationByTerminalGridComponent } from './pax-by-destination-by-terminal-grid.component';

describe('PaxByDestinationByTerminalGridComponent', () => {
    let component: PaxByDestinationByTerminalGridComponent;
    let fixture: ComponentFixture<PaxByDestinationByTerminalGridComponent>;
    let httpTestingController: HttpTestingController;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                PaxByDestinationByTerminalGridComponent,
                MatSnackBarModule,
                NoopAnimationsModule,
            ],
            providers: [
                DatePipe,
                PaxOverviewService,
                PaxOverviewDataService,
                PaxOverviewParamsService,
                PaxGridService,
                LocationManagementTrackByService,
                provideHttpClient(),
                provideHttpClientTesting(),
            ],
        }).compileComponents();

        httpTestingController = TestBed.inject(HttpTestingController);
        fixture = TestBed.createComponent(PaxByDestinationByTerminalGridComponent);
        component = fixture.componentInstance;

        component.configuration = {
            subregions: [{ id: 1 }],
            countries: [{ id: 10 }],
            companies: [{ id: 100, subregionId: 1, countryId: 10 }],
        } as any;
        component.period = {
            startDate: new Date('2024-01-01'),
            endDate: new Date('2024-01-31'),
        } as any;
        component.granularity = MONTHLY_GRANULARITY;
    });

    beforeEach(() => {
        jest.spyOn(component.paxTreeTable, 'refreshRows');
        jest.spyOn(component.paxTreeTable, 'expandAllChildren');
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should create and execute ngOnInit happy flow', fakeAsync(() => {
        const listenSpy = jest.spyOn(component, 'listenToSearchChanges').mockImplementation(() => undefined);
        const resetSpy = jest.spyOn(component, 'resetColumns').mockImplementation(() => undefined);
        const populateSpy = jest.spyOn(component, 'populatePaxByTerminalTable').mockImplementation(() => undefined);

        component.ngOnInit();

        expect(listenSpy).toHaveBeenCalled();
        expect(resetSpy).toHaveBeenCalled();
        expect(populateSpy).toHaveBeenCalled();

        listenSpy.mockRestore();
        resetSpy.mockRestore();
        populateSpy.mockRestore();

        fixture.detectChanges();

        const request = httpTestingController.expectOne(
            req => req.url === API_SM_PAX_DATA_COMPANIES_BY_DESTINATION_BY_TERMINAL,
        );
        expect(request.request.method).toBe('GET');
        expect(request.request.params.get('isMonthly')).toBe('true');
        expect(request.request.params.getAll('companyIds')).toContain('100');

        request.flush([
            {
                id: 100,
                code: 'C100',
                name: 'Company 100',
                periods: [
                    {
                        period: '202401',
                        value: 10,
                        uploadedThroughPortal: false,
                        isEstimated: false,
                    },
                ],
            },
        ]);

        tick(0);

        expect(component).toBeTruthy();
        expect(component.shouldRenderGrid()).toBe(true);
        expect(component.paxTreeTable.tableRows()).toHaveLength(1);
    }));

    it('should refresh grid by resetting columns and repopulating table', () => {
        const resetSpy = jest.spyOn(component, 'resetColumns').mockImplementation(() => undefined);
        const populateSpy = jest.spyOn(component, 'populatePaxByTerminalTable').mockImplementation(() => undefined);

        component.refreshGrid();

        expect(resetSpy).toHaveBeenCalled();
        expect(populateSpy).toHaveBeenCalled();
    });

    it('should dispatch expand action to the right method based on node type', () => {
        const operationsSpy = jest.spyOn(component, 'getOperations').mockImplementation(() => undefined);
        const terminalsSpy = jest.spyOn(component, 'getTerminals').mockImplementation(() => undefined);
        const destinationSpy = jest
            .spyOn(component, 'getDestinationCountries')
            .mockImplementation(() => undefined);

        component.onNodeExpand({ node: { data: { nodeType: PaxNodeType.COMPANY } } } as any, true);
        component.onNodeExpand({ node: { data: { nodeType: PaxNodeType.OPERATION } } } as any, true);
        component.onNodeExpand({ node: { data: { nodeType: PaxNodeType.TERMINAL } } } as any, true);

        expect(operationsSpy).toHaveBeenCalled();
        expect(terminalsSpy).toHaveBeenCalled();
        expect(destinationSpy).toHaveBeenCalled();
    });

    it('should call APIs and update node children for operations, terminals and destination countries', () => {
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);
        const companyNode = { data: { metadata: { id: 100 } } } as any;
        component.getOperations({ node: companyNode }, false);

        const operationsRequest = httpTestingController.expectOne(
            req => req.url === API_SM_PAX_DATA_OPERATIONS_BY_DESTINATION_BY_TERMINAL,
        );
        expect(operationsRequest.request.method).toBe('GET');
        operationsRequest.flush([
            {
                id: 200,
                code: 'OP200',
                name: 'Operation 200',
                periods: [{ period: '202401', value: 10 }],
            },
        ]);

        expect(companyNode.children).toHaveLength(1);
        expect(component.paxTreeTable.refreshRows).toHaveBeenCalled();
        expect(component.paxTreeTable.expandAllChildren).toHaveBeenCalledWith(companyNode, false);

        const operationNode = {
            data: { metadata: { id: 200 } },
            parent: { data: { metadata: { id: 100 } } },
        } as any;
        component.getTerminals({ node: operationNode }, false);

        const terminalsRequest = httpTestingController.expectOne(
            req => req.url === API_SM_PAX_DATA_TERMINALS_BY_DESTINATION_BY_TERMINAL,
        );
        expect(terminalsRequest.request.method).toBe('GET');
        terminalsRequest.flush([
            {
                terminalId: 300,
                code: 'T300',
                name: 'Terminal 300',
                terminalPassengerType: 'ARRIVAL',
                locationId: 400,
                globalCode: 'G300',
                globalName: 'Global 300',
                values: [{ period: '202401', value: 12 }],
            },
        ]);

        expect(operationNode.children).toHaveLength(1);
        expect(component.paxTreeTable.expandAllChildren).toHaveBeenCalledWith(operationNode, false);

        const terminalNode = {
            data: {
                metadata: {
                    terminalId: 300,
                    terminalPassengerType: 'ARRIVAL',
                    locationId: 400,
                },
            },
            parent: {
                data: { metadata: { id: 200 } },
                parent: { data: { metadata: { id: 100 } } },
            },
        } as any;
        component.getDestinationCountries({ node: terminalNode }, false);

        const destinationCountriesRequest = httpTestingController.expectOne(
            req => req.url === API_SM_PAX_DATA_DESTINATION_COUNTRIES_BY_DESTINATION_BY_TERMINAL,
        );
        expect(destinationCountriesRequest.request.method).toBe('GET');
        destinationCountriesRequest.flush([
            {
                id: 500,
                codeISO: 'CH',
                name: 'Switzerland',
                periods: [{ period: '202401', value: 5 }],
            },
        ]);

        expect(terminalNode.children).toHaveLength(1);
        expect(component.paxTreeTable.expandAllChildren).toHaveBeenCalledWith(terminalNode, false);

        consoleSpy.mockRestore();
    });

    it('should apply no-companies state when companies response is empty', () => {
        const noCompaniesSpy = jest.spyOn(component as any, 'applyNoCompaniesState');

        (component as any).handleCompaniesResponse([]);

        expect(noCompaniesSpy).toHaveBeenCalled();
        expect(component.shouldRenderGrid()).toBe(true);
        expect(component.paxTreeTable.tableRows()).toEqual([]);
    });

    it('should make table scrollable by moving frozen columns when no scrollable columns exist', () => {
        component.resetColumns();

        (component as any).handleCompaniesResponse([
            {
                id: 100,
                code: 'C100',
                name: 'Company 100',
                periods: [],
            },
        ] as any);

        expect(component.gridScrollableColumns()).not.toHaveLength(0);
        expect(component.gridFrozenColumns()).toEqual([]);
        expect(component.gridFrozenWidth()).toBeUndefined();
    });

    it('should update visible columns page and call detectChanges', () => {
        const detectChangesSpy = jest.spyOn((component as any).helperService, 'detectChanges');
        const columns = [
            { field: 'a' },
            { field: 'b' },
            { field: 'c' },
            { field: 'd' },
            { field: 'e' },
        ] as any;
        component.allScrollableColumns.set(columns);

        component.changeColumnsPage({ first: 1, rows: 2 });

        expect(component.gridScrollableColumns()).toEqual(columns.slice(1, 3));
        expect(detectChangesSpy).toHaveBeenCalled();
    });

    it('should keep search as signal and set directive scroll state on search changes', () => {
        const dataService = TestBed.inject(PaxOverviewDataService);
        component.listenToSearchChanges();

        dataService.setCurrentSearch('abc');

        expect(component.currentSearch()).toBe('abc');
        expect(component.searchHighlightScrollState.shouldScroll).toBe(true);
        expect(component.searchHighlightScrollState.shouldScrollToFirstRow).toBe(false);

        dataService.setCurrentSearch('');

        expect(component.currentSearch()).toBe('');
        expect(component.searchHighlightScrollState.shouldScroll).toBe(true);
        expect(component.searchHighlightScrollState.shouldScrollToFirstRow).toBe(true);
    });
});
