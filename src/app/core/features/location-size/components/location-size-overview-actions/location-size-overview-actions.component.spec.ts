import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { of, Subject } from 'rxjs';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { DayjsDateAdapter, MAT_DAYJS_DATE_ADAPTER_OPTIONS } from 'app/core/components/dayjs-date-adapter/dayjs-date-adapter';
import { LocationSizeOverviewActionsComponent } from './location-size-overview-actions.component';
import { LocationSizeOverviewDataService } from 'app/core/features/location-size/services/location-size-overview-data.service';
import { LocationSizeOverviewService } from 'app/core/features/location-size/services/location-size-overview.service';
import { LocationSizeSpecificFiltersService } from 'app/core/features/location-size/services/location-size-specific-filters.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { LocationSizeIncludePaxDialogComponent } from './location-size-include-pax-dialog/location-size-include-pax-dialog.component';
import { LocationSizeOverviewMassUpdateDialogComponent } from '../location-size-overview-mass-update-dialog/location-size-overview-mass-update-dialog.component';
import { ParsingInProgressDialogComponent } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress-dialog.component';
import { MONTH_YEAR_FORMAT } from 'app/shared/constants/datepicker-formats.constants';
import { Router } from '@angular/router';
import { MatDatepicker, MatDatepickerModule } from '@angular/material/datepicker';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { MatMenuModule } from '@angular/material/menu';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faDownload, faPlus, faFileExcel } from '@fortawesome/free-solid-svg-icons';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { SelectionService } from 'app/shared/services/selection.service';
import { AccountService } from 'app/core/services/account.service';
import { LocationSizeDataMappingService } from 'app/core/features/location-size/services/location-size-data-mapping.service';
import { HelperService } from 'app/core/services/helper.service';
import { LocationSizePermissionsService } from 'app/core/features/location-size/services/location-size-permissions.service';
import * as focusUtil from 'app/shared/utils/focus.util';

jest.mock('file-saver', () => ({
    saveAs: jest.fn()
}));

describe('LocationSizeOverviewActionsComponent', () => {
    let component: LocationSizeOverviewActionsComponent;
    let fixture: ComponentFixture<LocationSizeOverviewActionsComponent>;
    let windowOpenSpy: jest.SpyInstance;
    let locationSizeOverviewDataService: LocationSizeOverviewDataService;
    let locationSizeOverviewService: LocationSizeOverviewService;
    let locationSizeSpecificFiltersService: LocationSizeSpecificFiltersService;
    let parsingInProgressService: ParsingInProgressService;
    let dialog: MatDialog;
    let router: Router;
    let mockDialogRef: MatDialogRef<ParsingInProgressDialogComponent>;

    beforeEach(() => {
        jest.spyOn(focusUtil, 'blurActiveElementDeferred').mockImplementation(callback => callback());
        windowOpenSpy = jest.spyOn(window, 'open').mockImplementation(() => null);

        mockDialogRef = {
            afterClosed: jest.fn(() => of({})),
            close: jest.fn()
        } as unknown as MatDialogRef<ParsingInProgressDialogComponent>;

        TestBed.configureTestingModule({
            imports: [
                LocationSizeOverviewActionsComponent,
                MatMenuModule,
                MatTooltipModule,
                NoopAnimationsModule,
                MatDatepickerModule,
                MatFormFieldModule,
                FormsModule,
                MatInputModule,
                FontAwesomeModule
            ],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                provideHttpClient(), provideHttpClientTesting(),
                { provide: DateAdapter, useClass: DayjsDateAdapter },
                { provide: MAT_DATE_FORMATS, useValue: MONTH_YEAR_FORMAT },
                { provide: MAT_DATE_LOCALE, useValue: 'en-US' },
                { provide: MAT_DAYJS_DATE_ADAPTER_OPTIONS, useValue: { useUtc: true } },
                {
                    provide: MatDialog,
                    useValue: {
                        open: jest.fn().mockReturnValue(mockDialogRef)
                    }
                },
                { provide: LocationSizeOverviewDataService, useValue: { getExportDataSubject: jest.fn(() => new Subject()), setSelectedPeriod: jest.fn((param: any) => new Subject()) } },
                {
                    provide: LocationSizeOverviewService,
                    useValue: {
                        exportExcel: jest.fn(() => of(new Blob(['test'], { type: 'octet/stream' })))
                    }
                },
                { provide: LocationSizeSpecificFiltersService, useValue: { addSpecificFilters: jest.fn(() => ({ filter: 'test' })) } },
                { provide: AccountService, useValue: { hasAnyAuthority: jest.fn(() => true), hasAuthority: jest.fn(() => true), hasRole: jest.fn(() => true) } },
                { provide: ParsingInProgressService, useValue: { openParsingInProgressDialog: jest.fn(() => mockDialogRef) } },
                { provide: Router, useValue: { getCurrentNavigation: jest.fn(() => ({ extras: { state: { period: new Date() } } })) } },
                UnitConversionPipe,
                SelectionService,
                LocationSizeDataMappingService,
                LocationSizePermissionsService,
                { provide: HelperService, useValue: { setLabelOnEntity: jest.fn(), detectChanges: jest.fn(), triggerSnackBar: jest.fn(), sort: jest.fn() } }
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faDownload, faPlus, faFileExcel);
        fixture = TestBed.createComponent(LocationSizeOverviewActionsComponent);
        component = fixture.componentInstance;
        parsingInProgressService = TestBed.inject(ParsingInProgressService);
        dialog = TestBed.inject(MatDialog);
        locationSizeOverviewService = TestBed.inject(LocationSizeOverviewService);

        fixture.detectChanges();
    });

    afterEach(() => {
        windowOpenSpy.mockRestore();
        jest.clearAllMocks();
    });

    it('should initialize correctly', () => {
        expect(component).toBeTruthy();
    });

    it('should open LocationSizeIncludePaxDialogComponent and handle response', () => {
        const mockDialogRef = {
            afterClosed: jest.fn(() => of('Pax Included')),
            close: jest.fn()
        } as unknown as MatDialogRef<LocationSizeIncludePaxDialogComponent>;

        (dialog.open as jest.Mock).mockReturnValue(mockDialogRef);
        component.exportParams = { filtersEnabled: false };
        component.exportExcel(false);
        expect(parsingInProgressService.openParsingInProgressDialog).toHaveBeenCalled();
    });

    it('should call exportExcel and process the response', () => {
        component.exportParams = { filtersEnabled: true };
        component.exportExcel(true);
        expect(parsingInProgressService.openParsingInProgressDialog).toHaveBeenCalled();
    });

    it('should update selectedPeriod and close datepicker', () => {
        const mockDatepicker = {
            close: jest.fn()
        } as unknown as MatDatepicker<Date>;

        const date = {
            $d: new Date()
        };
        component.updateModel(date, mockDatepicker);

        expect(mockDatepicker.close).toHaveBeenCalled();
    });

    it('should open LocationSizeOverviewMassUpdateDialogComponent', () => {
        component.openMassUpdateDialog();

        expect(dialog.open).toHaveBeenCalledWith(LocationSizeOverviewMassUpdateDialogComponent, expect.objectContaining({
            panelClass: 'update-dialog-panel',
            width: component.dialogWidth,
            disableClose: true,
            data: { unitOfMeasure: component.unitOfMeasure },
            autoFocus: false,
            restoreFocus: false,
            viewContainerRef: expect.anything(),
            injector: expect.anything()
        }));
    });

    describe('launchExport', () => {
        it('should not filter any params if filtersEnabled is true', () => {
            const mockParams = {
                filtersEnabled: true,
                ids: [1, 2],
                regionIds: [1],
                country: 'US'
            };
            const responseBlob = new Blob(['excelData'], { type: 'octet/stream' });
            const mockResp = {
                body: responseBlob,
                headers: {
                    get: jest.fn(() => 'filename.xlsx')
                }
            };
            const fileSaver = require('file-saver');
            const saveAsSpy = jest.spyOn(fileSaver, 'saveAs');
            jest.spyOn(locationSizeOverviewService, 'exportExcel').mockReturnValue(of(mockResp));
            component['launchExport'](mockParams, fileSaver);
            expect(mockParams.ids).toBeDefined();
            expect(saveAsSpy).toHaveBeenCalledWith(expect.any(Blob), 'filename.xlsx');
        });

        it('should filter out ids and filterFields when filtersEnabled is false', () => {
            const mockParams = {
                filtersEnabled: false,
                ids: [123],
                regionIds: [2],
                country: 'US',
                localShopCode: 'ABC123',
                uom: 'SQM',
                sort: ['id,desc']
            };
            const expectedRemainingKeys = ['filtersEnabled', 'uom', 'sort'];
            const responseBlob = new Blob(['excelData'], { type: 'octet/stream' });
            const mockResp = {
                body: responseBlob,
                headers: {
                    get: jest.fn(() => 'filename.xlsx')
                }
            };
            const fileSaver = require('file-saver');
            const saveAsSpy = jest.spyOn(fileSaver, 'saveAs');

            jest.spyOn(locationSizeOverviewService, 'exportExcel').mockReturnValue(of(mockResp));
            component['launchExport'](mockParams, fileSaver);
            const remainingKeys = Object.keys(mockParams);
            expect(remainingKeys).toEqual(expect.arrayContaining(expectedRemainingKeys));
            expect(remainingKeys).not.toContain('ids');
            expect(remainingKeys).not.toContain('regionIds');
            expect(remainingKeys).not.toContain('localShopCode');
            expect(saveAsSpy).toHaveBeenCalled();
        });
    });
});
