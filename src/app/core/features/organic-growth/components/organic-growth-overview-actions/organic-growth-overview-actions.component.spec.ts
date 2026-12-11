import {ComponentFixture, fakeAsync, TestBed, tick} from '@angular/core/testing';
import {OrganicGrowthOverviewActionsComponent} from './organic-growth-overview-actions.component';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {of, throwError} from 'rxjs';
import {MatDialogRef} from '@angular/material/dialog';
import {OrganicGrowthOverviewDataService} from '../../services/organic-growth-overview-data.service';
import {OrganicGrowthOverviewService} from '../../services/organic-growth-overview.service';
import {LocationManagementTrackByService} from 'app/core/features/location-management/services/location-management-track-by.service';
import {ParsingInProgressService} from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import {AlertService} from 'app/core/services/alert.service';
import {OrganicGrowthUtilsService} from '../../services/organic-growth-utils.service';
import {IOrganicGrowthPeriod} from 'app/core/features/organic-growth/models/organic-growth.model';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import {MatTooltipModule} from '@angular/material/tooltip';
import {DatePipe} from '@angular/common';
import {BrowserAnimationsModule} from '@angular/platform-browser/animations';
import { PeriodPipe } from 'app/core/features/organic-growth/pipes/organic-growth-period.pipe';
import { SelectionService } from 'app/shared/services/selection.service';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faDownload } from '@fortawesome/free-solid-svg-icons';

describe('OrganicGrowthOverviewActionsComponent', () => {
    let component: OrganicGrowthOverviewActionsComponent;
    let fixture: ComponentFixture<OrganicGrowthOverviewActionsComponent>;

    let dataServiceMock: any;
    let overviewServiceMock: any;
    let parsingDialogServiceMock: any;
    let alertServiceMock: any;
    let utilsServiceMock: any;
    let parsingInProgressServiceMock: any;
    const mockPeriods: IOrganicGrowthPeriod[] = [
        { id: 1, period: 202401 },
        { id: 2, period: 202402 },
        { id: 3, period: 202403 }
    ];

    const mockDialogRef = { close: jest.fn() };
    const mockFileReader = {
        onLoad: jest.fn()
    };

    parsingInProgressServiceMock = {
        openParsingInProgressDialog: jest.fn(),
        closeParsingInProgressDialog: jest.fn()
    };

    beforeEach(async () => {
        dataServiceMock = {
            setCurrentFilterType: jest.fn(),
            setCurrentPeriod: jest.fn(),
            getRefreshedPeriod: jest.fn().mockReturnValue(of(123)),
            getTableData: jest.fn().mockReturnValue(of({ exportParams: {}, ids: [1, 2] })),
        };

        overviewServiceMock = {
            getPeriods: jest.fn().mockReturnValue(of([{ id: 1 }, { id: 2 }])),
            getFilterTypes: jest.fn().mockReturnValue(of({ body: [{ id: 5, name: 'All Locations' }] })),
            exportExcel: jest.fn().mockReturnValue(of({ body: new Blob(), headers: new Map([['filename', 'test.xlsx']]) })),
        };

        parsingDialogServiceMock = {
            openParsingInProgressDialog: jest.fn().mockReturnValue(mockDialogRef),
        };

        alertServiceMock = {
            error: jest.fn(),
            get: jest.fn(() => [])
        };

        utilsServiceMock = {
            sortPeriods: jest.fn(periods => periods),
            getDefaultPeriod: jest.fn((periods, periodId) =>
                periodId ? periods?.find((period: IOrganicGrowthPeriod) => period?.id === periodId) : periods?.[0]
            ),
        };

        await TestBed.configureTestingModule({
            imports: [OrganicGrowthOverviewActionsComponent, PeriodPipe, BrowserAnimationsModule, ReactiveFormsModule, MatSelectModule, MatFormFieldModule, MatTooltipModule, FontAwesomeModule],
            providers: [
                DatePipe,
                { provide: OrganicGrowthOverviewDataService, useValue: dataServiceMock },
                { provide: OrganicGrowthOverviewService, useValue: overviewServiceMock },
                { provide: ParsingInProgressService, useValue: parsingDialogServiceMock },
                { provide: AlertService, useValue: alertServiceMock },
                { provide: OrganicGrowthUtilsService, useValue: utilsServiceMock },
                { provide: LocationManagementTrackByService, useValue: { trackById: jest.fn() } },
                { provide: MatDialogRef, useValue: mockDialogRef },
                { provide: FileReader, useValue: mockFileReader },
                { provide: ParsingInProgressService, useValue: parsingInProgressServiceMock},
                SelectionService
            ]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faDownload);

        fixture = TestBed.createComponent(OrganicGrowthOverviewActionsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should instantiate controls', () => {
        component['instantiateControls']();
        expect(component.filterTypeControl).toBeDefined();
        expect(component.selectedPeriodControl).toBeDefined();
    });

    it('should call setCurrentFilterType on filterTypeControl change', () => {
        component.filterTypeControl.setValue(5);
        expect(dataServiceMock.setCurrentFilterType).toHaveBeenCalledWith(5);
    });

    it('should call setCurrentPeriod on selectedPeriodControl change', () => {
        const period: IOrganicGrowthPeriod = { id: 1 } as any;
        component.selectedPeriodControl.setValue(period);
        expect(dataServiceMock.setCurrentPeriod).toHaveBeenCalledWith(period);
    });

    it('should clear selected rows when the period changes', () => {
        const selectionService = TestBed.inject(SelectionService);
        selectionService.selectedIds = [1, 2];
        selectionService.allSelectedOnPage = true;

        component.selectedPeriodControl.setValue({ id: 2 } as IOrganicGrowthPeriod);

        expect(selectionService.selectedIds).toEqual([]);
        expect(selectionService.allSelectedOnPage).toBe(false);
    });

    it('should refresh periods on getRefreshedPeriod emit', () => {
        const spy = jest.spyOn(component as any, 'getOGPeriods');
        component.listenToPeriodRefreshChanges();
        expect(spy).toHaveBeenCalledWith(123);
    });

    it('should update requestParam on table data change', () => {
        component.listenToExportParamsChange();
        expect(component.requestParam).toEqual({ exportParams: {}, ids: [1, 2] });
    });

    it('should handle export error and show alert', fakeAsync(async () => {
        const mockError = {
            error: { text: jest.fn().mockResolvedValue('Export failed') }
        };
        overviewServiceMock.exportExcel.mockReturnValueOnce(throwError(() => mockError));
        component.requestParam = {
            exportParams: {
                exportParams: undefined
            }
        };
        const alertSpy = jest.spyOn(component['alertService'], 'error');
        component.exportExcel();
        tick();
        await Promise.resolve();
        expect(alertSpy).toHaveBeenCalledWith('Export failed', null, null);
    }));

    it('should show error message in alert', () => {
        component.displayAlertByReaderText('Some error');
        expect(alertServiceMock.error).toHaveBeenCalledWith('Some error', null, null);
    });

    it('should get filter types and set default value', () => {
        component['getFilterTypeOptions']();
        expect(component.filterTypes).toEqual([{ id: 5, name: 'All Locations' }]);
        expect(component.filterTypeControl.value).toBe(5);
    });

    it('should get periods and set selected period (default)', () => {
        component['getOGPeriods']();
        expect(component.periods.length).toBeGreaterThan(0);
        expect(utilsServiceMock.getDefaultPeriod).toHaveBeenCalledWith(component.periods, undefined);
        expect(component.selectedPeriodControl.value).toEqual({ id: 1 });
    });

    it('should fetch periods and set default period with provided periodId', () => {
        const sortedPeriods = [...mockPeriods].sort((a, b) => b.id - a.id);
        jest.spyOn(overviewServiceMock, 'getPeriods').mockReturnValue(of(mockPeriods));
        (component as any).organicGrowthUtilsService = {
            sortPeriods: jest.fn().mockReturnValue(sortedPeriods),
            getDefaultPeriod: jest.fn().mockReturnValue(sortedPeriods[1])
        };
        component.selectedPeriodControl = new FormControl();
        const setDefaultSpy = jest.spyOn((component as any), 'setDefaultPeriod');
        (component as any).getOGPeriods(2);
        expect(overviewServiceMock.getPeriods).toHaveBeenCalled();
        expect(component['organicGrowthUtilsService'].sortPeriods).toHaveBeenCalledWith(mockPeriods);
        expect(component.periods).toEqual(sortedPeriods);
        expect(setDefaultSpy).toHaveBeenCalledWith(2);
    });

    it('should set default period via getDefaultPeriod when periodId is provided', () => {
        const mockPeriod: IOrganicGrowthPeriod[] = [
            { id: 1, period: 202401 },
            { id: 2, period: 202402 }
        ];
        component.periods = mockPeriod;
        component.selectedPeriodControl = new FormControl();
        utilsServiceMock.getDefaultPeriod.mockReturnValue(mockPeriod[1]);
        (component as any).setDefaultPeriod(2);
        expect(utilsServiceMock.getDefaultPeriod).toHaveBeenCalledWith(mockPeriod, 2);
        expect(component.selectedPeriodControl.value).toEqual(mockPeriod[1]);
    });

    it('should set default period via getDefaultPeriod when no periodId is provided', () => {
        const sorted = [...mockPeriods].sort((a, b) => b.id - a.id);
        component.periods = sorted;
        component.selectedPeriodControl = new FormControl();
        utilsServiceMock.getDefaultPeriod.mockReturnValue(sorted[1]);
        (component as any).setDefaultPeriod();
        expect(utilsServiceMock.getDefaultPeriod).toHaveBeenCalledWith(sorted, undefined);
        expect(component.selectedPeriodControl.value).toEqual(sorted[1]);
    });
});
