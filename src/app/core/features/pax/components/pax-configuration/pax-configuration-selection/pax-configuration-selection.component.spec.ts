import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, Router } from '@angular/router';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { HelperService } from 'app/core/services/helper.service';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { of } from 'rxjs';
import { PaxConfigurationService } from '../../../services/pax-configuration.service';
import { PaxConfigurationSelectionComponent } from './pax-configuration-selection.component';
import { PAX_CONFIGURATION_API_URL } from '../pax-breakout-flags/pax-breakout-flags.constants';

describe('PaxConfigurationSelectionComponent', () => {
    let component: PaxConfigurationSelectionComponent;
    let fixture: ComponentFixture<PaxConfigurationSelectionComponent>;
    let mockRouter: jest.Mocked<Router>;
    let mockActivatedRoute: Partial<ActivatedRoute>;
    let mockHelperService: jest.Mocked<HelperService>;
    let mockPaxConfigService: jest.Mocked<PaxConfigurationService>;

    beforeEach(async () => {
        mockRouter = {
            getCurrentNavigation: jest.fn(() => ({
                extras: { state: { configuration: { companies: [{ id: 1, name: 'Company 1' }] } as IPaxOverviewSelection } },
            })),
        } as unknown as jest.Mocked<Router>;

        mockActivatedRoute = {
            snapshot: { params: {} },
        } as Partial<ActivatedRoute>;

        mockHelperService = {
            addLabelAndSortByCode: jest.fn((data) => data),
        } as unknown as jest.Mocked<HelperService>;

        mockPaxConfigService = {
            getSubregions: jest.fn(() => of(new HttpResponse({ body: [] }))),
            getCountriesBySubregion: jest.fn(() => of(new HttpResponse({ body: [] }))),
            getCompaniesByCountry: jest.fn(() => of(new HttpResponse({ body: [] }))),
            getOperationsByCountry: jest.fn(() => of(new HttpResponse({ body: [] }))),
            getOperationsByCompany: jest.fn(() => of(new HttpResponse({ body: [] }))),
        } as unknown as jest.Mocked<PaxConfigurationService>;

        await TestBed.configureTestingModule({
            imports: [PaxConfigurationSelectionComponent, FormsModule, NoopAnimationsModule],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: Router, useValue: mockRouter },
                { provide: ActivatedRoute, useValue: mockActivatedRoute },
                { provide: HelperService, useValue: mockHelperService },
                { provide: PaxConfigurationService, useValue: mockPaxConfigService },
                LocationManagementTrackByService,
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(PaxConfigurationSelectionComponent);
        component = fixture.componentInstance;
		TestBed.inject(FaIconLibrary).addIconPacks(fas);
    });

    describe('getConfigurationFromState', () => {
        it('should inject paxConfigService and helperService', () => {
            expect(component['paxConfigService']).toBe(mockPaxConfigService);
            expect(component['helperService']).toBe(mockHelperService);
        });

        it('should do nothing if no state is present in navigation extras', () => {
            mockRouter.getCurrentNavigation = jest.fn(() => ({ extras: {} } as any));
            (component as any).getConfigurationFromState();
            expect(mockRouter.getCurrentNavigation).toHaveBeenCalled();
        });
    });

    describe('hasOnlyOneSubregion', () => {
        it('should return true if there is exactly one subregion', () => {
            (component as any).subregions.set([{ id: 1, name: 'Test Subregion' }]);
            expect((component as any).hasOnlyOneSubregion()).toBe(true);
        });

        it('should return false if there are no subregions', () => {
            (component as any).subregions.set([]);
            expect((component as any).hasOnlyOneSubregion()).toBe(false);
        });
    });

    describe('getSubregions', () => {
        it('should fetch subregions and set the selected subregion if only one exists', () => {
            const mockSubregions = [{ id: 1, name: 'Subregion 1' }];
            mockPaxConfigService.getSubregions.mockReturnValue(of(new HttpResponse({ body: mockSubregions })));
            (component as any).getSubregions();
            expect(mockPaxConfigService.getSubregions).toHaveBeenCalled();
            expect((component as any).subregions()).toEqual(mockSubregions);
            expect(component.selectedSubregion).toEqual(mockSubregions[0]);
        });

        it('should fetch subregions and set the selected subregion if only one exists and configuration has value', () => {
            const mockSubregions = [{ id: 1, name: 'Subregion 1' }];
            (component as any).configuration = { subregions: mockSubregions };
            mockPaxConfigService.getSubregions.mockReturnValue(of(new HttpResponse({ body: mockSubregions })));
            const getCountriesByClusterSpy = jest.spyOn(component as any, 'getCountriesByCluster').mockImplementation(() => { });
            (component as any).getSubregions();
            expect(mockPaxConfigService.getSubregions).toHaveBeenCalled();
            expect(getCountriesByClusterSpy).toHaveBeenCalled();
            expect((component as any).subregions()).toEqual(mockSubregions);
            expect(component.selectedSubregion).toEqual(mockSubregions[0]);
        });

        it('should fetch subregions and set the selected subregion if more than one exists', () => {
            const mockSubregions = [{ id: 1, name: 'Subregion 1' }, { id: 2, name: 'Subregion 2' }];
            (component as any).configuration = { subregions: mockSubregions };
            mockPaxConfigService.getSubregions.mockReturnValue(of(new HttpResponse({ body: mockSubregions })));
            const getCountriesByClusterSpy = jest.spyOn(component as any, 'getCountriesByCluster').mockImplementation(() => { });
            component.configurationSelectionForm.patchValue({ configurationLevel: 'COUNTRY' }, { emitEvent: true });
            (component as any).hasOnlyOneSubregion = jest.fn().mockReturnValue(false);
            (component as any).getSubregions();
            expect(getCountriesByClusterSpy).toHaveBeenCalled();
            expect(component.selectedSubregion).toEqual(mockSubregions[0]);
        });
    });

    describe('getCountriesByCluster', () => {
        it('should fetch countries and set the selected country if only one exists', () => {
            const mockCountries = [{ id: 1, name: 'Country 1' }];
            component.configurationSelectionForm.patchValue({ subregion: { id: 1, name: 'Subregion 1' } }, { emitEvent: true });
            mockPaxConfigService.getCountriesBySubregion.mockReturnValue(of(new HttpResponse({ body: mockCountries })));
            (component as any).getCountriesByCluster();
            expect(mockPaxConfigService.getCountriesBySubregion).toHaveBeenCalled();
            expect((component as any).countries()).toEqual(mockCountries);
            expect(component.selectedCountry).toEqual(mockCountries[0]);
        });

        it('should fetch countries and set the selected country if more than one exist', () => {
            const mockCountries = [{ id: 1, name: 'Country 1' }];
            (component as any).configuration = { countries: mockCountries };
            const getCompaniesByCountrySpy = jest.spyOn(component as any, 'getCompaniesByCountry').mockImplementation(() => { });
            (component as any).hasOnlyOneCountry = jest.fn().mockReturnValue(false);
            component.configurationSelectionForm.patchValue({ configurationLevel: 'COMPANY' }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ subregion: { id: 1, name: 'Subregion 1' } }, { emitEvent: true });
            mockPaxConfigService.getCountriesBySubregion.mockReturnValue(of(new HttpResponse({ body: mockCountries })));
            (component as any).getCountriesByCluster();
            expect(getCompaniesByCountrySpy).toHaveBeenCalled();
            expect(component.selectedCountry).toEqual(mockCountries[0]);
        });
    });

    describe('getCompaniesByCountry', () => {
        it('should fetch companies and set the selected company if present in configuration', () => {
            const mockCompanies = [{ id: 1, name: 'Company 1' }];
            component.configurationSelectionForm.patchValue({ country: { id: 1, name: 'Country 1' } }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ subregion: { id: 1, name: 'Subregion 1' } }, { emitEvent: true });
            (component as any).configuration = { companies: [{ id: 1, name: 'Company 1' }] } as IPaxOverviewSelection;

            mockPaxConfigService.getCompaniesByCountry.mockReturnValue(of(new HttpResponse({ body: mockCompanies })));
            (component as any).getCompaniesByCountry();
            expect(mockPaxConfigService.getCompaniesByCountry).toHaveBeenCalled();
            expect((component as any).companies()).toEqual(mockCompanies);
            expect(component.selectedCompany).toEqual(mockCompanies[0]);
        });
    });

    describe('isOperationDisabled', () => {
        it('should return true if there is only one operation', () => {
            (component as any).operations.set([{ id: 1, name: 'Operation 1' }]);
            expect(component.isOperationDisabled()).toBe(true);
        });

        it('should return true if the company is visible but no company is selected', () => {
            jest.spyOn(component, 'isCompanyVisible').mockReturnValue(true);
            component.configurationSelectionForm.patchValue({ company: null }, { emitEvent: true });
            expect(component.isOperationDisabled()).toBe(true);
        });

        it('should return false if the company is visible and a company is selected', () => {
            jest.spyOn(component, 'isCompanyVisible').mockReturnValue(true);
            component.configurationSelectionForm.patchValue({ company: { id: 1, name: 'Company 1' } }, { emitEvent: true });
            expect(component.isOperationDisabled()).toBe(false);
        });

        it('should return true if no country is selected and company is not visible', () => {
            jest.spyOn(component, 'isCompanyVisible').mockReturnValue(false);
            component.configurationSelectionForm.patchValue({ country: null }, { emitEvent: true });
            expect(component.isOperationDisabled()).toBe(true);
        });

        it('should return false if a country is selected and company is not visible', () => {
            jest.spyOn(component, 'isCompanyVisible').mockReturnValue(false);
            component.configurationSelectionForm.patchValue({ country: { id: 1, name: 'Country 1' } }, { emitEvent: true });
            expect(component.isOperationDisabled()).toBe(false);
        });

        it('should return false if there are multiple operations and all required conditions are met', () => {
            (component as any).operations.set([
                { id: 1, name: 'Operation 1' },
                { id: 2, name: 'Operation 2' },
            ]);
            jest.spyOn(component, 'isCompanyVisible').mockReturnValue(false);
            component.configurationSelectionForm.patchValue({ country: { id: 1, name: 'Country 1' } }, { emitEvent: true });
            expect(component.isOperationDisabled()).toBe(false);
        });
    });

    describe('onConfigurationLevelChange()', () => {
        let clearCompanyAndSubfieldsSpy: jest.SpyInstance;
        let clearOperationAndSubfieldsSpy: jest.SpyInstance;
        let clearCompanySpy: jest.SpyInstance;
        let getOperationsByCompanySpy: jest.SpyInstance;
        let getCompaniesByCountrySpy: jest.SpyInstance;
        let getOperationsByCountrySpy: jest.SpyInstance;
        let getCountriesByClusterSpy: jest.SpyInstance;
        let getSubregionsSpy: jest.SpyInstance;

        beforeEach(() => {
            clearCompanyAndSubfieldsSpy = jest.spyOn(component, 'clearCompanyAndSubfields');
            clearOperationAndSubfieldsSpy = jest.spyOn(component, 'clearOperationAndSubfields');
            clearCompanySpy = jest.spyOn((component as any), 'clearCompany');
            getOperationsByCompanySpy = jest.spyOn(component as any, 'getOperationsByCompany');
            getCompaniesByCountrySpy = jest.spyOn(component as any, 'getCompaniesByCountry');
            getOperationsByCountrySpy = jest.spyOn(component as any, 'getOperationsByCountry');
            getCountriesByClusterSpy = jest.spyOn(component as any, 'getCountriesByCluster');
            getSubregionsSpy = jest.spyOn(component as any, 'getSubregions');

            component.configurationLevelOptions.set([
                { value: 'COUNTRY' },
                { value: 'COMPANY' },
                { value: 'OPERATION' }
            ]);
        });

        it('should handle COUNTRY configuration level', () => {
            component.configurationSelectionForm.patchValue({ configurationLevel: 'COUNTRY' }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ subregion: { id: 1 } }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ country: { id: 1 } }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ company: null }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ operation: null }, { emitEvent: true });

            jest.spyOn(component, 'isCompanyVisible').mockReturnValue(false);
            jest.spyOn(component, 'isOperationVisible').mockReturnValue(true);
            jest.spyOn(component, 'isCountryVisible').mockReturnValue(false);
            jest.spyOn(component, 'isSubregionVisible').mockReturnValue(true);

            component.onConfigurationLevelChange();

            expect(clearCompanyAndSubfieldsSpy).toHaveBeenCalled();
            expect(getOperationsByCountrySpy).toHaveBeenCalled();
            expect(getCountriesByClusterSpy).not.toHaveBeenCalled();
            expect(getSubregionsSpy).not.toHaveBeenCalled();
        });

        it('should handle COMPANY configuration level', () => {
            component.configurationSelectionForm.patchValue({ configurationLevel: 'COMPANY' }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ subregion: { id: 1 } }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ country: { id: 1 } }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ company: { id: 1 } }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ operation: null }, { emitEvent: true });
            jest.spyOn(component, 'isOperationVisible').mockReturnValue(true);
            component.onConfigurationLevelChange();
            expect(clearOperationAndSubfieldsSpy).toHaveBeenCalled();
            expect(getOperationsByCompanySpy).toHaveBeenCalled();
        });

        it('should handle OPERATION configuration level', () => {
            component.configurationSelectionForm.patchValue({ configurationLevel: 'OPERATION' }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ subregion: { id: 1 } }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ country: { id: 1 } }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ company: null }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ operation: null }, { emitEvent: true });
            jest.spyOn(component, 'isOperationVisible').mockReturnValue(false);
            jest.spyOn(component, 'isCompanyVisible').mockReturnValue(true);
            component.onConfigurationLevelChange();
            expect(clearCompanySpy).toHaveBeenCalled();
            expect(getCompaniesByCountrySpy).toHaveBeenCalled();
        });

        it.each([
            ['COUNTRY', false, false],
            ['COMPANY', true, false],
            ['OPERATION', false, true],
        ])('should require fields for the %s configuration level', (configurationLevel, requiresCompany, requiresOperation) => {
            component.configurationSelectionForm.patchValue({ configurationLevel: configurationLevel }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ subregion: { id: 1 } }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ country: { id: 1 } }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ company: requiresCompany ? { id: 1 } : null }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ operation: requiresOperation ? { id: 1 } : null }, { emitEvent: true });

            component.onConfigurationLevelChange();

            expect(component.configurationSelectionForm.valid).toBe(true);

            component.configurationSelectionForm.patchValue({ subregion: null }, { emitEvent: true });
            expect(component.configurationSelectionForm.valid).toBe(false);
            component.configurationSelectionForm.patchValue({ subregion: { id: 1 } }, { emitEvent: true });

            component.configurationSelectionForm.patchValue({ country: null }, { emitEvent: true });
            expect(component.configurationSelectionForm.valid).toBe(false);
            component.configurationSelectionForm.patchValue({ country: { id: 1 } }, { emitEvent: true });

            if (requiresCompany) {
                component.configurationSelectionForm.patchValue({ company: null }, { emitEvent: true });
            } else if (requiresOperation) {
                component.configurationSelectionForm.patchValue({ operation: null }, { emitEvent: true });
            } else {
                component.configurationSelectionForm.patchValue({ company: null }, { emitEvent: true });
                component.configurationSelectionForm.patchValue({ operation: null }, { emitEvent: true });
            }

            expect(component.configurationSelectionForm.valid).toBe(!requiresCompany && !requiresOperation);
        });
    });

    it('should return true if configuration is on specified level', () => {
        component.configurationSelectionForm.patchValue({ configurationLevel: 'COMPANY' }, { emitEvent: true });
        expect((component as any).isConfigurationOnLevel('COMPANY')).toBeTruthy();
        expect((component as any).isConfigurationOnLevel('COUNTRY')).toBeFalsy();
    });

    it('should return correct visibility for each configuration level', () => {
        component.configurationSelectionForm.patchValue({ configurationLevel: 'OPERATION' }, { emitEvent: true });
        expect(component.isOperationVisible()).toBeTruthy();
        expect(component.isCompanyVisible()).toBeFalsy();
        expect(component.isCountryVisible()).toBeTruthy();
        expect(component.isSubregionVisible()).toBeTruthy();
        component.configurationSelectionForm.patchValue({ configurationLevel: 'COMPANY' }, { emitEvent: true });
        expect(component.isCompanyVisible()).toBeTruthy();
        expect(component.isSubregionVisible()).toBeTruthy();
        component.configurationSelectionForm.patchValue({ configurationLevel: 'COUNTRY' }, { emitEvent: true });
        expect(component.isCountryVisible()).toBeTruthy();
        expect(component.isSubregionVisible()).toBeTruthy();
    });

    it('should detect if only one subregion, country, company, or operation exists', () => {
        (component as any).subregions.set([{ id: 1 }]);
        (component as any).countries.set([{ id: 1 }]);
        (component as any).companies.set([{ id: 1 }]);
        (component as any).operations.set([{ id: 1 }]);
        expect((component as any).hasOnlyOneSubregion()).toBeTruthy();
        expect((component as any).hasOnlyOneCountry()).toBeTruthy();
        expect((component as any).hasOnlyOneCompany()).toBeTruthy();
        expect((component as any).hasOnlyOneOperation()).toBeTruthy();
        (component as any).subregions.update(values => [...values, { id: 2 }]);
        expect((component as any).hasOnlyOneSubregion()).toBeFalsy();
    });

    describe('clearAndSubfields methods', () => {
        beforeEach(() => {
            component.configurationSelectionForm.patchValue({ subregion: { id: 1 } }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ country: { id: 1 } }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ company: { id: 1 } }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ operation: { id: 1 } }, { emitEvent: true });
        });

        it('should clear subregion and its subfields correctly', () => {
            component.clearSubregionAndSubfields();
            expect(component.selectedSubregion).toBeNull();
            expect(component.selectedCountry).toBeNull();
            expect(component.selectedCompany).toBeNull();
            expect(component.selectedOperation).toBeNull();
        });

        it('should clear country and its subfields correctly', () => {
            component.clearCountryAndSubfields();
            expect(component.selectedCountry).toBeNull();
            expect(component.selectedCompany).toBeNull();
            expect(component.selectedOperation).toBeNull();
        });

        it('should clear company and its subfields correctly', () => {
            component.clearCompanyAndSubfields();
            expect(component.selectedCompany).toBeNull();
            expect(component.selectedOperation).toBeNull();
        });

        it('should clear operation correctly', () => {
            component.clearOperationAndSubfields();
            expect(component.selectedOperation).toBeNull();
        });
    });

    it('should check if view is disabled based on form status changes', () => {
        expect(component.isViewDisabled()).toBeTruthy();

        component.configurationSelectionForm.patchValue({
            configurationLevel: 'COUNTRY',
            subregion: { id: 1 },
            country: { id: 1 }
        }, { emitEvent: true });
        component.onConfigurationLevelChange();
        expect(component.isViewDisabled()).toBeFalsy();

        component.configurationSelectionForm.patchValue({ country: null }, { emitEvent: true });
        expect(component.isViewDisabled()).toBeTruthy();
    });
    it('should check if dropdowns are disabled based on selections and counts', () => {
        component.configurationSelectionForm.patchValue({ configurationLevel: null }, { emitEvent: true });
        (component as any).subregions.set([{ id: 1 }]);
        expect(component.isSubregionDisabled()).toBeTruthy();

        component.configurationSelectionForm.patchValue({ configurationLevel: 'COMPANY' }, { emitEvent: true });
        (component as any).subregions.set([{ id: 1 }]);
        expect(component.isSubregionDisabled()).toBeTruthy();

        (component as any).subregions.update(values => [...values, { id: 2 }]);
        expect(component.isSubregionDisabled()).toBeFalsy();

        component.configurationSelectionForm.patchValue({ subregion: null }, { emitEvent: true });
        (component as any).countries.set([{ id: 1 }]);
        expect(component.isCountryDisabled()).toBeTruthy();

        component.configurationSelectionForm.patchValue({ subregion: { id: 1 } }, { emitEvent: true });
        expect(component.isCountryDisabled()).toBeTruthy();

        (component as any).countries.update(values => [...values, { id: 2 }]);
        expect(component.isCountryDisabled()).toBeFalsy();

        component.configurationSelectionForm.patchValue({ country: null }, { emitEvent: true });
        (component as any).companies.set([{ id: 1 }]);
        expect(component.isCompanyDisabled()).toBeTruthy();

        component.configurationSelectionForm.patchValue({ country: { id: 1 } }, { emitEvent: true });
        expect(component.isCompanyDisabled()).toBeTruthy();

        (component as any).companies.update(values => [...values, { id: 2 }]);
        expect(component.isCompanyDisabled()).toBeFalsy();
    });

    it('should disable and enable FormControls based on selection prerequisites', () => {
        const controls = component.configurationSelectionForm.controls;

        component.configurationSelectionForm.patchValue({ configurationLevel: null }, { emitEvent: true });
        fixture.detectChanges();
        expect(controls.subregion.disabled).toBe(true);

        component.configurationSelectionForm.patchValue({ configurationLevel: 'COMPANY' }, { emitEvent: true });
        (component as any).subregions.set([{ id: 1 }, { id: 2 }]);
        fixture.detectChanges();
        expect(controls.subregion.enabled).toBe(true);

        (component as any).subregions.set([{ id: 1 }]);
        fixture.detectChanges();
        expect(controls.subregion.disabled).toBe(true);

        (component as any).subregions.set([{ id: 1 }, { id: 2 }]);
        component.configurationSelectionForm.patchValue({ subregion: { id: 11 } as any }, { emitEvent: true });
        (component as any).countries.set([{ id: 1 }, { id: 2 }]);
        fixture.detectChanges();
        expect(controls.country.enabled).toBe(true);

        (component as any).countries.set([{ id: 1 }]);
        fixture.detectChanges();
        expect(controls.country.disabled).toBe(true);

        (component as any).countries.set([{ id: 1 }, { id: 2 }]);
        component.configurationSelectionForm.patchValue({ country: { id: 22 } as any }, { emitEvent: true });
        (component as any).companies.set([{ id: 1 }, { id: 2 }]);
        fixture.detectChanges();
        expect(controls.company.enabled).toBe(true);

        (component as any).companies.set([{ id: 1 }]);
        fixture.detectChanges();
        expect(controls.company.disabled).toBe(true);

        component.configurationSelectionForm.patchValue({ configurationLevel: 'OPERATION' }, { emitEvent: true });
        (component as any).operations.set([{ id: 1 }, { id: 2 }]);
        fixture.detectChanges();
        expect(controls.operation.enabled).toBe(true);

        (component as any).operations.set([{ id: 1 }]);
        fixture.detectChanges();
        expect(controls.operation.disabled).toBe(true);
    });
    it('should return correct label from searchDisplayFn', () => {
        expect(component.searchDisplayFn(null)).toBeFalsy();
        expect(component.searchDisplayFn({ label: 'L1' })).toBe('L1');
        expect(component.searchDisplayFn({ description: 'D1' })).toBe('D1');
        expect(component.searchDisplayFn({ name: 'N1' })).toBe('N1');
    });
    it('should populate visible list on autocomplete focus and search', () => {
        (component as any).subregions.set([
            { id: 1, label: 'One' },
            { id: 1, label: 'Two' },
            { id: 1, label: 'Three' },
            { id: 1, label: 'Another' },
        ]);
        component.visibleSubregions.set([]);

        component.onAutocompleteFocus('visibleSubregions', 'subregions');
        expect(component.visibleSubregions()).toHaveLength(4);

        const event = { target: { value: 'th' } };
        component.onAutocompleteSearch('visibleSubregions', 'subregions', event);
        expect(component.visibleSubregions()).toHaveLength(2);
    });

    it('should clear selection on autocomplete blur if value is string', () => {
        const clearMethod = 'clearCompany';
        component.configurationSelectionForm.patchValue({ company: { id: 1 } }, { emitEvent: true });
        const spy = jest.spyOn((component as any), 'clearCompany');
        component.onAutocompleteBlur('Some string', clearMethod);
        expect(spy).toHaveBeenCalled();
    });
    it('should emit configuration and set flag, or reset it on close', () => {
        const emitSpy = jest.spyOn((component as any).configurationChanged, 'emit');
        component.configurationSelectionForm.patchValue({ subregion: { id: 1, name: 'Subregion 1' } }, { emitEvent: true });
        component.configurationSelectionForm.patchValue({ country: { id: 1, name: 'country' } }, { emitEvent: true });
        component.configurationSelectionForm.patchValue({ company: { id: 1, name: 'company' } }, { emitEvent: true });
        component.configurationSelectionForm.patchValue({ operation: { id: 1, name: 'op' } }, { emitEvent: true });
        component.emitConfiguration();

        expect(emitSpy).toHaveBeenCalledWith({
            subregion: { id: 1, name: 'Subregion 1' },
            country: { id: 1, name: 'country' },
            company: { id: 1, name: 'company' },
            operation: { id: 1, name: 'op' }
        });
        expect((component as any).configurationEmitted).toBeTruthy();

        (component as any).closeVersionsOverview();
        expect(emitSpy).toHaveBeenCalledWith(null);
        expect((component as any).configurationEmitted).toBeFalsy();
    });

    it('should clear selected operation if multiple operations exist', () => {
        const operationsMock = [
            { id: 1, code: 'OP1', name: 'Operation 1' },
            { id: 2, code: 'OP2', name: 'Operation 2' }
        ];
        const response = new HttpResponse({ body: operationsMock });
        mockPaxConfigService.getOperationsByCountry.mockReturnValue(of(response));
        component.configurationSelectionForm.patchValue({ country: { id: 10 } }, { emitEvent: true });
        component.configurationSelectionForm.patchValue({ subregion: { id: 20 } }, { emitEvent: true });
        jest.spyOn(component as any, 'hasOnlyOneOperation').mockReturnValue(false);
        const clearSpy = jest.spyOn((component as any), 'clearOperation');

        (component as any).getOperationsByCountry();

        expect(clearSpy).toHaveBeenCalled();
        expect(component.selectedOperation).toBeNull();
    });
    it('should get operations by company and clear operation subfields if operation is visible', () => {
        jest.spyOn(component, 'isOperationVisible').mockReturnValue(true);
        const getOpsSpy = jest.spyOn(component as any, 'getOperationsByCompany').mockImplementation();
        const clearSpy = jest.spyOn(component, 'clearOperationAndSubfields').mockImplementation();

        component.onCompanyChange();

        expect(getOpsSpy).toHaveBeenCalled();
        expect(clearSpy).toHaveBeenCalled();
    });

    it('should do nothing if operation is not visible', () => {
        jest.spyOn(component, 'isOperationVisible').mockReturnValue(false);
        const getOpsSpy = jest.spyOn(component as any, 'getOperationsByCompany');
        const clearSpy = jest.spyOn(component, 'clearOperationAndSubfields');

        component.onCompanyChange();

        expect(getOpsSpy).not.toHaveBeenCalled();
        expect(clearSpy).not.toHaveBeenCalled();
    });
    it('should return true if company is visible and selectedCompany is set', () => {
        jest.spyOn(component, 'isCompanyVisible').mockReturnValue(true);
        component.configurationSelectionForm.patchValue({ company: { id: 1 } }, { emitEvent: true });

        expect(component.isOperationTooltipDisabled()).toBe(true);
    });

    it('should return false if company is visible and selectedCompany is not set', () => {
        jest.spyOn(component, 'isCompanyVisible').mockReturnValue(true);
        component.configurationSelectionForm.patchValue({ company: null }, { emitEvent: true });

        expect(component.isOperationTooltipDisabled()).toBe(false);
    });

    it('should fallback to checking selectedCountry if company is not visible', () => {
        jest.spyOn(component, 'isCompanyVisible').mockReturnValue(false);
        component.configurationSelectionForm.patchValue({ country: { id: 2 } }, { emitEvent: true });

        expect(component.isOperationTooltipDisabled()).toBe(true);
    });

    it('should return false if neither selectedCompany nor selectedCountry is set', () => {
        jest.spyOn(component, 'isCompanyVisible').mockReturnValue(false);
        component.configurationSelectionForm.patchValue({ country: null }, { emitEvent: true });

        expect(component.isOperationTooltipDisabled()).toBe(false);
    });
});

const PAX_API = PAX_CONFIGURATION_API_URL;

describe('PaxConfigurationSelectionComponent (integration)', () => {
    let component: PaxConfigurationSelectionComponent;
    let fixture: ComponentFixture<PaxConfigurationSelectionComponent>;
    let httpMock: HttpTestingController;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PaxConfigurationSelectionComponent],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                PaxConfigurationService,
                LocationManagementTrackByService,
                { provide: Router, useValue: { getCurrentNavigation: () => null } },
                { provide: ActivatedRoute, useValue: {} },
                { provide: HelperService, useValue: { addLabelAndSortByCode: (data: any[]) => data ?? [] } },
            ],
        }).compileComponents();

        TestBed.inject(FaIconLibrary).addIconPacks(fas);
        httpMock = TestBed.inject(HttpTestingController);
        fixture = TestBed.createComponent(PaxConfigurationSelectionComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    afterEach(() => httpMock.verify());

    describe('getSubregions()', () => {
        it('should send GET to /pax/subregions and populate subregions on success', () => {
            const stubSubregions = [
                { id: 1, name: 'Europe', code: 'EU' },
                { id: 2, name: 'Asia', code: 'AS' },
            ];

            (component as any).getSubregions();

            const req = httpMock.expectOne(`${PAX_API}/subregions`);
            expect(req.request.method).toBe('GET');
            req.flush(stubSubregions);

            expect((component as any).subregions()).toEqual(stubSubregions);
        });

        it('should auto-select and trigger country load when only one subregion is returned', () => {
            const single = [{ id: 42, name: 'Solo Region', code: 'SR' }];
            component.configurationSelectionForm.patchValue({ configurationLevel: 'COUNTRY' }, { emitEvent: true });

            (component as any).getSubregions();

            httpMock.expectOne(`${PAX_API}/subregions`).flush(single);
            expect(component.selectedSubregion).toEqual(single[0]);

            const countriesReq = httpMock.expectOne(r => r.url === `${PAX_API}/countries`);
            expect(countriesReq.request.params.get('subregionIds')).toBe('42');
            countriesReq.flush([]);
        });
    });

    describe('getCountriesByCluster()', () => {
        it('should send GET to /pax/countries with the selected subregion id', () => {
            component.configurationSelectionForm.patchValue({ subregion: { id: 7, name: 'Sub A', code: 'SA' } as any }, { emitEvent: true });
            const stubCountries = [
                { id: 10, name: 'France', code: 'FR' },
                { id: 11, name: 'Germany', code: 'DE' },
            ];

            (component as any).getCountriesByCluster();

            const req = httpMock.expectOne(r => r.url === `${PAX_API}/countries`);
            expect(req.request.method).toBe('GET');
            expect(req.request.params.get('subregionIds')).toBe('7');
            req.flush(stubCountries);

            expect((component as any).countries()).toEqual(stubCountries);
        });

        it('should auto-select the country when exactly one is returned', () => {
            component.configurationSelectionForm.patchValue({ subregion: { id: 3, name: 'Sub B', code: 'SB' } as any }, { emitEvent: true });
            const single = [{ id: 55, name: 'Portugal', code: 'PT' }];

            (component as any).getCountriesByCluster();

            httpMock.expectOne(r => r.url === `${PAX_API}/countries`).flush(single);

            expect(component.selectedCountry).toEqual(single[0]);
        });
    });

    describe('getCompaniesByCountry()', () => {
        it('should send GET to /pax/companies with countryIds and subregionIds params', () => {
            component.configurationSelectionForm.patchValue({ country: { id: 5, name: 'Italy', code: 'IT' } as any }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ subregion: { id: 2, name: 'Europe', code: 'EU' } as any }, { emitEvent: true });
            const stubCompanies = [{ id: 20, name: 'AirBrand', code: 'AB' }];

            (component as any).getCompaniesByCountry();

            const req = httpMock.expectOne(r => r.url === `${PAX_API}/companies`);
            expect(req.request.method).toBe('GET');
            expect(req.request.params.get('countryIds')).toBe('5');
            expect(req.request.params.get('subregionIds')).toBe('2');
            req.flush(stubCompanies);

            expect((component as any).companies()).toEqual(stubCompanies);
        });

        it('should auto-select the company when exactly one is returned', () => {
            component.configurationSelectionForm.patchValue({ country: { id: 9, name: 'Spain', code: 'ES' } as any }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ subregion: { id: 1, name: 'EU', code: 'EU' } as any }, { emitEvent: true });
            const single = [{ id: 77, name: 'Solo Corp', code: 'SC' }];

            (component as any).getCompaniesByCountry();

            httpMock.expectOne(r => r.url === `${PAX_API}/companies`).flush(single);

            expect(component.selectedCompany).toEqual(single[0]);
        });
    });

    describe('getOperationsByCompany()', () => {
        it('should send GET to /pax/operations with the selected company id', () => {
            component.configurationSelectionForm.patchValue({ company: { id: 99, name: 'BigCorp', code: 'BC' } as any }, { emitEvent: true });
            const stubOps = [
                { id: 1, name: 'Terminal A', code: 'TA' },
                { id: 2, name: 'Terminal B', code: 'TB' },
            ];

            (component as any).getOperationsByCompany();

            const req = httpMock.expectOne(r => r.url === `${PAX_API}/operations`);
            expect(req.request.method).toBe('GET');
            expect(req.request.params.get('companyId')).toBe('99');
            req.flush(stubOps);

            expect((component as any).operations()).toEqual(stubOps);
        });

        it('should auto-select the operation when exactly one is returned', () => {
            component.configurationSelectionForm.patchValue({ company: { id: 3, name: 'SmallCorp', code: 'SC' } as any }, { emitEvent: true });
            const single = [{ id: 11, name: 'Sole Terminal', code: 'ST' }];

            (component as any).getOperationsByCompany();

            httpMock.expectOne(r => r.url === `${PAX_API}/operations`).flush(single);

            expect(component.selectedOperation).toEqual(single[0]);
        });
    });

    describe('getOperationsByCountry()', () => {
        it('should send GET to /pax/country-operations with countryId and subregionId params', () => {
            component.configurationSelectionForm.patchValue({ country: { id: 8, name: 'Netherlands', code: 'NL' } as any }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ subregion: { id: 3, name: 'Benelux', code: 'BX' } as any }, { emitEvent: true });
            const stubOps = [{ id: 5, name: 'Op C', code: 'OC' }];

            (component as any).getOperationsByCountry();

            const req = httpMock.expectOne(r => r.url === `${PAX_API}/country-operations`);
            expect(req.request.method).toBe('GET');
            expect(req.request.params.get('countryId')).toBe('8');
            expect(req.request.params.get('subregionId')).toBe('3');
            req.flush(stubOps);

            expect((component as any).operations()).toEqual(stubOps);
        });
    });

    describe('loading and populating', () => {
        it('should populate companies without auto-selecting when multiple companies are returned', () => {
            component.configurationSelectionForm.patchValue({ country: { id: 5, name: 'Italy', code: 'IT' } as any }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ subregion: { id: 2, name: 'Europe', code: 'EU' } as any }, { emitEvent: true });
            const stubCompanies = [
                { id: 20, name: 'AirBrand', code: 'AB' },
                { id: 21, name: 'SkyLine', code: 'SL' },
            ];

            (component as any).getCompaniesByCountry();

            httpMock.expectOne(r => r.url === `${PAX_API}/companies`).flush(stubCompanies);

            expect((component as any).companies()).toEqual(stubCompanies);
            expect(component.selectedCompany).toBeFalsy();
        });

        it('should populate operations without auto-selecting when multiple operations are returned via country', () => {
            component.configurationSelectionForm.patchValue({ country: { id: 8, name: 'Netherlands', code: 'NL' } as any }, { emitEvent: true });
            component.configurationSelectionForm.patchValue({ subregion: { id: 3, name: 'Benelux', code: 'BX' } as any }, { emitEvent: true });
            const stubOps = [
                { id: 5, name: 'Op C', code: 'OC' },
                { id: 6, name: 'Op D', code: 'OD' },
            ];

            (component as any).getOperationsByCountry();

            httpMock.expectOne(r => r.url === `${PAX_API}/country-operations`).flush(stubOps);

            expect((component as any).operations()).toEqual(stubOps);
            expect(component.selectedOperation).toBeNull();
        });
    });
});
