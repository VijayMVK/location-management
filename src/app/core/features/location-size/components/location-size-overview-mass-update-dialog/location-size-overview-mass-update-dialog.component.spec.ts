import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationSizeOverviewMassUpdateDialogComponent } from './location-size-overview-mass-update-dialog.component';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { DatePipe } from '@angular/common';
import { LocationSizeOverviewMassUpdateDialogService } from 'app/core/features/location-size/services/location-size-overview-mass-update-dialog.service';
import { LocationSizeOverviewDataService } from 'app/core/features/location-size/services/location-size-overview-data.service';
import { HelperService } from 'app/core/services/helper.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { of, throwError } from 'rxjs';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { DayjsDateAdapter, MAT_DAYJS_DATE_ADAPTER_OPTIONS } from 'app/core/components/dayjs-date-adapter/dayjs-date-adapter';
import { MAT_DATE_FORMATS, MAT_DATE_LOCALE, DateAdapter } from '@angular/material/core';
import { MONTH_YEAR_FORMAT } from 'app/shared/constants/datepicker-formats.constants';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { FILE_STATUS } from 'app/shared/constants/upload-file-status.constants';
import { getFirstDayOfMonth } from 'ngx-bootstrap/chronos';
import { HttpHeaders, HttpResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatButtonModule } from '@angular/material/button';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faDownload, faUpload } from '@fortawesome/free-solid-svg-icons';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import * as fileSaver from 'file-saver';
import { PreventUnwantedKeysDirective } from 'app/shared/directives/prevent-unwanted-keys.directive';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { LocationSizeDataMappingService } from 'app/core/features/location-size/services/location-size-data-mapping.service';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_URL_COMPANIES_BY_SUBREGION_SUMMARY } from 'app/core/features/location-size/services/location-size-overview-mass-update-dialog.service';

describe('LocationSizeOverviewMassUpdateDialogComponent', () => {
    let component: LocationSizeOverviewMassUpdateDialogComponent;
    let fixture: ComponentFixture<LocationSizeOverviewMassUpdateDialogComponent>;
    let mockDialogRef: jest.Mocked<MatDialogRef<LocationSizeOverviewMassUpdateDialogComponent>>;
    let mockLocationSizeOverviewMassUpdateDialogService: jest.Mocked<LocationSizeOverviewMassUpdateDialogService>;
    let mockLocationSizeOverviewDataService: jest.Mocked<LocationSizeOverviewDataService>;
    let mockHelperService: jest.Mocked<HelperService>;
    let mockParsingInProgressService: jest.Mocked<ParsingInProgressService>;
    let mockDatePipe: jest.Mocked<DatePipe>;
    let mockLocationManagementTrackByService: jest.Mocked<LocationManagementTrackByService>;

    beforeEach(async () => {
        mockDialogRef = {
            close: jest.fn()
        } as any;

        mockLocationSizeOverviewMassUpdateDialogService = {
            getSubregions: jest.fn().mockReturnValue(of({ body: [] })),
            getCompanies: jest.fn().mockReturnValue(of({ body: [] })),
            downloadTemplate: jest.fn().mockReturnValue(of({ body: new Blob() })),
            uploadTemplate: jest.fn().mockReturnValue(of({ body: 123 })),
            processUploadedFile: jest.fn().mockReturnValue(of({})),
            getFileStatus: jest.fn().mockReturnValue(of({ uploadFile: { fileStatus: { name: 'New' } } }))
        } as any;

        mockLocationSizeOverviewDataService = {
            setTableRowsRefresh: jest.fn(),
            setKpisRefresh: jest.fn()
        } as any;

        mockHelperService = {
            addLabelToElements: jest.fn(),
            addLabelAndSortByCode: jest.fn(),
            detectChanges: jest.fn()
        } as any;

        mockParsingInProgressService = {
            openParsingInProgressDialog: jest.fn()
        } as any;

        mockDatePipe = {
            transform: jest.fn()
        } as any;

        mockLocationManagementTrackByService = { trackById: jest.fn() } as any;

        await TestBed.configureTestingModule({
            imports: [
                FormsModule,
                MatDialogModule,
                NoopAnimationsModule,
                MatButtonModule,
                MatAutocompleteModule,
                MatFormFieldModule,
                FontAwesomeModule,
                MatInputModule,
                MatIconModule,
                MatTooltipModule,
                MatDatepickerModule,
                LocationSizeOverviewMassUpdateDialogComponent, PreventUnwantedKeysDirective
            ],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: MatDialogRef, useValue: mockDialogRef },
                { provide: MAT_DIALOG_DATA, useValue: { unitOfMeasure: 'm²' } },
                { provide: LocationSizeOverviewMassUpdateDialogService, useValue: mockLocationSizeOverviewMassUpdateDialogService },
                { provide: LocationSizeOverviewDataService, useValue: mockLocationSizeOverviewDataService },
                { provide: HelperService, useValue: mockHelperService },
                { provide: ParsingInProgressService, useValue: mockParsingInProgressService },
                { provide: DatePipe, useValue: mockDatePipe },
                { provide: LocationManagementTrackByService, useValue: mockLocationManagementTrackByService },
                { provide: DateAdapter, useClass: DayjsDateAdapter, deps: [MAT_DATE_LOCALE, MAT_DAYJS_DATE_ADAPTER_OPTIONS] },
                { provide: MAT_DATE_FORMATS, useValue: MONTH_YEAR_FORMAT },
                UnitConversionPipe,
                LocationSizeDataMappingService
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faDownload, faUpload);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationSizeOverviewMassUpdateDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize component properties on ngOnInit', () => {
        const today = new Date();
        jest.spyOn(component, 'getSubregions');
        component.ngOnInit();
        expect(component.currentPeriod).toEqual(getFirstDayOfMonth(new Date()));
        expect(component.oneYearInAdvance).toEqual(getFirstDayOfMonth(new Date(today.getFullYear() + 1, today.getMonth() + 1)));
        expect(component.unitOfMeasure).toEqual('m²');
    });

    it('should call getSubregions and update subregions on getSubregions', () => {
        const mockSubregions = [{ id: 1, code: '001', name: 'Subregion 1' }];
        mockHelperService.addLabelToElements.mockReturnValue(mockSubregions);
        mockLocationSizeOverviewMassUpdateDialogService.getSubregions.mockReturnValue(of(new HttpResponse({ body: mockSubregions })));
        component.getSubregions();
        expect(mockLocationSizeOverviewMassUpdateDialogService.getSubregions).toHaveBeenCalled();
        expect(component.subregions).toEqual(mockSubregions);
    });

    it('should download template and handle response', () => {
        const mockBlob = new Blob(['data'], { type: 'application/octet-stream' });
        const mockResponse = new HttpResponse({
            body: mockBlob,
            headers: new HttpHeaders({ 'filename': 'template.xlsx' })
        });
        component.selectedSubregion = { id: 1, shortName: 'UK' };
        component.selectedCompany = { id: 1, name: 'CP' };
        mockDatePipe.transform.mockReturnValue('01/01/2024');
        mockLocationSizeOverviewMassUpdateDialogService.downloadTemplate.mockReturnValue(of(mockResponse));
        jest.spyOn(globalThis, 'open');
        component.downloadTemplate();
        expect(mockLocationSizeOverviewMassUpdateDialogService.downloadTemplate).toHaveBeenCalled();
    });

    it('should download the template', () => {
        const fileSaverSpy = jest.spyOn(fileSaver, 'saveAs').mockImplementation(() => { });
        const mockBlob = new Blob();
        const mockFilename = 'template.xlsx';
        const mockResponse = { body: mockBlob, headers: { get: jest.fn().mockReturnValue(mockFilename) } };
        component.selectedPeriod = new Date();
        component.selectedSubregion = { id: 1, name: 'Test Subregion' } as any;
        component.selectedCompany = { id: 1, name: 'Test Company' } as any;
        mockLocationSizeOverviewMassUpdateDialogService.downloadTemplate.mockReturnValue(of(mockResponse));
        component.downloadTemplate();
        expect(mockLocationSizeOverviewMassUpdateDialogService.downloadTemplate).toHaveBeenCalled();
        expect(fileSaverSpy).toHaveBeenCalledWith(mockBlob, mockFilename);
    });

    it('should display error when download fails', () => {
        const errorsSpy = jest.spyOn(component, 'onError');
        jest.spyOn(mockLocationSizeOverviewMassUpdateDialogService, 'downloadTemplate').mockReturnValue(throwError(() => new Error('error')));
        component.selectedPeriod = new Date();
        component.selectedSubregion = { id: 1, name: 'Test Subregion' };
        component.selectedCompany = { id: 1, name: 'Test Company' };

        component.downloadTemplate();

        expect(errorsSpy).toHaveBeenCalled();
    });

    it('should upload the template', () => {
        const mockFile = new File(['file content'], 'test.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const mockEvent = { target: { files: [mockFile] } };
        const mockReader: Partial<FileReader> = {
            readAsDataURL: jest.fn(),
            result: 'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,filecontent'
        };
        jest.spyOn(globalThis as any, 'FileReader').mockImplementation(() => mockReader as FileReader);
        const onloadSpy = jest.fn();
        mockReader.onload = onloadSpy;
        component.selectedPeriod = new Date();
        component.selectedSubregion = { id: 1, name: 'Test Subregion' } as any;
        component.selectedCompany = { id: 1, name: 'Test Company' } as any;
        component.unitOfMeasure = 'm²';
        component.uploadTemplate(mockEvent);
        expect(mockReader.readAsDataURL).toHaveBeenCalledWith(mockFile);
    });

    it('should delete selectedSubregion if it is a string', () => {
        component.selectedSubregion = <any>'Subregion Name';
        component.onSubregionsBlur();
        expect(component.selectedSubregion).toBeUndefined();
    });

    it('should not delete selectedSubregion if it is an object', () => {
        const mockSubregion = { id: 1, name: 'Test Subregion' };
        component.selectedSubregion = mockSubregion;
        component.onSubregionsBlur();
        expect(component.selectedSubregion).toEqual(mockSubregion);
    });

    it('should delete selectedCompany if it is a string', () => {
        component.selectedCompany = <any>'Company Name';
        component.onCompaniesBlur();
        expect(component.selectedCompany).toBeUndefined();
    });

    it('should not delete selectedCompany if it is an object', () => {
        const mockCompany = { id: 1, name: 'Test Company' };
        component.selectedCompany = mockCompany;
        component.onCompaniesBlur();
        expect(component.selectedCompany).toEqual(mockCompany);
    });

    it('should process uploaded file', () => {
        component.fileId = 123;
        component.processUploadedFile();
        expect(mockLocationSizeOverviewMassUpdateDialogService.processUploadedFile).toHaveBeenCalledWith(123);
    });

    it('should get the status of uploaded file and update accordingly', () => {
        const mockResponse = {
            uploadFile: {
                fileStatus: {
                    name: 'New'
                }
            }
        };
        component.fileId = 123;
        mockLocationSizeOverviewMassUpdateDialogService.getFileStatus.mockReturnValue(of(mockResponse));
        component.getUploadedFileStatus();
        expect(mockLocationSizeOverviewMassUpdateDialogService.getFileStatus).toHaveBeenCalledWith(123);
        expect(component.fileSummary).toEqual(mockResponse);
        jest.useFakeTimers();
        component.getUploadedFileStatus();
        jest.advanceTimersByTime(10000);
        expect(mockLocationSizeOverviewMassUpdateDialogService.getFileStatus).toHaveBeenCalledTimes(3);
        jest.useRealTimers();
    });

    it('should close the dialog and refresh data if at least one file is successful', () => {
        component.atLeastOneSuccessfulFile = true;
        component.close();
        expect(mockLocationSizeOverviewDataService.setTableRowsRefresh).toHaveBeenCalled();
        expect(mockLocationSizeOverviewDataService.setKpisRefresh).toHaveBeenCalled();
        expect(mockDialogRef.close).toHaveBeenCalled();
    });

    it('should close the dialog without refreshing if no successful files', () => {
        component.atLeastOneSuccessfulFile = false;
        component.close();
        expect(mockLocationSizeOverviewDataService.setTableRowsRefresh).not.toHaveBeenCalled();
        expect(mockLocationSizeOverviewDataService.setKpisRefresh).not.toHaveBeenCalled();
        expect(mockDialogRef.close).toHaveBeenCalled();
    });

    it('should filter companies based on search query', () => {
        component.companies = [
            { label: 'Test Company A' } as any,
            { label: 'Test Company B' } as any
        ];

        const mockEvent = { target: { value: 'Test Company A' } };
        component.onCompaniesSearch(mockEvent);
        expect(component.visibleCompanies.length).toBe(1);
        expect(component.visibleCompanies[0].label).toBe('Test Company A');
    });

    it('should filter subregions based on search query', () => {
        component.subregions = [
            { label: 'Test Subregion A' } as any,
            { label: 'Test Subregion B' } as any
        ];
        const mockEvent = { target: { value: 'Test Subregion B' } };
        component.onSubregionsSearch(mockEvent);
        expect(component.visibleSubregions.length).toBe(1);
        expect(component.visibleSubregions[0].label).toBe('Test Subregion B');
    });

    it('should call close on the dialog when closing the dialog manually', () => {
        component.close();
        expect(mockDialogRef.close).toHaveBeenCalled();
    });

    it('should handle file status and closing dialog', () => {
        const mockFileStatusResponse = { uploadFile: { fileStatus: { name: FILE_STATUS.SUCCESS } } };
        mockLocationSizeOverviewMassUpdateDialogService.getFileStatus.mockReturnValue(of(mockFileStatusResponse));
        component.fileId = 123;
        component.getUploadedFileStatus();
        expect(mockLocationSizeOverviewMassUpdateDialogService.getFileStatus).toHaveBeenCalled();
        expect(component.doneParsing).toBe(true);
    });

    it('should refresh table rows and KPIs on close if at least one file is successful', () => {
        component.atLeastOneSuccessfulFile = true;
        component.close();
        expect(mockLocationSizeOverviewDataService.setTableRowsRefresh).toHaveBeenCalled();
        expect(mockLocationSizeOverviewDataService.setKpisRefresh).toHaveBeenCalled();
        expect(mockDialogRef.close).toHaveBeenCalled();
    });

    it('should extract base64 content from reader.result and upload template', () => {
        component.selectedSubregion = { id: 1 };
        component.selectedCompany = { id: 2 };
        component.selectedPeriod = new Date();
        component.unitOfMeasure = 'SQM';
        const fakeBase64 = 'data:text/plain;base64,ZmFrZS1maWxlLWNvbnRlbnQ=';
        const file = new Blob(['fake-content'], { type: 'text/plain' });
        Object.defineProperty(file, 'name', { value: 'test.txt' });
        const event = {
            target: {
                files: [file]
            }
        };
        const mockFileReader = {
            readAsDataURL: jest.fn(),
            onload: jest.fn(),
            result: fakeBase64
        };
        (globalThis as any).FileReader = jest.fn(() => mockFileReader);
        const uploadSpy = jest
            .spyOn(mockLocationSizeOverviewMassUpdateDialogService, 'uploadTemplate')
            .mockReturnValue(of(new HttpResponse({ body: 15 })));
        component.uploadTemplate(event);
        mockFileReader.onload();
        expect(uploadSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                subregionId: 1,
                companyId: 2,
                uom: 'SQM'
            }),
            expect.objectContaining({
                content: 'ZmFrZS1maWxlLWNvbnRlbnQ=',
                contentType: 'text/plain',
                fileName: 'test.txt'
            })
        );
    });

    describe('searchDisplayFn', () => {
        it('should return label when label is available', () => {
            const option = { label: 'Label', description: 'Desc', name: 'Name' };
            expect(component.searchDisplayFn(option)).toBe('Label');
        });

        it('should return description when label is not available', () => {
            const option = { description: 'Desc Only', name: 'Name' };
            expect(component.searchDisplayFn(option)).toBe('Desc Only');
        });

        it('should return name when label and description are not available', () => {
            const option = { name: 'Name Only' };
            expect(component.searchDisplayFn(option)).toBe('Name Only');
        });

        it('should return undefined when option is undefined', () => {
            expect(component.searchDisplayFn(undefined)).toBeUndefined();
        });

        it('should return undefined when option is null', () => {
            expect(component.searchDisplayFn(null)).toBeUndefined();
        });
    });
});

describe('LocationSizeOverviewMassUpdateDialogService URL integration', () => {
    let service: LocationSizeOverviewMassUpdateDialogService;
    let httpMock: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [LocationSizeOverviewMassUpdateDialogService, provideHttpClient(), provideHttpClientTesting()]
        });

        service = TestBed.inject(LocationSizeOverviewMassUpdateDialogService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should get companies by subregion using API URL constant', () => {
        const mockCompanies = [{ id: 1, code: '001', name: 'Company 1' }];
        let receivedCompanies;

        service.getCompanies({ subregionId: 1 }).subscribe(response => {
            receivedCompanies = response;
        });

        const req = httpMock.expectOne(
            request => request.url === API_URL_COMPANIES_BY_SUBREGION_SUMMARY && request.params.get('subregionId') === '1'
        );
        expect(req.request.method).toBe('GET');
        req.flush(mockCompanies);

        expect(receivedCompanies).toEqual(mockCompanies);
    });
});
