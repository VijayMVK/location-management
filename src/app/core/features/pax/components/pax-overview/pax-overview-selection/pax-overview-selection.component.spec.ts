import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxOverviewSelectionComponent } from './pax-overview-selection.component';
import { PaxConfigurationService } from '../../../services/pax-configuration.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { HelperService } from 'app/core/services/helper.service';
import { of } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { NgSelectModule } from '@ng-select/ng-select';
import { PaxCheckPipe } from 'app/shared/pipes/pax-check.pipe';

describe('PaxOverviewSelectionComponent', () => {
    let component: PaxOverviewSelectionComponent;
    let fixture: ComponentFixture<PaxOverviewSelectionComponent>;

    const mockPaxConfigService = {
        getSubregions: jest.fn(),
        getCountriesBySubregion: jest.fn(),
        getCompaniesByCountry: jest.fn(),
    };

    const mockHelperService = {
        addLabelAndSortByCode: jest.fn(),
    };

    const mockLocationManagementTrackByService = { trackById: jest.fn() };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            schemas: [NO_ERRORS_SCHEMA],
            imports: [PaxOverviewSelectionComponent, PaxCheckPipe, FormsModule, MatCheckboxModule, MatTooltipModule, MatButtonModule, MatFormFieldModule, NgSelectModule],
            providers: [
                { provide: PaxConfigurationService, useValue: mockPaxConfigService },
                { provide: HelperService, useValue: mockHelperService },
                { provide: LocationManagementTrackByService, useValue: mockLocationManagementTrackByService },
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(PaxOverviewSelectionComponent);
        component = fixture.componentInstance;
        mockPaxConfigService.getSubregions.mockReturnValue(of([{ id: 1, name: 'Subregion 1', code: 'SR1' }]));
        mockPaxConfigService.getCountriesBySubregion.mockReturnValue(of([{ id: 1, name: 'Country 1', code: 'C1' }]));
        mockPaxConfigService.getCompaniesByCountry.mockReturnValue(of([{ id: 1, name: 'Company 1', code: 'C1' }]));
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should get configuration from sessionStorage', () => {
        const mockConfig = {
            subregions: [{ id: 1, name: 'Subregion 1' }],
            countries: [{ id: 1, name: 'Country 1' }],
            companies: [{ id: 1, name: 'Company 1' }],
        };
        sessionStorage.setItem('configuration', JSON.stringify(mockConfig));
        component.getConfigurationFromSessionStorage();
        expect(component.sessionStorageConfiguration).toEqual(mockConfig);
        sessionStorage.removeItem('configuration');
    });

    it('should get subregions', () => {
        const mockSubregions = [{ id: 1, name: 'Subregion 1', code: 'SR1' }];
        mockPaxConfigService.getSubregions.mockReturnValue(of({ body: mockSubregions }));
        mockHelperService.addLabelAndSortByCode.mockReturnValue(mockSubregions);
        component.getSubregions();
        expect(component.subregions).toEqual(mockSubregions);
    });

    it('should get countries by subregion', () => {
        const mockCountries = [{ id: 1, name: 'Country 1', code: 'C1' }];
        mockPaxConfigService.getCountriesBySubregion.mockReturnValue(of({ body: mockCountries }));
        mockHelperService.addLabelAndSortByCode.mockReturnValue(mockCountries);
        component.selectedSubregions = [{ id: 1, shortName: 'Subregion 1' }];
        component.getCountriesBySubregions();
        expect(component.countries).toEqual(mockCountries);
    });

    it('should get companies by country', () => {
        const mockCompanies = [{ id: 1, name: 'Company 1', code: 'C1' }];
        mockPaxConfigService.getCompaniesByCountry.mockReturnValue(of({ body: mockCompanies }));
        mockHelperService.addLabelAndSortByCode.mockReturnValue(mockCompanies);
        component.selectedCountries = [{ id: 1, name: 'Country 1' }];
        component.getCompaniesByCountry();
        expect(component.companies).toEqual(mockCompanies);
    });

    it('should emit configuration if all fields are filled', (done) => {
        const mockConfig = {
            subregions: [{ id: 1, name: 'Subregion 1' }],
            countries: [{ id: 1, name: 'Country 1' }],
            companies: [{ id: 1, name: 'Company 1' }],
        };
        jest.spyOn(component.configurationSelected, 'emit');
        component.selectedSubregions = mockConfig.subregions;
        component.selectedCountries = mockConfig.countries;
        component.selectedCompanies = mockConfig.companies;

        component.emitSelectedConfiguration();
        setTimeout(() => {
            expect(component.configurationSelected.emit).toHaveBeenCalledWith(mockConfig);
            done();
        }, 0);
    });

    it('should handle select/deselect all subregions', () => {
        component.subregions = [{ id: 1, shortName: 'Subregion 1' }];
        component.allSubregionsAreSelected = false;
        component.selectDeselectAll('subregions');
        expect(component.selectedSubregions).toEqual(component.subregions);
    });

    it('should handle select/deselect all countries', () => {
        component.countries = [{ id: 1, name: 'Country 1' }];
        component.allCountriesAreSelected = false;
        component.selectDeselectAll('countries');
        expect(component.selectedCountries).toEqual(component.countries);
    });

    it('should handle select/deselect all companies', () => {
        component.companies = [{ id: 1, name: 'Company 1' }];
        component.allCompaniesAreSelected = false;
        component.selectDeselectAll('companies');
        expect(component.selectedCompanies).toEqual(component.companies);
    });

    it('should check if all subregions are selected', () => {
        const item = { id: 1, name: 'Subregion 1' };
        component.selectedSubregions = [item];
        component.subregions = [item];
        component.checkAllSubregionSelected(item);
        expect(component.allSubregionsAreSelected).toBe(false);
    });

    it('should check if all countries are selected', () => {
        const item = { id: 1, name: 'Country 1' };
        component.selectedCountries = [item];
        component.countries = [item];
        component.checkAllCountrySelected(item);
        expect(component.allCountriesAreSelected).toBe(false);
    });

    it('should check if all companies are selected', () => {
        const item = { id: 1, name: 'Company 1' };
        component.selectedCompanies = [item];
        component.companies = [item];
        component.checkAllCompanySelected(item);
        expect(component.allCompaniesAreSelected).toBe(false);
    });

    it('should clear subregion, country, and company fields', () => {
        component.selectedSubregions = [{ id: 1, shortName: 'Subregion 1' }];
        component.selectedCountries = [{ id: 1, name: 'Country 1' }];
        component.selectedCompanies = [{ id: 1, name: 'Company 1' }];
        component.clearSubregionAndSubfields();
        expect(component.selectedSubregions).toBeNull();
        expect(component.selectedCountries).toBeNull();
        expect(component.selectedCompanies).toBeNull();
    });

    it('should compare objects correctly', () => {
        const obj1 = { id: 1, code: 'A' };
        const obj2 = { id: 1, code: 'A' };
        expect(component.compareObjects(obj1, obj2)).toBe(true);

        const obj3 = { id: 2, code: 'B' };
        expect(component.compareObjects(obj1, obj3)).toBe(false);
    });
});
