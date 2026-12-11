import { Component, DestroyRef, EventEmitter, inject, OnInit, Output, ViewChild } from '@angular/core';
import { NgForm, FormsModule } from '@angular/forms';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { ICompany } from 'app/shared/models/company.model';
import { IRegion } from 'app/shared/models/region.model'
import { ICountry } from 'app/shared/models/country.model';
import { HelperService } from 'app/core/services/helper.service';
import { PaxConfigurationService } from '../../../services/pax-configuration.service';
import { _isEqual } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgSelectComponent, NgHeaderTemplateDirective, NgOptionTemplateDirective, NgMultiLabelTemplateDirective } from '@ng-select/ng-select';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatError } from '@angular/material/form-field';
import { MatTooltip } from '@angular/material/tooltip';
import { PaxCheckPipe } from 'app/shared/pipes/pax-check.pipe';

@Component({
    selector: 'jhi-pax-overview-selection',
    templateUrl: './pax-overview-selection.component.html',
    styleUrls: ['../../../pax-management.scss'],
    standalone: true,
    imports: [
        FormsModule,
        NgSelectComponent,
        NgHeaderTemplateDirective,
        MatCheckbox,
        NgOptionTemplateDirective,
        NgMultiLabelTemplateDirective,
        MatError,
        MatTooltip,
        PaxCheckPipe,
    ],
})
export class PaxOverviewSelectionComponent implements OnInit {
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    paxConfigService = inject(PaxConfigurationService);
    helperService = inject(HelperService);

    @ViewChild('configurationForm', { static: true }) configurationForm: NgForm;
    @Output() configurationSelected = new EventEmitter<IPaxOverviewSelection>();

    private readonly destroyRef = inject(DestroyRef);

    selectedSubregions: IRegion[];
    selectedCountries: ICountry[];
    selectedCompanies: ICompany[];

    subregions: IRegion[];
    countries: ICountry[];
    companies: ICompany[];

    allSubregionsAreSelected: boolean;
    allCountriesAreSelected: boolean;
    allCompaniesAreSelected: boolean;

    configurationEmitted: boolean;
    sessionStorageConfiguration: IPaxOverviewSelection;

    ngOnInit() {
        this.listenToFormChanges();
        this.getConfigurationFromSessionStorage();
        this.getSubregions();
    }

    listenToFormChanges(): void {
        this.configurationForm.statusChanges
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                if (this.configurationEmitted) {
                    this.configurationSelected.emit(null);
                    this.configurationEmitted = false;
                }
            });
    }

    getConfigurationFromSessionStorage(): void {
        this.sessionStorageConfiguration = JSON.parse(sessionStorage.getItem('configuration'));
        if (!this.sessionStorageConfiguration) {
            return;
        }
        sessionStorage.removeItem('configuration');
    }

    getSubregions(): void {
        this.paxConfigService.getSubregions()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.subregions = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name'], 'shortName');

                if (this.hasOnlyOneSubregion()) {
                    this.selectedSubregions = this.subregions;
                    this.getCountriesBySubregions();
                } else if (this.sessionStorageConfiguration?.subregions) {
                    this.selectedSubregions = this.sessionStorageConfiguration.subregions;
                    this.getCountriesBySubregions();
                }
            });
    }

    getCountriesBySubregions(): void {
        const params = {
            subregionIds: this.selectedSubregions.map(cl => cl.id),
        };

        this.paxConfigService.getCountriesBySubregion(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.countries = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);

                if (this.hasOnlyOneCountry()) {
                    this.selectedCountries = this.countries;
                    this.getCompaniesByCountry();
                } else if (this.sessionStorageConfiguration?.countries) {
                    this.selectedCountries = this.sessionStorageConfiguration.countries;
                    this.getCompaniesByCountry();
                }
            });
    }

    getCompaniesByCountry(): void {
        const params = {
            countryIds: this.selectedCountries.map(country => country.id),
            subregionIds: this.selectedSubregions.map(s => s.id),
        };

        this.paxConfigService.getCompaniesByCountry(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.companies = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);

                if (this.hasOnlyOneCompany()) {
                    this.selectedCompanies = [this.companies[0]];
                    this.emitSelectedConfiguration();
                } else if (this.sessionStorageConfiguration?.companies?.length) {
                    this.selectedCompanies = this.sessionStorageConfiguration.companies;
                    this.emitSelectedConfiguration();
                }

                delete this.sessionStorageConfiguration;
            });
    }

    emitSelectedConfiguration(): void {
        setTimeout(() => {
            const formControls = this.configurationForm.form.controls;
            const formControlsArray = Object.keys(formControls).map(key => formControls[key]);

            if (formControlsArray.some(ctrl => !ctrl.value)) {
                return;
            }

            const configuration: IPaxOverviewSelection = {
                subregions: this.selectedSubregions,
                countries: this.selectedCountries,
                companies: this.selectedCompanies,
            };

            this.configurationSelected.emit(configuration);
            this.configurationEmitted = true;
        });
    }

    onSubregionChange(): void {
        if (this.selectedSubregions?.length) {
            this.getCountriesBySubregions();
        }
        this.clearCountryAndSubfields();
    }

    onCountryChange(): void {
        this.getCompaniesByCountry();
        this.clearCompanyAndSubfields();
    }

    onCompanyChange(): void {
        this.allCompaniesAreSelected = _isEqual(this.selectedCompanies, this.companies);
        if (this.selectedCompanies?.length) {
            this.emitSelectedConfiguration();
        } else {
            this.configurationSelected.emit(null);
        }
    }

    hasOnlyOneSubregion(): boolean {
        return !!this.subregions && this.subregions.length === 1;
    }

    hasOnlyOneCompany(): boolean {
        return !!this.companies && this.companies.length === 1;
    }

    hasOnlyOneCountry(): boolean {
        return !!this.countries && this.countries.length === 1;
    }

    isPeriodDisabled(): boolean {
        return !this.selectedCompanies?.length;
    }

    selectDeselectAll(options: string): void {
        switch (options) {
            case 'subregions':
                this.selectDeselectSubregions();
                break;
            case 'countries':
                this.selectDeselectCountries();
                break;
            case 'companies':
                this.selectDeselectCompanies();
                break;
        }
    }

    private selectDeselectSubregions() {
        if (this.allSubregionsAreSelected) {
            this.allSubregionsAreSelected = false;
            delete this.selectedSubregions;
            this.clearCountryAndSubfields();
        } else {
            this.allSubregionsAreSelected = true;
            this.selectedSubregions = this.subregions;
            this.onSubregionChange();
        }
    }

    private selectDeselectCountries() {
        if (this.allCountriesAreSelected) {
            this.allCountriesAreSelected = false;
            delete this.selectedCountries;
            this.clearCompanyAndSubfields();
        } else {
            this.allCountriesAreSelected = true;
            this.selectedCountries = this.countries;
            this.onCountryChange();
        }
    }

    private selectDeselectCompanies() {
        if (this.allCompaniesAreSelected) {
            this.allCompaniesAreSelected = false;
            delete this.selectedCompanies;
        } else {
            this.allCompaniesAreSelected = true;
            this.selectedCompanies = this.companies;
            this.emitSelectedConfiguration();
        }
    }

    checkAllSubregionSelected(item: IRegion): void {
        const selectedData = this.selectedSubregions?.find(data => data?.id === item?.id);
        const length = selectedData ? ((this.selectedSubregions?.length || 0 ) - 1) : ((this.selectedSubregions?.length || 0 ) + 1);
        this.allCountriesAreSelected = false;
        this.allCompaniesAreSelected = false;
        this.allSubregionsAreSelected =
            !!this.subregions && !!this.selectedSubregions && this.subregions.length === length;
    }

    checkAllCountrySelected(item: ICountry): void {
        const selectedData = this.selectedCountries?.find(data => data?.id === item?.id);
        const length = selectedData ? ((this.selectedCountries?.length || 0 ) - 1) : ((this.selectedCountries?.length || 0 ) + 1);
        this.allCompaniesAreSelected = false;
        this.allCountriesAreSelected =
            !!this.countries && !!this.selectedCountries && this.countries.length === length;
    }

    checkAllCompanySelected(item: ICompany): void {
        const selectedData = this.selectedCompanies?.find(data => data?.id === item?.id);
        const length = selectedData ? ((this.selectedCompanies?.length || 0 ) - 1) : ((this.selectedCompanies?.length || 0 ) + 1);
        this.allCompaniesAreSelected =
            !!this.companies && !!this.selectedCompanies && this.companies.length === length;
    }

    private clearSubregion(): void {
        this.selectedSubregions = null;
    }

    private clearCountry(): void {
        this.selectedCountries = null;
    }

    private clearCompany(): void {
        this.selectedCompanies = null;
        this.allCompaniesAreSelected = false;
    }

    clearSubregionAndSubfields(): void {
        this.clearSubregion();
        this.clearCountry();
        this.clearCompany();
    }

    clearCountryAndSubfields(): void {
        this.clearCountry();
        this.clearCompany();
    }

    clearCompanyAndSubfields(): void {
        this.clearCompany();
    }

    compareObjects(o1: any, o2: any): boolean {
        if (typeof o1 === 'string' && typeof o2 === 'string') {
            return o1 === o2;
        } else if (!!o1 && !!o2 && !!o1.id && !!o2.id) {
            return o1.id === o2.id;
        } else if (!!o1 && !!o2 && !!o1.code && !!o2.code) {
            return o1.code === o2.code;
        } else {
            return !!o1 && !!o2;
        }
    }
}
