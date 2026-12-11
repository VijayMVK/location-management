import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxTabRibbonComponent } from './pax-tab-ribbon.component';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faSearch, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { PaxOverviewDataService } from '../../../services/pax-overview-data.service';
import { PaxOverviewParamsService } from '../../../services/pax-overview-params.service';

describe('PaxTabRibbonComponent', () => {
    let component: PaxTabRibbonComponent;
    let fixture: ComponentFixture<PaxTabRibbonComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [PaxTabRibbonComponent, FontAwesomeModule],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [DatePipe, PaxOverviewDataService, PaxOverviewParamsService]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faSearch, faTrashAlt);

        fixture = TestBed.createComponent(PaxTabRibbonComponent);
        component = fixture.componentInstance;
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should update period and emit periodUpdated', () => {
        const mockPeriod: IPaxPeriod = { startDate: new Date(), endDate: new Date() };

        jest.spyOn(component.periodUpdated, 'emit');

        component.updatePeriod(mockPeriod);

        expect(component.period).toEqual(mockPeriod);
        expect(component.periodUpdated.emit).toHaveBeenCalledWith(mockPeriod);
    });

    it('should update granularity and emit granularityUpdated', () => {
        const mockGranularity = 'daily';

        jest.spyOn(component.granularityUpdated, 'emit');

        component.updateGranularity(mockGranularity);

        expect(component.granularity).toEqual(mockGranularity);
        expect(component.granularityUpdated.emit).toHaveBeenCalledWith(mockGranularity);
    });

    it('should emit refresh grid event', () => {
        jest.spyOn(component.gridRefreshed, 'emit');

        component.emitRefreshGrid();

        expect(component.gridRefreshed.emit).toHaveBeenCalled();
    });

    it('should accept input properties', () => {
        const mockConfiguration: IPaxOverviewSelection = { subregions: [], companies: [], countries: [] };
        component.configuration = mockConfiguration;
        fixture.detectChanges();

        expect(component.configuration).toEqual(mockConfiguration);
    });

    it('should handle ngOnInit lifecycle', () => {
        expect(component.period).toBeUndefined();
        expect(component.granularity).toBeUndefined();
    });
});
