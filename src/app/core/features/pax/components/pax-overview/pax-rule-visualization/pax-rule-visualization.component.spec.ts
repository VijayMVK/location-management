import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxRuleVisualizationComponent } from './pax-rule-visualization.component';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { PAX_BY_DESTINATION } from 'app/shared/constants/pax-data-type-options.constants';
import { PaxRuleVisualizationDialogComponent } from './pax-rule-visualization-dialog/pax-rule-visualization-dialog.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

describe('PaxRuleVisualizationComponent', () => {
    let component: PaxRuleVisualizationComponent;
    let fixture: ComponentFixture<PaxRuleVisualizationComponent>;
    let mockDialog: MatDialog;
    let mockRouter: Router;

    beforeEach(() => {
        mockDialog = { open: jest.fn() } as any; // Mock MatDialog
        mockRouter = { navigate: jest.fn() } as any; // Mock Router

        TestBed.configureTestingModule({
            imports: [PaxRuleVisualizationComponent, MatTooltipModule, MatButtonModule, FontAwesomeModule],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: MatDialog, useValue: mockDialog },
                { provide: Router, useValue: mockRouter },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(PaxRuleVisualizationComponent);
        component = fixture.componentInstance;
    });

    afterEach(() => {
        jest.clearAllMocks(); // Reset mock calls after each test
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should set action disabled state in ngOnInit', () => {
        component.configuration = {
            subregions: ['subregion1', 'subregion2'],
            countries: ['country1'],
            // Other properties as needed
        } as IPaxOverviewSelection;
        component.paxDataType = { value: PAX_BY_DESTINATION.value };

        component.ngOnInit();

        expect(component.isActionDisabled).toBe(true);
    });

    it('should open the rule visualization dialog', () => {
        component.configuration = {} as IPaxOverviewSelection;
        component.period = {} as IPaxPeriod;
        component.granularity = 'daily';

        component.openRuleVisualizationDialogComponent();

        expect(mockDialog.open).toHaveBeenCalledWith(PaxRuleVisualizationDialogComponent, {
            data: {
                configuration: component.configuration,
                period: component.period,
                granularity: component.granularity,
            },
            width: component.dialogWidth,
            autoFocus: false,
            restoreFocus: false,
            viewContainerRef: expect.anything(),
            injector: expect.anything(),
        });
    });

    it('should write configuration to session storage', () => {
        const mockConfiguration: IPaxOverviewSelection = { subregions: [], companies: [], countries: [] };
        component.configuration = mockConfiguration;

        component['writeConfigurationToSessionStorage']();

        expect(sessionStorage.getItem('configuration')).toBe(JSON.stringify(mockConfiguration));
    });

    it('should navigate to configuration', () => {
        component.configuration = {
            subregions: ['subregion1'],
            countries: ['country1'],
            // Other properties as needed
        } as IPaxOverviewSelection;

        component['navigateToConfiguration']();

        expect(mockRouter.navigate).toHaveBeenCalledWith(['pax', 'configuration'], {
            state: { configuration: component.mapToConfigurationSelection() },
        });
    });

    it('describe(', () => {
        component.configuration = {
            subregions: ['subregion1'],
            countries: ['country1'],
        } as IPaxOverviewSelection;

        component.paxDataType = { value: PAX_BY_DESTINATION.value };
        component.getViewConfigurationTooltip();
        expect(component.tooltip).toEqual(component.disabledInDestinationModeTooltip);

        // Test for multiple subregions
        component.paxDataType = { value: 'some_other_value' };
        component.configuration.subregions = [{ id: 1, shortName: '' }, { id: 2, shortName: '' }];
        component.getViewConfigurationTooltip();
        expect(component.tooltip).toEqual(component.disabledDueToMultipleSubregions);

        // Test for multiple countries
        component.configuration.subregions = [{ id: 1, shortName: '' }];
        component.configuration.countries = [{ id: 1, name: '' }, { id: 2, name: '' }];
        component.getViewConfigurationTooltip();
        expect(component.tooltip).toEqual(component.disabledDueToMultipleCountries);
    });

    it('should correctly check for multiple subregions', () => {
        component.configuration = { subregions: [{ id: 1, shortName: '' }, { id: 2, shortName: '' }] } as IPaxOverviewSelection;

        expect(component.hasMultipleSubregions()).toBe(true);

        component.configuration.subregions = [{ id: 1, shortName: '' }];
        expect(component.hasMultipleSubregions()).toBe(false);
    });

    it('should correctly check for multiple countries', () => {
        component.configuration = { countries: [{ id: 1, name: '' }, { id: 2, name: '' }] } as IPaxOverviewSelection;

        expect(component.hasMultipleCountries()).toBe(true);

        component.configuration.countries = [{ id: 1, name: '' }];
        expect(component.hasMultipleCountries()).toBe(false);
    });

    it('should check if pax data type is by destination', () => {
        component.paxDataType = { value: PAX_BY_DESTINATION.value };
        expect(component.isPaxByDestination()).toBe(true);

        component.paxDataType = { value: 'other_value' };
        expect(component.isPaxByDestination()).toBe(false);
    });

    it('should map to configuration selection', () => {
        component.configuration = {
            subregions: ['subregion1'],
            countries: ['country1'],
        } as IPaxOverviewSelection;

        const selection = component.mapToConfigurationSelection();

        expect(selection).toEqual({
            subregion: 'subregion1',
            country: 'country1',
            ...component.configuration,
        });
    });
});
