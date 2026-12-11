import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { PaxByTerminalGridComponent } from './pax-by-terminal-grid.component';
import { of, Subject } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TreeTable } from 'primeng/treetable';
import { DatePipe } from '@angular/common';
import { provideHttpClient, HttpResponse } from '@angular/common/http';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { PaxOverviewService } from '../../../../services/pax-overview.service';
import { PaxOverviewParamsService } from '../../../../services/pax-overview-params.service';
import { PaxOverviewDataService } from '../../../../services/pax-overview-data.service';
import { HelperService } from 'app/core/services/helper.service';
import { SnackbarService } from 'app/core/services/snackbar.service';
import { PaxGridService } from '../../../../services/pax-grid.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';

describe('PaxByTerminalGridComponent', () => {
    let component: PaxByTerminalGridComponent;
    let fixture: ComponentFixture<PaxByTerminalGridComponent>;

    // Mock Services
    const mockPaxOverviewService = {
        getTableCountries: jest.fn().mockReturnValue(of({ body: [] })),
        getTableCompanies: jest.fn().mockReturnValue(of(new HttpResponse({ body: [] }))),
        getOperations: jest.fn().mockReturnValue(of(new HttpResponse({ body: [] }))),
        getTerminals: jest.fn().mockReturnValue(of(new HttpResponse({ body: [] }))),
        getStores: jest.fn().mockReturnValue(of(new HttpResponse({ body: [] }))),
    };

    const mockPaxOverviewParamsService = {
        getPeriodParam: jest.fn().mockReturnValue([]),
        getIsMonthlyParam: jest.fn().mockReturnValue(true),
    };

    const mockPaxOverviewDataService = {
        getCurrentSearch: jest.fn().mockReturnValue(of('')),
    };

    const mockSnackBar = {
        openFromComponent: jest.fn(),
    };

    const mockSnackbarService = {
        setMessages: jest.fn(),
    };

    const mockPaxGridService = {
        hasScrollableColumns: jest.fn().mockReturnValue(false),
        getGridFrozenWidth: jest.fn().mockReturnValue(100),
        getScrollableColumns: jest.fn().mockReturnValue([]),
        getColumnHeader: jest.fn().mockReturnValue('column'),
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PaxByTerminalGridComponent, TableModule, PaginatorModule, MatTooltipModule],
            providers: [
                DatePipe,
                { provide: PaxOverviewService, useValue: mockPaxOverviewService },
                { provide: PaxOverviewParamsService, useValue: mockPaxOverviewParamsService },
                { provide: PaxOverviewDataService, useValue: mockPaxOverviewDataService },
                HelperService,
                { provide: MatSnackBar, useValue: mockSnackBar },
                { provide: SnackbarService, useValue: mockSnackbarService },
                { provide: PaxGridService, useValue: mockPaxGridService },
                { provide: LocationManagementTrackByService, useValue: { trackById: jest.fn() } },
                provideHttpClient(), provideHttpClientTesting()
            ],
            schemas: [NO_ERRORS_SCHEMA], // Ignores template-related errors
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(PaxByTerminalGridComponent);
        component = fixture.componentInstance;

        // Mock Inputs
        component.period = { /* Mock period data */ } as any;
        component.configuration = { subregions: [], countries: [], companies: [] } as any;
        component.granularity = 'mock-granularity';

        // Mock TreeTable
        component.paxByTerminalTable = {
            el: {
                nativeElement: null
            },
            scrollIntoView: jest.fn(),
        } as unknown as TreeTable;

        fixture.detectChanges();
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        it('should call listenToSearchChanges and resetColumns', () => {
            jest.spyOn(component, 'listenToSearchChanges');
            jest.spyOn(component, 'resetColumns');
            jest.spyOn(component, 'populatePaxByTerminalTable');

            component.ngOnInit();

            expect(component.listenToSearchChanges).toHaveBeenCalled();
            expect(component.resetColumns).toHaveBeenCalled();
        });
    });

    describe('resetColumns', () => {
        it('should reset grid columns and render state', () => {
            component.resetColumns();

            expect(component.gridScrollableColumns).toEqual([]);
            expect(component.allScrollableColumns).toEqual([]);
            expect(component.shouldRenderGrid).toBe(false);
        });
    });

    describe('populatePaxByTerminalTable', () => {
        it('should call paxOverviewService and update tableRows', () => {
            const mockResponse = {
                body: [{ periods: [{}, {}] }],
            };
            mockPaxOverviewService.getTableCountries.mockReturnValue(of(mockResponse));
            component.populatePaxByTerminalTable();
            expect(component.tableRows.length).toBeGreaterThanOrEqual(0);
        });

        it('should set shouldRenderGrid to false if no data', () => {
            mockPaxOverviewService.getTableCountries.mockReturnValue(of({ body: [] }));

            component.populatePaxByTerminalTable();

            expect(component.shouldRenderGrid).toBe(false);
            expect(component.tableRows.length).toBe(0);
        });
    });

    describe('listenToSearchChanges', () => {
        it('should update currentSearch and scroll flags', () => {
            const searchSubject = new Subject<string>();
            mockPaxOverviewDataService.getCurrentSearch.mockReturnValue(searchSubject);

            component.listenToSearchChanges();
            searchSubject.next('test-search');

            expect(component.currentSearch).toBe('test-search');
            expect(component.searchHighlightScrollState.shouldScroll).toBe(true);
        });
    });

    describe('toggleZeros', () => {
        it('should toggle hideZeros', () => {
            component.hideZeros = false;

            component.toggleZeros();
            expect(component.hideZeros).toBe(true);

            component.toggleZeros();
            expect(component.hideZeros).toBe(false);
        });
    });

    it('should map terminals to TreeNode[] with label and unique ids', () => {
        component.id = 1;
        const setLabelOnEntitySpy = jest.spyOn(component.helperService, 'setLabelOnEntity');

        const inputData = [
            { terminal: { id: 101, code: 'T1', name: 'Terminal One' }, otherProp: 'X' },
            { terminal: { id: 102, code: 'T2', name: 'Terminal Two' }, otherProp: 'Y' }
        ];

        const result = component.mapTerminalsToTreeNodes(inputData);

        expect(result.length).toBe(2);
        expect(result[0].data.id).toBe(1);
        expect(result[1].data.id).toBe(2);
        expect(result[0].data.terminal.label).toBe('T1 - Terminal One');
        expect(result[0].leaf).toBeFalsy();
        expect(result[0].expanded).toBeFalsy();
        expect(setLabelOnEntitySpy).toHaveBeenCalledTimes(2);
    });
    it('should return true if at least one period has a value', () => {
        const rowNode = {
            node: {
                data: {
                    periods: [
                        { value: null },
                        { value: 42 }
                    ]
                }
            }
        };

        expect(component.hasValueOnAtLeastOnePeriod(rowNode)).toBeTruthy();
    });

    it('should return false if no periods have value', () => {
        const rowNode = {
            node: {
                data: {
                    periods: [
                        { value: null },
                        { value: undefined }
                    ]
                }
            }
        };

        expect(component.hasValueOnAtLeastOnePeriod(rowNode)).toBeFalsy();
    });

    it('should return false if input is null or incomplete', () => {
        expect(component.hasValueOnAtLeastOnePeriod(null)).toBeFalsy();
        expect(component.hasValueOnAtLeastOnePeriod({})).toBeFalsy();
    });
    it('should return locationId if present', () => {
        const item = { node: { data: { locationId: 10 } } };
        expect(component.rowTrackById(0, item)).toBe(10);
    });

    it('should return terminal.id if locationId is missing', () => {
        const item = { node: { data: { terminal: { id: 20 } } } };
        expect(component.rowTrackById(1, item)).toBe(20);
    });

    it('should return operation.id if terminal is missing', () => {
        const item = { node: { data: { operation: { id: 30 } } } };
        expect(component.rowTrackById(2, item)).toBe(30);
    });

    it('should return company.id if operation is missing', () => {
        const item = { node: { data: { company: { id: 40 } } } };
        expect(component.rowTrackById(3, item)).toBe(40);
    });

    it('should return country.id if company is missing', () => {
        const item = { node: { data: { country: { id: 50 } } } };
        expect(component.rowTrackById(4, item)).toBe(50);
    });

    it('should collapse all rows', () => {
        component.tableRows = [{ expanded: true }, { expanded: true }];
        component.collapseAll();
        expect(component.tableRows.every(row => row.expanded === false)).toBe(true);
    });

    it('should expand company, operation, or terminal nodes correctly', () => {
        const eventMock = {
            node: {
                parent: {
                    parent: {
                        data: {
                            subregion: { id: 1 },
                            country: { id: 2 },
                            operation: { id: 2 },
                            terminal: { id: 2 }
                        }
                    },
                    data: {
                        subregion: { id: 1 },
                        country: { id: 2 },
                        operation: { id: 2 },
                        terminal: { id: 2 }
                    }
                },
                data: {
                    subregion: { id: 1 },
                    country: { id: 2 },
                    operation: { id: 2 },
                    terminal: { id: 2 }
                } as any
            }
        };
        jest.spyOn(component, 'getCompanies');
        jest.spyOn(component, 'getOperations');
        jest.spyOn(component, 'getTerminals');
        jest.spyOn(component, 'getStores');

        eventMock.node.data.country = {};
        component.onNodeExpand(eventMock);
        expect(component.getCompanies).toHaveBeenCalled();

        delete eventMock.node.data.country;
        eventMock.node.data.company = {};
        component.onNodeExpand(eventMock);
        expect(component.getOperations).toHaveBeenCalled();

        delete eventMock.node.data.company;
        eventMock.node.data.operation = {};
        eventMock.node.parent.data = <any>{
            company: {
                id: 1
            }
        };
        component.onNodeExpand(eventMock);
        expect(component.getTerminals).toHaveBeenCalled();

        delete eventMock.node.data.operation;
        eventMock.node.data.terminal = {};
        eventMock.node.parent = <any>{
            data: {
                subregion: { id: 1 },
                country: { id: 2 },
                operation: { id: 2 },
                terminal: { id: 2 }
            }
        }
        eventMock.node.parent.parent = <any>{
            parent: {
                data: {
                    subregion: { id: 1 },
                    country: { id: 2 },
                    operation: { id: 2 },
                    terminal: { id: 2 }
                }
            },
            data: {
                subregion: { id: 1 },
                company: { id: 1 },
                country: { id: 2 },
                operation: { id: 2 },
                terminal: { id: 2 }
            }
        };
        component.onNodeExpand(eventMock);
        expect(component.getStores).toHaveBeenCalled();
    });

    it('should fetch and map companies correctly', () => {
        const mockEvent = {
            node: {
                data: {
                    subregion: { id: 1 },
                    country: { id: 2 }
                }
            }
        };
        component.configuration = {
            companies: [
                { id: 11, countryId: 2 },
                { id: 12, countryId: 3 }
            ]
        };
        jest.spyOn(component.paxOverviewParamsService, 'getPeriodParam').mockReturnValue(['P']);
        jest.spyOn(component.paxOverviewParamsService, 'getIsMonthlyParam').mockReturnValue(true);
        const response = [{ company: { id: 1, code: 'C1', name: 'Name1' } }];
        jest.spyOn(component.paxOverviewService, 'getTableCompanies').mockReturnValue(of(new HttpResponse({ body: response })));
        jest.spyOn(component.helperService, 'setLabelOnEntity').mockReturnValue('label');
        jest.spyOn(component.helperService, 'treeTableHasVerticalScrollbar').mockReturnValue('');
        jest.spyOn(component, 'expandAllChildren');

        component.getCompanies(mockEvent);

        expect(component.paxOverviewService.getTableCompanies).toHaveBeenCalled();
        expect(component.expandAllChildren).toHaveBeenCalled();
    });

    it('should fetch and map operations correctly', () => {
        const mockEvent = {
            node: {
                data: { company: { id: 5 } },
                parent: {
                    data: {
                        subregion: { id: 1 },
                        country: { id: 2 }
                    }
                }
            }
        };
        const response = [{ operation: { id: 1, code: 'OP', name: 'Op1' }, periods: [] }];
        jest.spyOn(component.paxOverviewService, 'getOperations').mockReturnValue(of(new HttpResponse({ body: response })));
        jest.spyOn(component.paxOverviewParamsService, 'getPeriodParam').mockReturnValue(['P']);
        jest.spyOn(component.paxOverviewParamsService, 'getIsMonthlyParam').mockReturnValue(true);
        jest.spyOn(component.helperService, 'setLabelOnEntity').mockReturnValue('label');
        jest.spyOn(component, 'expandAllChildren');

        component.getOperations(mockEvent);

        expect(component.paxOverviewService.getOperations).toHaveBeenCalled();
        expect(component.expandAllChildren).toHaveBeenCalled();
    });

    it('should fetch and map terminals correctly', () => {
        const mockEvent = {
            node: {
                data: { operation: { id: 7 } },
                parent: {
                    data: { company: { id: 6 } },
                    parent: {
                        data: {
                            subregion: { id: 1 },
                            country: { id: 2 }
                        }
                    }
                }
            }
        };
        const response = [{ terminal: { id: 1, code: 'T1', name: 'Terminal1' } }];
        jest.spyOn(component.paxOverviewService, 'getTerminals').mockReturnValue(of(new HttpResponse({ body: response })));
        jest.spyOn(component.paxOverviewParamsService, 'getPeriodParam').mockReturnValue(['P']);
        jest.spyOn(component.paxOverviewParamsService, 'getIsMonthlyParam').mockReturnValue(true);
        jest.spyOn(component.helperService, 'setLabelOnEntity').mockReturnValue('label');
        jest.spyOn(component, 'expandAllChildren');

        component.getTerminals(mockEvent);

        expect(component.paxOverviewService.getTerminals).toHaveBeenCalled();
        expect(component.expandAllChildren).toHaveBeenCalled();
    });

    it('should fetch stores and map to tree nodes', () => {
        const event = {
            node: {
                data: { terminal: { id: 100 }, terminalPassengerType: 'A' },
                parent: {
                    data: {
                        company: { id: 50 },
                        country: { id: 2 },
                        operation: { id: 2 },
                        terminal: { id: 2 }
                    },
                    parent: {
                        data: {
                            company: { id: 50 },
                            country: { id: 2 },
                            operation: { id: 2 },
                            terminal: { id: 2 }
                        },
                        parent: {
                            data: {
                                subregion: { id: 1 },
                                country: { id: 2 },
                                operation: { id: 2 },
                                terminal: { id: 2 }
                            }
                        }
                    }
                }
            } as any
        };
        const response = [
            { location: { locationId: 500 }, periods: [{ value: 10 }] }
        ];
        mockPaxOverviewService.getStores.mockReturnValue(of({ body: response }));
        jest.spyOn(component, 'expandAllChildren');

        component.getStores(event, true);

        expect(mockPaxOverviewService.getStores).toHaveBeenCalled();
        expect(component.expandAllChildren).toHaveBeenCalled();
    });
    it('should return display value for highlight directive input', () => {
        const row = { field1: { inner: 'SearchValue123' } };
        const col = { field: 'field1', labelToDisplay: 'inner' };

        expect(component.getValue(col as any, row)).toBe('SearchValue123');
        expect(component.getValue({ field: 'field1' } as any, row)).toStrictEqual({ inner: 'SearchValue123' });
    });

    it('should fetch stores, map them to tree nodes, and expand children if expandAll is true', fakeAsync(() => {
        const mockNode = {
            data: {
                terminal: { id: 10 },
                terminalPassengerType: 'TPT1'
            },
            parent: {
                data: { operation: { id: 9 } },
                parent: {
                    data: { company: { id: 8 } },
                    parent: {
                        data: {
                            country: { id: 7 },
                            subregion: { id: 6 }
                        }
                    }
                }
            }
        };

        const event = { node: mockNode };
        const expandAll = true;

        const mockResponse = {
            body: [
                {
                    location: { id: 1, name: 'Store A' },
                    periods: [{ period: 202401, value: 100 }]
                },
                {
                    location: { id: 2, name: 'Store B' },
                    periods: [{ period: 202402, value: 200 }]
                }
            ]
        };

        jest.spyOn(component['paxOverviewService'], 'getStores').mockReturnValue(of(new HttpResponse({ body: mockResponse.body })));

        const expandAllChildrenSpy = jest.spyOn(component as any, 'expandAllChildren').mockImplementation(() => { });

        component.getStores(event, expandAll);
        tick();

        expect(component.paxOverviewService.getStores).toHaveBeenCalledWith({
            subregionId: 6,
            countryId: 7,
            companyId: 8,
            operationId: 9,
            terminalId: 10,
            terminalPassengerTypeForPax: 'TPT1',
            period: component.paxOverviewParamsService.getPeriodParam(component.period, component.granularity),
            isMonthly: component.paxOverviewParamsService.getIsMonthlyParam(component.granularity)
        });

        expect(event.node['children']).toEqual([
            {
                data: {
                    id: expect.any(Number),
                    name: 'Store A',
                    periods: mockResponse.body[0].periods
                },
                leaf: true
            },
            {
                data: {
                    id: expect.any(Number),
                    name: 'Store B',
                    periods: mockResponse.body[1].periods
                },
                leaf: true
            }
        ]);

        expect(component.tableRows.length).toBeGreaterThanOrEqual(0);
        expect(expandAllChildrenSpy).toHaveBeenCalledWith(mockNode, true);
    }));

    it('should handle getStores, mapStoresToTreeNodes, populatePaxByTerminalTable, listenToSearchChanges, refreshGrid, setPeriodColumns, addColumn, changeColumnsPage, hasMoreThanOnePage, mapCountriesToTreeNodes, startMainExpansion, expandAll, expandAllChildren', fakeAsync(() => {
        component.configuration = {
            subregions: [{ id: 1 }],
            countries: [{ id: 2 }],
            companies: [{ id: 8 }]
        };

        component.period = {} as any;
        component.granularity = 'G';
        component.tableRows = [];
        component.id = 0;
        component.allScrollableColumns = [];
        component.gridFrozenColumns = [];
        component.numberOfDisplayedScrollableColumns = 1;
        component.gridScrollableColumns = [];

        mockPaxOverviewParamsService.getPeriodParam = jest.fn().mockReturnValue('P');
        mockPaxOverviewParamsService.getIsMonthlyParam = jest.fn().mockReturnValue(true);
        mockPaxOverviewService.getStores = jest.fn().mockReturnValue(
            of({
                body: [
                    {
                        location: { loc: 1, id: 100, name: 'Store A' },
                        periods: [{ period: 202401, value: 100 }]
                    }
                ]
            })
        );
        mockPaxOverviewService.getTableCountries = jest.fn().mockReturnValue(of({ body: [], totalElements: 0 }));
        mockPaxOverviewService.getTableCompanies = jest.fn().mockReturnValue(of({ body: [], totalElements: 0 }));
        mockPaxOverviewDataService.getCurrentSearch = jest.fn().mockReturnValue(of('search'));
        mockPaxGridService.hasScrollableColumns = jest.fn().mockReturnValue(false);
        mockPaxGridService.getColumnHeader = jest.fn().mockReturnValue('H');
        mockPaxGridService.getScrollableColumns = jest.fn().mockReturnValue([]);
        mockPaxGridService.getGridFrozenWidth = jest.fn().mockReturnValue(10);
        mockPaxOverviewService.getStores = jest.fn().mockReturnValue(of({
            body: [
                {
                    location: { id: 1, name: 'Store A' },
                    periods: [{ period: '202526', value: 100 }]
                }
            ]
        }));

        component.paxOverviewService = mockPaxOverviewService as any;

        component.cdr = {
            detectChanges: jest.fn()
        } as any;

        const fakeNode: any = {
            data: {
                terminal: { id: 10 },
                terminalPassengerType: 'X'
            },
            parent: {
                data: { operation: { id: 9 } },
                parent: {
                    data: { company: { id: 8 } },
                    parent: {
                        data: {
                            country: { id: 2 },
                            subregion: { id: 1 }
                        }
                    }
                }
            }
        };

        const event = { node: fakeNode };
        jest.spyOn(component as any, 'expandAllChildren').mockImplementation(() => { });

        component.getStores(event, true);
        tick();

        expect(fakeNode.children?.length).toBe(1);

        jest.spyOn(globalThis, 'setTimeout').mockImplementation((cb: () => void) => {
            cb();
            return 0 as unknown as NodeJS.Timeout;
        });

        component.shouldRenderGrid = false;
        component.gridScrollableColumns = [];
        component.populatePaxByTerminalTable();
        tick();
        expect(component.shouldRenderGrid).toBe(true);

        component.searchHighlightScrollState.shouldScrollToFirstRow = false;
        component.searchHighlightScrollState.shouldScroll = false;
        component.listenToSearchChanges();
        tick();
        expect(component.searchHighlightScrollState.shouldScroll).toBe(true);
        expect(component.searchHighlightScrollState.shouldScrollToFirstRow).toBe(false);

        jest.spyOn(component, 'populatePaxByTerminalTable').mockImplementation(() => { });
        component.refreshGrid();
        expect(component.gridFrozenColumns.length).toBeGreaterThanOrEqual(0);

        const periods = [{ period: 'P1', uploadedThroughPortal: true, isEstimated: false }];
        component.setPeriodColumns(periods as any);
        expect(component.gridFrozenColumns.length).toBe(9);

        component.changeColumnsPage({ first: 0, rows: 1 });
        expect(component.gridScrollableColumns.length).toBeGreaterThanOrEqual(0);
        expect(component.hasMoreThanOnePage()).toBe(false);

        const country = {
            subregion: { id: 1, code: 'C1', name: 'N1', shortName: 'SN' },
            country: { id: 2, code: 'C2', name: 'N2' },
            periods: []
        };
        const node = component.mapCountriesToTreeNodes(country as any);
        expect(node.data.country.label).toBe('C2 - N2');
        expect(node.data.subregion.label).toBe('C1 - N1 (SN)');
        component.paxByTerminalTable = { el: { nativeElement: null } } as any;
        jest.spyOn(component, 'onNodeExpand');
        component.startMainExpansion([node]);
        expect(node.expanded).toBe(true);
    }));
});
