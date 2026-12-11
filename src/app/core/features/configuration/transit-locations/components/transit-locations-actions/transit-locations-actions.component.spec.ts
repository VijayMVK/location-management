import { ComponentFixture, TestBed } from "@angular/core/testing";
import { TransitLocationsActionsComponent } from "./transit-locations-actions.component";
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { MatMenuModule } from "@angular/material/menu";
import { TransitLocationsDataService } from "../../services/transit-locations-data.service";
import { of } from "rxjs";
import { TransitLocationsService } from "../../services/transit-locations.service";
import { HttpHeaders, HttpResponse, provideHttpClient } from "@angular/common/http";
import { SelectionService } from "app/shared/services/selection.service";
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faDownload, faFileExcel, faPlus } from '@fortawesome/free-solid-svg-icons';
import { ActivatedRoute } from '@angular/router';

describe('Transit Locations Actions', () => {
    let component: TransitLocationsActionsComponent;
    let fixture: ComponentFixture<TransitLocationsActionsComponent>;
    let transitLocationConfigurationDataService: TransitLocationsDataService;
    let transitLocationConfigurationService: TransitLocationsService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [MatMenuModule, TransitLocationsActionsComponent, FontAwesomeModule],
            providers: [
                provideHttpClient(), 
                provideHttpClientTesting(), 
                SelectionService,
                TransitLocationsDataService,
                TransitLocationsService,
                { provide: ActivatedRoute, useValue: { params: of({}) } }
            ]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faPlus, faDownload, faFileExcel);

        fixture = TestBed.createComponent(TransitLocationsActionsComponent);
        component = fixture.componentInstance;

        transitLocationConfigurationDataService = TestBed.inject(TransitLocationsDataService);
        transitLocationConfigurationService = TestBed.inject(TransitLocationsService);

        fixture.detectChanges();
    });

    it('should instantiate the component', () => {
        expect(component).toBeTruthy();
    });

    it('should listen to export params change on init', () => {
        const getTableDataSpy: jest.SpyInstance = jest.spyOn(transitLocationConfigurationDataService, 'getTableData');

        component.ngOnInit();

        expect(getTableDataSpy).toHaveBeenCalled();
    });

    it('should update export params on receiving table data', () => {
        jest.spyOn(transitLocationConfigurationDataService, 'getTableData').mockReturnValue(of({
            exportParams: { size: 20 },
            gridHasRows: true
        }));

        component.ngOnInit();

        expect(component.exportParams).toEqual({ size: 20 });
        expect(component.gridHasRows).toBe(true);
    });

    it('exportTransitLocations should close the dialog', () => {
        component.exportParams = {};
        const openDownloadDialog: jest.SpyInstance = jest.spyOn(globalThis, 'open');
        globalThis.URL.createObjectURL = jest.fn();
        const resp = of(new HttpResponse({
            headers: new HttpHeaders({ fileName: 'fileName' }),
            body: 'content'
        })
        );
        jest.spyOn(transitLocationConfigurationService, 'exportExcelTransitLocations').mockReturnValue(resp);

        component.exportTransitLocations();

        expect(openDownloadDialog).toHaveBeenCalled();
    });

    it('exportTransitLocationsTerminals should close the dialog', () => {
        component.exportParams = {};
        const openDownloadDialog: jest.SpyInstance = jest.spyOn(globalThis, 'open');
        globalThis.URL.createObjectURL = jest.fn();
        const resp = of(new HttpResponse({
            headers: new HttpHeaders({ fileName: 'fileName' }),
            body: 'content'
        })
        );
        jest.spyOn(transitLocationConfigurationService, 'exportExcelTransitLocationsAndTerminals').mockReturnValue(resp);

        component.exportTransitLocationsTerminals();

        expect(openDownloadDialog).toHaveBeenCalled();
    });
});














