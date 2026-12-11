import { NgClass } from '@angular/common';
import { Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { MatCheckbox, MatCheckboxChange } from '@angular/material/checkbox';
import { MatTooltip } from '@angular/material/tooltip';
import { NgHeaderTemplateDirective, NgMultiLabelTemplateDirective, NgOptionTemplateDirective, NgSelectComponent } from '@ng-select/ng-select';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { HelperService } from 'app/core/services/helper.service';
import { DATE_FORMAT } from 'app/shared/constants/input.constants';
import { ICluster } from 'app/shared/models/cluster.model';
import { ICompany } from 'app/shared/models/company.model';
import { ICountry } from 'app/shared/models/country.model';
import { ReportConfigurationFormField, ReportConfigurationFormFieldOptions, ReportConfigurationFormFieldType } from 'app/shared/models/form-field.model';
import { ReportFormSection } from 'app/shared/models/form-section.model';
import { IOperation } from 'app/shared/models/operation.model';
import { IRegion } from 'app/shared/models/region.model';
import { ICountryParameter, IOperationsParameter, IReportConfiguration } from 'app/core/features/self-service-reporting/models/report-configuration.model';
import { IReportingRow } from 'app/core/features/self-service-reporting/models/reporting-table-row.model';
import { IsSSRFieldDisabledPipe } from 'app/core/features/self-service-reporting/pipes/is-ssr-field-disabled.pipe';
import { SSRCalendarBoundaryPipe } from 'app/core/features/self-service-reporting/pipes/ssr-calendar-boundary.pipe';
import { SSRFieldTooltipPipe } from 'app/core/features/self-service-reporting/pipes/ssr-field-tooltip.pipe';
import { _cloneDeep, _isEqual } from 'app/shared/services/lodash-utils/utils';
import { moment } from 'app/shared/services/moment-util';
import { getFirstDayOfMonth } from 'ngx-bootstrap/chronos';
import { Calendar, CalendarModule } from 'primeng/calendar';
import { ReportingService } from '../../../../services/reporting.service';
import { OrganicGrowthOverviewService } from 'app/core/features/organic-growth/services/organic-growth-overview.service';
import { OG_MONTHLY_DIFFERENCES_REPORT_NAME } from 'app/core/features/self-service-reporting/constants/og-monthly-differences-report.constants';
import { ORGANIC_GROWTH_DISCREPANCY_REPORT_NAME } from 'app/core/features/self-service-reporting/constants/organic-growth-discrepancy-report.constants';

@Component({
    selector: 'jhi-report-configuration',
    templateUrl: './report-configuration.component.html',
    styleUrl: './report-configuration.component.scss',
    standalone: true,
    imports: [
        FormsModule,
        NgClass,
        MatTooltip,
        MatCheckbox,
        NgSelectComponent,
        NgHeaderTemplateDirective,
        NgOptionTemplateDirective,
        NgMultiLabelTemplateDirective,
        CalendarModule,
        IsSSRFieldDisabledPipe,
        SSRFieldTooltipPipe,
        SSRCalendarBoundaryPipe,
    ],
})
export class ReportConfigurationComponent implements OnInit {
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    reportingService = inject(ReportingService);
    helperService = inject(HelperService);
    organicGrowthOverviewService = inject(OrganicGrowthOverviewService);

    @ViewChild('configurationForm', {static: true}) configurationForm: NgForm;
    @Output() configurationSelected = new EventEmitter<{ configuration: IReportConfiguration; isValid: boolean }>();
    @Input() set panelData(value: IReportingRow) {
        if (value) {
            this._panelData = value;
            this.getFormSection(this._panelData.reportName);
            if (!this.section?.fields?.length) {
                this.configurationSelected.emit(null);
                return;
            }
            this.getSubRegions();
            this.configurationForm?.resetForm();
        }
    }
    _panelData: IReportingRow;
    section: ReportFormSection;
    fields: ReportConfigurationFormField[];
    subRegions: IRegion[];
    countries: ICountry[];
    companies: ICompany[];
    operations: IOperation[];

    allSubRegionsAreSelected: boolean;
    allCountriesAreSelected: boolean;
    allCompaniesAreSelected: boolean;
    allOperationsAreSelected: boolean;
    configurationEmitted: boolean;
    currentDate: Date;
    ogMaxDate: Date;
    ogMinDate: Date;
    ogDisabledDates: Date[] = [];
    destroyRef = inject(DestroyRef);

    ngOnInit(): void {
        this.currentDate = getFirstDayOfMonth(new Date());
        this.listenToFormChanges();
    }

    getFormSection(reportType: string) {
        this.section = _cloneDeep(this.reportingService.getFormSection(reportType));
        this.fields = this.section?.fields;
        this.resetOgPeriodBoundaries();
        if (this.usesOgPeriodBoundaries()) {
            this.loadOrganicGrowthPeriods();
        }
    }

    getFieldValue(field: ReportConfigurationFormFieldType) {
        const formField = this.fields.find(x => x.field === field);
        return formField ? formField.formControl : formField;
    }

    setFieldValue(field: ReportConfigurationFormFieldType, value): any {
        const index = this.fields.findIndex(x => x.field === field);
        this.fields[index].formControl = value;
    }

    private hasField(field:  ReportConfigurationFormFieldType): boolean {
        return this.fields?.some(formField => formField.field === field) || false;
    }

    public fieldHasParent(field: ReportConfigurationFormField): boolean {
        return !!field.parentField;
    }

    public parentFieldIsEmpty(field: ReportConfigurationFormField): boolean {
        const parentFieldCtrl = this.fields.find(x => x.field === field.parentField);
        return !parentFieldCtrl?.formControl?.length;
    }

    isAllLocationChecked(): boolean {
        const allLocation = this.getFieldValue('allLocations');
        return !!allLocation;
    }

    isFullHistoricalChecked(): boolean {
        const fullHistorical = this.getFieldValue('fullHistorical');
        return !!fullHistorical;
    }

    listenToFormChanges(): void {
        if (!this.configurationForm) {
            return;
        }
        this.configurationForm.statusChanges
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => {
            if (this.configurationEmitted) {
                this.configurationSelected.emit(null);
                this.configurationEmitted = false;
            }
        });
    }

    getSubRegions(): void {
        this.reportingService.getSubRegions()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
            this.subRegions = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
            if (this.hasOnlyOneSubRegion()) {
                this.setFieldValue('subRegion', this.subRegions);
                this.getCountriesBySubRegion();
            }
        });
    }

    getCountriesBySubRegion(): void {
        const subRegions = this.getFieldValue('subRegion');
        const params = {
            subregions: subRegions.map(s => s.id),
        };

        this.reportingService.getCountriesBySubRegion(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
            this.countries = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
            if (this.hasOnlyOneCountry()) {
                this.setFieldValue('country', this.countries);
                this.getCompanies();
            }
        });
    }

    getCompanies(): void {
        const subRegions = this.getFieldValue('subRegion');
        const countries = this.getFieldValue('country');
        const params: ICountryParameter = {
            subregions: subRegions.map(subregion => subregion.id),
            countries: countries.map(country => country.id),
        };

        this.reportingService.getCompanies(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
            this.companies = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
            if (this.hasOnlyOneCompany()) {
                this.setFieldValue('company', this.companies);
                if (this.hasField('operation')) {
                    this.getOperationsByCountriesAndCompaniesForSsr();
                }
            }
        });
    }

    getOperationsByCountriesAndCompaniesForSsr(): void {
        const countries = this.getFieldValue('country');
        const companies = this.getFieldValue('company');
        const params: IOperationsParameter = {
            countries: countries?.map(country => country.id) || [],
            companies: companies?.map(company => company.id) || [],
        };

        this.reportingService.getOperationsByCountriesAndCompaniesForSsr(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
            this.operations = this.helperService.addLabelAndSortByCode(resp.body, ['code', 'name']);
            if (this.hasOnlyOneOperation()) {
                this.setFieldValue('operation', this.operations);
                this.emitSelectedConfiguration();
            }
        });
    }

    emitSelectedConfiguration(): void {
        setTimeout(() => {
            const configuration: IReportConfiguration = {
                subregions: this.getIds(this.getFieldValue('subRegion')),
                countries: this.getIds(this.getFieldValue('country')),
                companies: this.getIds(this.getFieldValue('company')),
                operations: this.getIds(this.getFieldValue('operation')),
                fromDate: this.toISOString(this.getFieldValue('startDate')),
                toDate: this.toISOString(this.getFieldValue('endDate')),
                allLocationsSelected: this.getFieldValue('allLocations') || false,
                allPeriodsSelected: this.getFieldValue('fullHistorical') || false,
            };

            this.configurationSelected.emit({ configuration, isValid: this.configurationForm.valid });
            this.configurationEmitted = true;
        });
    }

    private toISOString(date: Date): string {
        if (date) {
            return moment(date).format(DATE_FORMAT);
        }
        return '';
    }

    private getIds(selectedItems: any[]): number[] {
        if (selectedItems?.length) {
            const ids = selectedItems.map(x => x.id);
            return ids;
        }
        return [];
    }

    onLocationChange(event: MatCheckboxChange): void {
        if (event.checked) {
            this.clearSubRegionAndSubfields();
            this.emitSelectedConfiguration();
        } else {
            this.getSubRegions();
        }
    }

    onFullHistoricalChange(event: MatCheckboxChange): void {
        this.clearDates();
        this.emitSelectedConfiguration();
    }

    onSubRegionChange(): void {
        const subRegions = this.getFieldValue('subRegion');
        if (subRegions?.length) {
            this.getCountriesBySubRegion();
        }
        this.clearCountryAndSubfields();
    }

    onCountryChange(): void {
        const countries = this.getFieldValue('country');
        if (countries?.length) {
            this.getCompanies();
        }
        this.clearCompanyAndSubfields();
    }

    onCompanyChange(): void {
        this.allCompaniesAreSelected = _isEqual(this.getFieldValue('company'), this.companies);
        if (this.hasField('operation') && this.getFieldValue('company')?.length) {
            this.getOperationsByCountriesAndCompaniesForSsr();
        }

        this.clearOperation();
        this.emitSelectedConfiguration();
    }

    onOperationChange(): void {
        this.allOperationsAreSelected = _isEqual(this.getFieldValue('operation'), this.operations);
        this.emitSelectedConfiguration();
    }

    onDateChange(value, field: ReportConfigurationFormField) {
        this.setFieldValue(field.field, value);
        this.emitSelectedConfiguration();
    }

    onClose(calendarInput: Calendar): void {
        calendarInput?.inputfieldViewChild?.nativeElement?.blur();
    }

    hasOnlyOneSubRegion(): boolean {
        return !!this.subRegions && this.subRegions.length === 1;
    }

    hasOnlyOneCompany(): boolean {
        return !!this.companies && this.companies.length === 1;
    }

    hasOnlyOneCountry(): boolean {
        return !!this.countries && this.countries.length === 1;
    }

    hasOnlyOneOperation(): boolean {
        return !!this.operations && this.operations.length === 1;
    }

    isCountryDisabled(): boolean {
        const subRegions = this.getFieldValue('subRegion');
        return !subRegions?.length || this.hasOnlyOneCountry();
    }

    isCompanyDisabled(): boolean {
        const countries = this.getFieldValue('country');
        return !countries?.length || this.hasOnlyOneCompany();
    }

    selectDeselectAll(options?: ReportConfigurationFormFieldOptions): void {
        switch (options) {
            case 'subRegions':
                this.selectDeselectSubRegions();
                break;
            case 'countries':
                this.selectDeselectCountries();
                break;
            case 'companies':
                this.selectDeselectCompanies();
                break;
            case 'operations':
                this.selectDeselectOperations();
                break;
        }
    }

    private selectDeselectSubRegions() {
        if (this.allSubRegionsAreSelected) {
            this.allSubRegionsAreSelected = false;
            this.clearSubRegion();
            this.clearCountryAndSubfields();
        } else {
            this.allSubRegionsAreSelected = true;
            this.setFieldValue('subRegion', this.subRegions);
            this.onSubRegionChange();
            this.emitSelectedConfiguration();
        }
    }

    private selectDeselectCountries() {
        if (this.allCountriesAreSelected) {
            this.allCountriesAreSelected = false;
            this.clearCountry();
            this.clearCompanyAndSubfields();
        } else {
            this.allCountriesAreSelected = true;
            this.setFieldValue('country', this.countries);
            this.onCountryChange();
            this.emitSelectedConfiguration();
        }
    }

    private selectDeselectCompanies() {
        if (this.allCompaniesAreSelected) {
            this.allCompaniesAreSelected = false;
            this.clearCompany();
        } else {
            this.allCompaniesAreSelected = true;
            this.setFieldValue('company', this.companies);
            this.onCompanyChange();
        }
    }

    private selectDeselectOperations() {
        if (this.allOperationsAreSelected) {
            this.allOperationsAreSelected = false;
            this.clearOperation();
        } else {
            this.allOperationsAreSelected = true;
            this.setFieldValue('operation', this.operations);
            this.emitSelectedConfiguration();
        }
    }

    isSubRegionsSelected(subRegion: ICluster): boolean {
        const selectedSubRegions = this.getFieldValue('subRegion');
        this.allSubRegionsAreSelected = this.subRegions?.length === selectedSubRegions?.length;

        return selectedSubRegions?.some(cluster => cluster.id === subRegion.id) ?? false;
    }

    isCountrySelected(country: ICountry): boolean {
        const selectedCountries = this.getFieldValue('country') as ICountry[];
        this.allCountriesAreSelected = this.countries?.length === selectedCountries?.length;

        return selectedCountries?.some(selectedCountry => selectedCountry.id === country.id) ?? false;
    }

    isCompanySelected(company: ICompany): boolean {
        const selectedCompanies = this.getFieldValue('company') as ICompany[];
        this.allCompaniesAreSelected = this.companies?.length === selectedCompanies?.length;

        return selectedCompanies?.some(selectedCompany => selectedCompany.id === company.id) ?? false;
    }

    isOperationSelected(operation: IOperation): boolean {
        const selectedOperations = this.getFieldValue('operation') as IOperation[];
        this.allOperationsAreSelected = this.operations?.length === selectedOperations?.length;

        return selectedOperations?.some(selectedOperation => selectedOperation.id === operation.id) ?? false;
    }

    clearField(field: ReportConfigurationFormField) {
        this.setFieldValue(field.field, null);
    }

    private clearSubRegion(): void {
        this.setFieldValue('subRegion', null);
    }

    private clearCountry(): void {
        this.setFieldValue('country', null);
    }

    private clearCompany(): void {
        this.setFieldValue('company', null);
        this.allCompaniesAreSelected = false;
    }

    private clearOperation(): void {
        if (!this.hasField('operation')) return;

        this.setFieldValue('operation', null);
        this.allOperationsAreSelected = false;
    }

    clearSubRegionAndSubfields(): void {
        this.clearSubRegion();
        this.clearCountry();
        this.clearCompany();
        this.clearOperation();
    }

    clearCountryAndSubfields(): void {
        this.clearCountry();
        this.clearCompany();
        this.clearOperation();
    }

    clearCompanyAndSubfields(): void {
        this.clearCompany();
        this.clearOperation();
    }

    clearDates(): void {
        const dateFields = this.fields.filter(x => x.inputType === 'date' || x.inputType === 'month');
        for (const date of dateFields) {
            this.setFieldValue(date.field, null);
        }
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

    usesOgPeriodBoundaries(): boolean {
        const reportName = this._panelData?.reportName?.toLowerCase();
        return reportName === OG_MONTHLY_DIFFERENCES_REPORT_NAME.toLowerCase()
            || reportName === ORGANIC_GROWTH_DISCREPANCY_REPORT_NAME.toLowerCase();
    }

    getOgFromMaxDate(): Date | null {
        const endDate = this.getFieldValue('endDate') as Date | null | undefined;
        if (!this.ogMaxDate && !endDate) {
            return null;
        }
        if (!this.ogMaxDate) {
            return endDate ?? null;
        }
        if (!endDate) {
            return this.ogMaxDate;
        }
        return endDate.getTime() < this.ogMaxDate.getTime() ? endDate : this.ogMaxDate;
    }

    private resetOgPeriodBoundaries(): void {
        this.ogMaxDate = null;
        this.ogMinDate = null;
        this.ogDisabledDates = [];
    }

    private loadOrganicGrowthPeriods(): void {
        this.organicGrowthOverviewService.getPeriods()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: periods => {
                    const periodNumbers = periods?.map(period => period.period).filter(Boolean).sort((a, b) => a - b) ?? [];
                    if (!periodNumbers.length) {
                        this.ogMaxDate = this.currentDate;
                        return;
                    }
                    this.ogMinDate = this.periodToDate(periodNumbers[0]);
                    this.ogMaxDate = this.periodToDate(periodNumbers[periodNumbers.length - 1]);
                    this.ogDisabledDates = this.getDisabledDatesForPeriods(periodNumbers);
                },
                error: () => {
                    this.ogMaxDate = this.currentDate;
                    this.ogMinDate = null;
                    this.ogDisabledDates = [];
                }
            });
    }

    private periodToDate(period: number): Date {
        const periodValue = period.toString().padStart(6, '0');
        const year = Number.parseInt(periodValue.slice(0, 4), 10);
        const month = Number.parseInt(periodValue.slice(4, 6), 10) - 1;
        return new Date(year, month, 1);
    }

    private getDisabledDatesForPeriods(periodNumbers: number[]): Date[] {
        const availablePeriods = new Set(periodNumbers);
        const disabledDates: Date[] = [];
        let currentPeriod = periodNumbers[0];
        while (currentPeriod <= periodNumbers[periodNumbers.length - 1]) {
            if (!availablePeriods.has(currentPeriod)) {
                disabledDates.push(this.periodToDate(currentPeriod));
            }
            currentPeriod = this.incrementPeriod(currentPeriod);
        }
        return disabledDates;
    }

    private incrementPeriod(period: number): number {
        const year = Math.floor(period / 100);
        const month = period % 100;
        if (month === 12) {
            return (year + 1) * 100 + 1;
        }
        return year * 100 + month + 1;
    }
}
