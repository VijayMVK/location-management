import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { faPlus, faDownload } from '@fortawesome/free-solid-svg-icons';
import { LocationBrandActionsComponent } from './location-brand-actions.component';
import { SelectionService } from 'app/shared/services/selection.service';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { LocationBrandDataService } from 'app/core/features/configuration/location-brands/services/location-brand-data.service';
import { LocationBrandService } from 'app/core/features/configuration/location-brands/services/location-brand.service';
import { of, throwError } from 'rxjs';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import * as FileSaver from 'file-saver';
import { LocationBrandAddEditDialogComponent } from '../location-brand-add-edit-dialog/location-brand-add-edit-dialog.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ConfigurationPermissionsService } from 'app/core/features/configuration/shared/services/configuration-permissions.service';

describe('LocationBrandActionsComponent', () => {
    let component: LocationBrandActionsComponent;
    let fixture: ComponentFixture<LocationBrandActionsComponent>;
    let locationBrandsDataService: LocationBrandDataService;
    let locationBrandService: LocationBrandService;
    let parsingInProgressService: ParsingInProgressService;
    let mockDialog: jest.Mocked<MatDialog>;
    let mockDialogRef: jest.Mocked<MatDialogRef<LocationBrandAddEditDialogComponent>>;

    beforeEach(async () => {
        mockDialogRef = {
            afterClosed: jest.fn().mockReturnValue(of('success')),
            close: jest.fn(),
        } as unknown as jest.Mocked<MatDialogRef<LocationBrandAddEditDialogComponent>>;

        mockDialog = {
            open: jest.fn().mockReturnValue(mockDialogRef),
        } as unknown as jest.Mocked<MatDialog>;

        await TestBed.configureTestingModule({
            imports: [LocationBrandActionsComponent],
            providers: [
                SelectionService,
                provideHttpClient(),
                provideHttpClientTesting(),
                LocationBrandDataService,
                LocationBrandService,
                { provide: MatDialog, useValue: mockDialog },
                { provide: ConfigurationPermissionsService, useValue: {isHiddenForMostPermissiveRole: jest.fn().mockReturnValue(false)} }
            ],
            schemas: [CUSTOM_ELEMENTS_SCHEMA],
        })
            .compileComponents();

        TestBed.inject(FaIconLibrary).addIcons(faPlus, faDownload);
        fixture = TestBed.createComponent(LocationBrandActionsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        locationBrandsDataService = TestBed.inject(LocationBrandDataService);
        locationBrandService = TestBed.inject(LocationBrandService);
        parsingInProgressService = TestBed.inject(ParsingInProgressService);
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should set grid has rows and export params when signal set', async () => {
        locationBrandsDataService.setTableData({gridHasRows: true, exportParams: {}});

        await Promise.resolve();

        expect(component.gridHasRows).toBe(true);
    });

    it('should close parsing in progress dialog upon successful export', () => {
        const blob = new Blob(['abc']);
        const httpResponse = new HttpResponse({ body: blob });
        jest.spyOn(locationBrandService, 'exportExcel').mockReturnValue(of(httpResponse));
        const closeParsingInProgressDialogSpy: jest.SpyInstance = jest.spyOn(parsingInProgressService, 'closeParsingInProgressDialog');
        const saveAsSpy = jest.spyOn(FileSaver, 'saveAs');
        saveAsSpy.mockReturnValue('blob://test-url');

        component.exportExcel();

        expect(closeParsingInProgressDialogSpy).toHaveBeenCalled();
    });

    it('should close parsing in progress dialog upon failed export', () => {
        jest.spyOn(locationBrandService, 'exportExcel').mockReturnValue(throwError(() => new Error('Error')));
        const closeParsingInProgressDialogSpy: jest.SpyInstance = jest.spyOn(parsingInProgressService, 'closeParsingInProgressDialog');
        const saveAsSpy = jest.spyOn(FileSaver, 'saveAs');
        saveAsSpy.mockReturnValue('blob://test-url');

        component.exportExcel();

        expect(closeParsingInProgressDialogSpy).toHaveBeenCalled();
    });

    it('should open add/edit dialog when openAddEditDialog is called', () => {
        component.openAddEditDialog();

        expect(mockDialog.open).toHaveBeenCalledWith(
            LocationBrandAddEditDialogComponent,
            expect.objectContaining({
                width: '600px',
                autoFocus: false,
                restoreFocus: false,
                injector: expect.anything(),
            })
        );
    });
});
