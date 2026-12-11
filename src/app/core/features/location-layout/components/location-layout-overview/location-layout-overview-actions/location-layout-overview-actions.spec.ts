import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { DatePipe } from '@angular/common';
import { LocationLayoutOverviewActionsComponent } from './location-layout-overview-actions.component';
import { LocationLayoutOverviewService } from '../location-layout-overview.service';
import { LocationLayoutOverviewDataService } from '../location-layout-overview-data.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { SelectionService } from 'app/shared/services/selection.service';


jest.mock('file-saver', () => ({
    saveAs: jest.fn()
}));

describe('LocationLayoutOverviewActionsComponent', () => {

    let component: LocationLayoutOverviewActionsComponent;
    let fixture: ComponentFixture<LocationLayoutOverviewActionsComponent>;
    let dataServiceMock: any;
    let layoutServiceMock: any;
    let parsingServiceMock: any;
    const mockExportResponse = {
        body: new Blob(['test content'], { type: 'octet/stream' }),
        headers: {
            get: jest.fn().mockReturnValue('mock-file.xlsx')
        }

    };

    beforeEach(async () => {
        dataServiceMock = {
            getTableData: jest.fn()
        };

        layoutServiceMock = {
            export: jest.fn()
        };

        parsingServiceMock = {
            openParsingInProgressDialog: jest.fn().mockReturnValue({
                close: jest.fn()
            }),
            closeParsingInProgressDialog: jest.fn()
        };

        await TestBed.configureTestingModule({
            imports: [LocationLayoutOverviewActionsComponent],
            providers: [
                { provide: LocationLayoutOverviewDataService, useValue: dataServiceMock },
                { provide: LocationLayoutOverviewService, useValue: layoutServiceMock },
                { provide: ParsingInProgressService, useValue: parsingServiceMock },
                DatePipe,
                SelectionService
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationLayoutOverviewActionsComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should listen to export param changes on init', () => {
        const responseMock = {
            exportParams: { param1: 'value1' },
            gridHasRows: true
        };
        dataServiceMock.getTableData.mockReturnValue(of(responseMock));
        component.ngOnInit();

        expect(component.exportParams).toEqual(responseMock.exportParams);
        expect(component.gridHasRows).toBe(true);
    });

    it('should call exportExcel and save file', () => {
        const saveAsMock = require('file-saver').saveAs;
        component.unitOfMeasure = 'sqm';
        component.exportParams = { other: 'value' };
        const exportSubject = new Subject<any>();

        layoutServiceMock.export.mockReturnValue(exportSubject.asObservable());



        jest.spyOn(globalThis, 'open').mockImplementation(() => null);
        component.exportExcel();
        exportSubject.next(mockExportResponse);
        exportSubject.complete();

        expect(parsingServiceMock.openParsingInProgressDialog).toHaveBeenCalled();
        expect(layoutServiceMock.export).toHaveBeenCalledWith(expect.objectContaining({
            uom: 'sqm',
            period: expect.any(String)
        }));

        expect(saveAsMock).toHaveBeenCalled();
    });

    it('should call exportExcel and close dialog', () => {
        layoutServiceMock.export.mockReturnValue(throwError(() => new Error('Error')));

        component.exportExcel();

        expect(parsingServiceMock.closeParsingInProgressDialog).toHaveBeenCalled();
    });

});
