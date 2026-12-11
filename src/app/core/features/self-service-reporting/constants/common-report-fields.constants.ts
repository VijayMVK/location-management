import { ReportConfigurationFormField } from 'app/shared/models/form-field.model';

export const ALL_LOCATIONS_BASE_FIELD: ReportConfigurationFormField = {
    label: 'All locations',
    field: 'allLocations',
    formControlName: 'allLocations',
    inputType: 'checkbox',
    onChange: 'onLocationChange'
};

export const SUB_REGION_BASE_FIELD: ReportConfigurationFormField = {
    label: 'Sub Region',
    field: 'subRegion',
    formControlName: 'sub region',
    inputType: 'multiselect',
    options: 'subRegions',
    onChange: 'onSubRegionChange',
    optionSelected: 'isSubRegionsSelected',
    allOptionSelected: 'allSubRegionsAreSelected'
};

export const COUNTRY_BASE_FIELD: ReportConfigurationFormField = {
    label: 'Country',
    field: 'country',
    formControlName: 'countries',
    inputType: 'multiselect',
    options: 'countries',
    onChange: 'onCountryChange',
    optionSelected: 'isCountrySelected',
    allOptionSelected: 'allCountriesAreSelected',
    parentField: 'subRegion'
};

export const COMPANY_BASE_FIELD: ReportConfigurationFormField = {
    label: 'Company',
    field: 'company',
    formControlName: 'companies',
    inputType: 'multiselect',
    options: 'companies',
    onChange: 'onCompanyChange',
    optionSelected: 'isCompanySelected',
    allOptionSelected: 'allCompaniesAreSelected',
    parentField: 'country'
};

export const OPERATION_BASE_FIELD: ReportConfigurationFormField = {
    label: 'Operation',
    field: 'operation',
    formControlName: 'operations',
    inputType: 'multiselect',
    options: 'operations',
    onChange: 'onOperationChange',
    optionSelected: 'isOperationSelected',
    allOptionSelected: 'allOperationsAreSelected',
    parentField: 'company'
};

export const FULL_HISTORICAL_BASE_FIELD: ReportConfigurationFormField = {
    label: 'Full historical PAX up to current month',
    field: 'fullHistorical',
    formControlName: 'fullHistorical',
    inputType: 'checkbox',
    onChange: 'onFullHistoricalChange'
};

export const START_DATE_BASE_FIELD: ReportConfigurationFormField = {
    label: 'From date',
    field: 'startDate',
    formControlName: 'startDate',
    maxField: 'endDate',
    inputType: 'date',
    onChange: 'onDateChange',
    dateFilterMethod: 'startDateFilter'
};

export const END_DATE_BASE_FIELD: ReportConfigurationFormField = {
    label: 'To date',
    field: 'endDate',
    formControlName: 'endDate',
    minField: 'startDate',
    inputType: 'date',
    onChange: 'onDateChange',
    dateFilterMethod: 'endDateFilter'
};

export const START_MONTH_BASE_FIELD: ReportConfigurationFormField = {
    label: 'From Month',
    field: 'startDate',
    formControlName: 'startDate',
    inputType: 'month',
    maxField: 'endDate',
    onChange: 'onDateChange',
    dateFilterMethod: 'startDateFilter'
};

export const END_MONTH_BASE_FIELD: ReportConfigurationFormField = {
    label: 'Up to Month',
    field: 'endDate',
    formControlName: 'endDate',
    inputType: 'month',
    minField: 'startDate',
    onChange: 'onDateChange',
    dateFilterMethod: 'endDateFilter'
};

export const SINGLE_MONTH_BASE_FIELD: ReportConfigurationFormField = {
    label: 'Month',
    field: 'startDate',
    formControlName: 'startDate',
    inputType: 'month',
    maxField: 'currentDate',
    onChange: 'onDateChange',
    dateFilterMethod: 'endDateFilter'
};
