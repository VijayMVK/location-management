import { TestBed, ComponentFixture } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';
import { CitiesActionsComponent } from './cities-actions.component';
import { CitiesService } from '../../services/cities.service';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpHeaders, HttpResponse, provideHttpClient } from '@angular/common/http';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { CitiesDataService } from '../../services/cities-data.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import * as FileSaver from 'file-saver';
import { CitiesLockService } from 'app/core/features/configuration/cities/services/cities-lock.service';
import { SelectionService } from 'app/shared/services/selection.service';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faPlus, faDownload } from '@fortawesome/free-solid-svg-icons';

describe('CitiesActionsComponent', () => {
    let component: CitiesActionsComponent;
    let fixture: ComponentFixture<CitiesActionsComponent>;
    let citiesDataService: CitiesDataService;
    let citiesService: CitiesService;
    let parsingInProgressService: ParsingInProgressService;
    let citiesLockService: CitiesLockService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ReactiveFormsModule, CitiesActionsComponent, FontAwesomeModule],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                CitiesDataService,
                provideHttpClient(), provideHttpClientTesting(),
                CitiesService,
                ParsingInProgressService,
                {
                    provide: MatDialogRef,
                    useValue: { close: jest.fn() },
                },
                CitiesLockService,
                SelectionService
            ],
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faPlus, faDownload);

        citiesDataService = TestBed.inject(CitiesDataService);
        citiesService = TestBed.inject(CitiesService);
        parsingInProgressService = TestBed.inject(ParsingInProgressService);
        citiesLockService = TestBed.inject(CitiesLockService);

        fixture = TestBed.createComponent(CitiesActionsComponent);
        component = fixture.componentInstance;
        component.exportParams = {
            otherParam: 'test',
        };
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call openAddEditDialog when openAddEditDialog is called', () => {
        const openDialogSpy = jest.spyOn(citiesLockService, 'openAddEditDialog');
        component.openAddEditDialog();
        expect(openDialogSpy).toHaveBeenCalled();
    });

    it('should update exportParams and gridHasRows from citiesDataService.getTableData', () => {
        const responseMock = { exportParams: { a: 1 }, gridHasRows: true };
        jest.spyOn(citiesDataService, 'getTableData').mockReturnValue(of(responseMock));

        component.listenToExportParamsChange();

        expect(component.exportParams).toEqual(responseMock.exportParams);
        expect(component.gridHasRows).toBe(true);
    });

    it('should call parsingInProgressService.openParsingInProgressDialog in displayParsingInProgressDialog', () => {
        jest.spyOn(parsingInProgressService, 'openParsingInProgressDialog');
        component.exportExcel()
        expect(parsingInProgressService.openParsingInProgressDialog).toHaveBeenCalled();
    });

    it('should export Excel', () => {
        const mockBlobData = new Blob(['mock content'], { type: 'octet/stream' });

        const mockHeaders = new HttpHeaders({
            filename: 'test-file.xlsx',
        });

        const mockHttpResponse = new HttpResponse<Blob>({
            body: mockBlobData,
            headers: mockHeaders,
            status: 200,
            statusText: 'OK',
            url: 'test-url',
        });

        jest.spyOn(citiesService, 'exportExcel').mockReturnValue(of(mockHttpResponse));
        const saveAsSpy = jest.spyOn(FileSaver, 'saveAs');
        saveAsSpy.mockReturnValue('blob://test-url');
        const openSpy = jest.spyOn(globalThis, 'open').mockImplementation(() => null);
        component.exportExcel();

        expect(citiesService.exportExcel).toHaveBeenCalledWith({ otherParam: 'test', ids: []});
        expect(saveAsSpy).toHaveBeenCalledWith(mockBlobData, 'test-file.xlsx');
        expect(openSpy).toHaveBeenCalled();
    });
});















