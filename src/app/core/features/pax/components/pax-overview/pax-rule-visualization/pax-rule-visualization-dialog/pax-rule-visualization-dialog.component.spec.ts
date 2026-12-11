import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxRuleVisualizationDialogComponent } from './pax-rule-visualization-dialog.component';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { PaxOverviewParamsService } from '../../../../services/pax-overview-params.service';
import { PaxOverviewService } from '../../../../services/pax-overview.service';
import { of } from 'rxjs';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

describe('PaxRuleVisualizationDialogComponent', () => {
    let component: PaxRuleVisualizationDialogComponent;
    let fixture: ComponentFixture<PaxRuleVisualizationDialogComponent>;
    let mockPaxOverviewService: PaxOverviewService;
    let mockPaxOverviewParamsService: PaxOverviewParamsService;

    beforeEach(() => {
        const mockResponse = { body: [{ airportTerminalDescription: 'Terminal 1', terminalPassengerType: 'Domestic' }] };
        mockPaxOverviewService = { getRule: jest.fn().mockReturnValue(of(mockResponse)), } as any;
        mockPaxOverviewParamsService = {
            getPeriodParam: jest.fn(),
            getIsMonthlyParam: jest.fn()
        } as any;

        TestBed.configureTestingModule({
            imports: [PaxRuleVisualizationDialogComponent, MatDialogModule, MatButtonModule, FontAwesomeModule],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: MAT_DIALOG_DATA, useValue: { configuration: {}, period: {}, granularity: {} } },
                { provide: PaxOverviewService, useValue: mockPaxOverviewService },
                { provide: DatePipe, useValue: new DatePipe('en-US') },
                { provide: PaxOverviewParamsService, useValue: mockPaxOverviewParamsService },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(PaxRuleVisualizationDialogComponent);
        component = fixture.componentInstance;
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize correctly', () => {
        const config = { subregions: [{ shortName: 'subregion1' }], countries: [{ name: 'country1' }], companies: [{ name: 'company1' }] } as IPaxOverviewSelection;
        component.configuration = config;
        component.period = { startDate: new Date(), endDate: new Date() } as IPaxPeriod;
        component.granularity = 'daily';

        component.ngOnInit();

        expect(component.configuration.companies).toEqual(config.companies);
        expect(mockPaxOverviewService.getRule).toHaveBeenCalled();
    });

    it('should get the rule correctly', () => {
        component.configuration = {
            subregions: [{ shortName: 'subregion1' }],
            countries: [{ name: 'country1' }],
            companies: [{ name: 'company1' }],
        } as IPaxOverviewSelection;
        component.period = { startDate: new Date(), endDate: new Date() } as IPaxPeriod;
        component.granularity = 'daily';

        component.getRule();

        expect(mockPaxOverviewService.getRule).toHaveBeenCalled();
        expect(component.rule).toBe('Terminal 1/Domestic');
    });

    it('should set the aggregation rule correctly', () => {
        const body = [
            { airportTerminalDescription: 'Terminal 1', terminalPassengerType: 'Domestic' },
            { airportTerminalDescription: 'Terminal 2', terminalPassengerType: 'International' }
        ];

        component.setAggregationRule(body);

        expect(component.rule).toBe('Terminal 1/Domestic<span class="text-dark">&nbsp;+&nbsp;</span>Terminal 2/International');
    });
});
