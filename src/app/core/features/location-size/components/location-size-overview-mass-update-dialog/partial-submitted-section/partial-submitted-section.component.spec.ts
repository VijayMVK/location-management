import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { of } from 'rxjs';
import { PartialSubmittedSectionComponent } from './partial-submitted-section.component';
import { LocationSizeOverviewMassUpdateDialogService } from 'app/core/features/location-size/services/location-size-overview-mass-update-dialog.service';
import { IMappingError } from 'app/shared/models/mapping-errors.model';
import { PARTIAL_SUBMITTED_TABLE_COLUMNS } from 'app/shared/constants/partial-submitted-section-table.constants';
import { HttpHeaders, HttpResponse, provideHttpClient } from '@angular/common/http';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faDownload } from '@fortawesome/free-solid-svg-icons';
import { NO_ERRORS_SCHEMA } from '@angular/core';

const mockService = {
    downloadErrosFile: jest.fn().mockReturnValue(of(new HttpResponse({
        body: new Blob(['error content'], { type: 'octet/stream' }),
        headers: new HttpHeaders({ 'filename': 'errors.xlsx' })
    })))
};

describe('PartialSubmittedSectionComponent', () => {
    let component: PartialSubmittedSectionComponent;
    let fixture: ComponentFixture<PartialSubmittedSectionComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                
                MatPaginatorModule,
                MatSortModule,
                MatTableModule,
                NoopAnimationsModule,
                MatTooltipModule,
                FontAwesomeModule,
                PartialSubmittedSectionComponent
            ],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                provideHttpClient(), provideHttpClientTesting(),
                { provide: LocationSizeOverviewMassUpdateDialogService, useValue: mockService }
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faDownload);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(PartialSubmittedSectionComponent);
        component = fixture.componentInstance;
        component.mappingErrors = [{ errorList: 'Error1;Error2' }] as unknown as IMappingError[];
        component.fileId = 123;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize data source and paginator', () => {
        expect(component.mappingErrorsDataSource).toBeDefined();
        expect(component.mappingErrorsDataSource.paginator).toBe(component.paginator);
        expect(component.mappingErrorsDataSource.sort).toBe(component.sort);
        expect(component.dataSourceFields).toEqual(PARTIAL_SUBMITTED_TABLE_COLUMNS);
        expect(component.totalRecords).toBe(component.mappingErrors.length);
    });

    it('should call downloadErrorsFile and process the response', () => {
        component.downloadErrorsFile();
        expect(mockService.downloadErrosFile).toHaveBeenCalledWith(component.fileId);
    });
});
