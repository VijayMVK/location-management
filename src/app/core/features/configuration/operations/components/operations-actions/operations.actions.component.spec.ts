import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { MatMenuModule } from "@angular/material/menu";
import { of } from "rxjs";
import { HttpHeaders, HttpResponse, provideHttpClient } from "@angular/common/http";
import { OperationsActionsComponent } from "./operations-actions.component";
import { OperationsDataService } from "../../services/operations-data.service";
import { OperationsService } from "../../services/operations.service";
import { SelectionService } from "app/shared/services/selection.service";
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faDownload, faFileExcel, faPlus } from '@fortawesome/free-solid-svg-icons';
import { ActivatedRoute } from '@angular/router';

describe('Operations Actions', () => {
    let component: OperationsActionsComponent;
    let fixture: ComponentFixture<OperationsActionsComponent>;
    let operationsDataService: OperationsDataService;
    let operationsService: OperationsService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [OperationsActionsComponent, MatMenuModule, FontAwesomeModule],
            providers: [
                provideHttpClient(), 
                provideHttpClientTesting(), 
                SelectionService,
                OperationsDataService,
                OperationsService,
                { provide: ActivatedRoute, useValue: { params: of({}) } }
            ]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faPlus, faDownload, faFileExcel);

        fixture = TestBed.createComponent(OperationsActionsComponent);
        component = fixture.componentInstance;

        operationsDataService = TestBed.inject(OperationsDataService);
        operationsService = TestBed.inject(OperationsService);

        fixture.detectChanges();
    });

    it('should instantiate the component', () => {
        expect(component).toBeTruthy();
    });

    it('should listen to export params change on init', () => {
        const getTableDataSpy: jest.SpyInstance = jest.spyOn(operationsDataService, 'getTableData');

        component.ngOnInit();

        expect(getTableDataSpy).toHaveBeenCalled();
    });

    it('should update export params on receiving table data', () => {
        jest.spyOn(operationsDataService, 'getTableData').mockReturnValue(of({
            exportParams: { size: 20 },
            gridHasRows: true
        }));

        component.ngOnInit();

        expect(component.exportParams).toEqual({ size: 20 });
        expect(component.gridHasRows).toBe(true);
    });

    it('exportExcelOperations should close the dialog', () => {
        component.exportParams = {};
        const openDownloadDialog: jest.SpyInstance = jest.spyOn(globalThis, 'open');
        globalThis.URL.createObjectURL = jest.fn();
        const resp = of(new HttpResponse({
            headers: new HttpHeaders({ fileName: 'fileName' }),
            body: new Blob()
        })
        );
        jest.spyOn(operationsService, 'exportExcelOperations').mockReturnValue(resp);

        component.exportExcelOperations();

        expect(openDownloadDialog).toHaveBeenCalled();
    });

    it('exportExcelOperationsTransitLocations should close the dialog', () => {
        component.exportParams = {};
        const openDownloadDialog: jest.SpyInstance = jest.spyOn(globalThis, 'open');
        globalThis.URL.createObjectURL = jest.fn();
        const resp = of(new HttpResponse({
            headers: new HttpHeaders({ fileName: 'fileName' }),
            body: new Blob()
        })
        );
        jest.spyOn(operationsService, 'exportExcelOperationsTransitLocations').mockReturnValue(resp);

        component.exportExcelOperationsTransitLocations();

        expect(openDownloadDialog).toHaveBeenCalled();
    });
});














