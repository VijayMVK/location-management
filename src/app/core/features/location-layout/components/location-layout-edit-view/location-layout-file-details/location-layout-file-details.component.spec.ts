import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationLayoutFileDetailsComponent } from './location-layout-file-details.component';
import { AlertService } from 'app/core/services/alert.service';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { of, throwError } from 'rxjs';
import { ILayoutFile } from 'app/core/features/location-layout/models/layouts-files.model';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faSave, faBan } from '@fortawesome/free-solid-svg-icons';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { FileSizeConversionPipe } from 'app/core/features/location-layout/pipes/file-size-conversion.pipe';

describe('LocationLayoutFileDetailsComponent', () => {
    let component: LocationLayoutFileDetailsComponent;
    let fixture: ComponentFixture<LocationLayoutFileDetailsComponent>;

    const mockAlertService = {
        success: jest.fn(),
        error: jest.fn(),
        get: jest.fn(() => [])
    };

    const mockLocationLayoutEditViewService = {
        updateFile: jest.fn()
    };

    const mockLocationLayoutEditViewDataService = {
        setVersionsTreeRefresh: jest.fn()
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                MatTooltipModule,
                MatFormFieldModule,
                NoopAnimationsModule,
                FontAwesomeModule,
                MatInputModule,
                FormsModule,
                LocationLayoutFileDetailsComponent,
                FileSizeConversionPipe
            ],
            providers: [
                { provide: AlertService, useValues: mockAlertService },
                { provide: LocationLayoutEditViewService, useValue: mockLocationLayoutEditViewService },
                { provide: LocationLayoutEditViewDataService, useValue: mockLocationLayoutEditViewDataService }
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faSave, faBan);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationLayoutFileDetailsComponent);
        component = fixture.componentInstance;
        component.fileDetails = {
            id: 10019,
            azPath: "HDFGRC0150011/V2",
            name: "HDFGRC0150011-05-03-cad-blocks-net-doors-elevation-02.dwg",
            fileDescription: "06-03-cad-blocks-net-doors-elevation-02.dwg",
            fileType: "cad",
            fileSize: 236172,
            createdDate: "2024-07-26T19:09:41.280485",
            pendingDeletion: false,
            createdBy: "admin",
            fileExtension: "dwg"
        }
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should emit closed when close is called', () => {
        jest.spyOn(component.closed, 'emit');
        component.close();
        expect(component.closed.emit).toHaveBeenCalledWith(true);
    });

    it('should call updateFile and handle success in save method', () => {
        const fileDetails: ILayoutFile = {
            id: 1,
            fileName: 'test',
            fileDescription: 'description'
        } as ILayoutFile;

        component.fileDetails = fileDetails;
        mockLocationLayoutEditViewService.updateFile.mockReturnValue(of({}));
        component.save();
        expect(mockLocationLayoutEditViewService.updateFile).toHaveBeenCalledWith({
            ...fileDetails,
            description: fileDetails.fileDescription
        });
        expect(mockLocationLayoutEditViewDataService.setVersionsTreeRefresh).toHaveBeenCalled();
    });

    it('should handle error in save method', () => {
        const errorResponse = { error: { message: 'Update failed!' } };
        (mockLocationLayoutEditViewService.updateFile).mockReturnValue(throwError(() => errorResponse));
        jest.spyOn(component, 'onError');
        component.save();
        expect(component.onError).toHaveBeenCalled();
    });
});