import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { MatMenuModule } from "@angular/material/menu";
import { of } from "rxjs";
import { HttpHeaders, HttpResponse, provideHttpClient } from "@angular/common/http";
import { BackOfficeActionsComponent } from "./back-office-actions.component";
import { BackOfficeDataService } from "../../services/back-office-data.service";
import { BackOfficeService } from "../../services/back-office.service";
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faDownload, faPlus } from '@fortawesome/free-solid-svg-icons';
import { ActivatedRoute } from '@angular/router';

describe('BackOffice Actions', () => {
    let component: BackOfficeActionsComponent;
    let fixture: ComponentFixture<BackOfficeActionsComponent>;
    let backOfficeDataService: BackOfficeDataService;
    let backOfficeService: BackOfficeService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [ BackOfficeActionsComponent, MatMenuModule, FontAwesomeModule],
            providers:[
                provideHttpClient(), 
                provideHttpClientTesting(),
                BackOfficeDataService,
                BackOfficeService,
                { provide: ActivatedRoute, useValue: { params: of({}) } }
            ]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faPlus, faDownload);

        fixture = TestBed.createComponent(BackOfficeActionsComponent);
        component = fixture.componentInstance;

        backOfficeDataService = TestBed.inject(BackOfficeDataService);
        backOfficeService = TestBed.inject(BackOfficeService);

        fixture.detectChanges();
    });

    it('should instantiate the component', () => {
        expect(component).toBeTruthy();
    });

    it('should listen to export params change on init', () => {
        const getTableDataSpy: jest.SpyInstance = jest.spyOn(backOfficeDataService, 'getTableData');

        component.ngOnInit();

        expect(getTableDataSpy).toHaveBeenCalled();
    });

    it('should update export params on receiving table data', () => {
        jest.spyOn(backOfficeDataService, 'getTableData').mockReturnValue(of({
            exportParams: {size: 20},
            gridHasRows: true
        }));

        component.ngOnInit();

        expect(component.exportParams).toEqual({size: 20});
        expect(component.gridHasRows).toBe(true);
    });

    it('exportExcel should close the dialog',() => {
        const openDownloadDialog: jest.SpyInstance = jest.spyOn(globalThis, 'open');
        globalThis.URL.createObjectURL = jest.fn();
        const resp = of(new HttpResponse({
            headers: new HttpHeaders({fileName: 'fileName'}),
            body: new Blob()})
        );
        jest.spyOn(backOfficeService, 'exportExcel').mockReturnValue(resp);
        component.exportParams = {};

        component.exportExcel();

        expect(openDownloadDialog).toHaveBeenCalled();
    });
});














