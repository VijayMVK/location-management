import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationManagementOverviewComponent } from './location-management-overview.component';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { StateStorageService } from 'app/core/services/state-storage.service';
import { of } from 'rxjs';
import { SelectionService } from 'app/shared/services/selection.service';
import { LocationManagementOverviewDataService } from 'app/core/features/location-management/services/location-management-overview-data.service';
import { LocationManagementOverviewService } from 'app/core/features/location-management/services/location-management-overview.service';
import { UnitsOfMeasureBroadcastService } from 'app/shared/components/units-of-measure/units-of-measure-broadcast.service';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowRight, faBan, faCheck, faDownload, faEdit, faExclamation, faEye, faFileExcel, faFilter, faPencilAlt, faPlus, faSave, faSearch, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute } from '@angular/router';

describe('LocationManagementOverviewComponent', () => {
    let component: LocationManagementOverviewComponent;
    let fixture: ComponentFixture<LocationManagementOverviewComponent>;

    const uomServiceMock = {
        getUnitOfMeasure: jest.fn().mockReturnValue(of({ body: 'sqm' }))
    };

    const uomBroadcastServiceMock = {
        onUnitOfMeasureChanged: jest.fn().mockReturnValue(of(null))
    };

    const stateStorageServiceMock = {
        resetLayoutState: jest.fn()
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [LocationManagementOverviewComponent, FontAwesomeModule, BrowserAnimationsModule],
            providers: [
                { provide: ActivatedRoute, useValue: {} },
                { provide: UnitsOfMeasureService, useValue: uomServiceMock },
                { provide: UnitsOfMeasureBroadcastService, useValue: uomBroadcastServiceMock },
                { provide: StateStorageService, useValue: stateStorageServiceMock },
                SelectionService,
                LocationManagementOverviewDataService,
                LocationManagementOverviewService,
                provideHttpClient(),
                provideHttpClientTesting()
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(
            faFilter,
            faEye,
            faEdit,
            faSearch,
            faTrashAlt,
            faBan,
            faCheck,
            faDownload,
            faFileExcel,
            faPlus,
            faExclamation,
            faSave,
            faPencilAlt,
            faArrowRight);
        fixture = TestBed.createComponent(LocationManagementOverviewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create component', () => {
        expect(component).toBeTruthy();
    });

    it('should set unitOfMeasure on init', () => {
        expect(component.unitOfMeasure).toBe('sqm');
    });

    it('should reset layout state', () => {
        expect(stateStorageServiceMock.resetLayoutState).toHaveBeenCalled();
    });
});
