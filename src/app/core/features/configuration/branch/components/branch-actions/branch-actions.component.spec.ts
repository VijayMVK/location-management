import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { MatMenuModule } from "@angular/material/menu";
import { of } from "rxjs";
import { HttpHeaders, HttpResponse, provideHttpClient } from "@angular/common/http";
import { BranchActionsComponent } from "./branch-actions.component";
import { BranchService } from "../../services/branch.service";
import { BranchDataService } from "../../services/branch-data.service";
import { BranchLockService } from 'app/core/features/configuration/branch/services/branch-lock.service';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faPlus, faDownload } from '@fortawesome/free-solid-svg-icons';

describe('Branch Actions', () => {
    let component: BranchActionsComponent;
    let fixture: ComponentFixture<BranchActionsComponent>;
    let branchDataService: BranchDataService;
    let branchService: BranchService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [MatMenuModule, BranchActionsComponent, FontAwesomeModule],
            providers: [provideHttpClient(), provideHttpClientTesting(), BranchLockService, BranchDataService, BranchService]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faPlus, faDownload);

        fixture = TestBed.createComponent(BranchActionsComponent);
        component = fixture.componentInstance;

        branchDataService = TestBed.inject(BranchDataService);
        branchService = TestBed.inject(BranchService);

        fixture.detectChanges();
    });

    it('should instantiate the component', () => {
        expect(component).toBeTruthy();
    });

    it('should listen to export params change on init', () => {
        const getTableDataSpy: jest.SpyInstance = jest.spyOn(branchDataService, 'getTableData');

        component.ngOnInit();

        expect(getTableDataSpy).toHaveBeenCalled();
    });

    it('should update export params on receiving table data', () => {
        jest.spyOn(branchDataService, 'getTableData').mockReturnValue(of({
            exportParams: { size: 20 },
            gridHasRows: true
        }));

        component.ngOnInit();

        expect(component.exportParams).toEqual({ size: 20 });
        expect(component.gridHasRows).toBe(true);
    });

    it('exportExcelOperations should close the dialog', () => {
        const openDownloadDialog: jest.SpyInstance = jest.spyOn(globalThis, 'open');
        globalThis.URL.createObjectURL = jest.fn();
        const resp = of(new HttpResponse({
            headers: new HttpHeaders({ fileName: 'fileName' }),
            body: new Blob()
        })
        );
        jest.spyOn(branchService, 'exportExcel').mockReturnValue(resp);
        component.exportParams = {};

        component.exportExcel();

        expect(openDownloadDialog).toHaveBeenCalled();
    });
});














