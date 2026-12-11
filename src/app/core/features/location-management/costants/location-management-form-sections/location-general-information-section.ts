import {LocationAddEditFormField} from 'app/shared/models/form-field.model';
import {LocationFormSection} from 'app/shared/models/form-section.model';
import {GATE_TOOLTIP} from 'app/shared/constants/location-management-general.constants';
import {
  SUPPLY_CHAIN_REGION_MANDATORY_BY_BUSINESS_TYPE
} from 'app/shared/constants/supply-chain-region-by-business-type.constants';
import {
  LOCATION_TYPE_MANDATORY_BY_BUSINESS_TYPE
} from 'app/shared/constants/location-type-mandatory-by-business-type.constants';
import {
  SECURITY_ZONE_MANDATORY_BY_BUSINESS_TYPE
} from 'app/shared/constants/security-zone-mandatory-by-business-type.constants';

const REGION: LocationAddEditFormField = {
    label: 'Region',
    field: 'region',
    labelToDisplay: 'label',
    formControlName: 'region',
    inputType: 'dropdown',
    options: 'regions',
    alwaysDisabled: true,
    parentField: 'company',
    validators: ['required'],
    mandatory: true,
    tooltip: 'The region that the company belongs to.'
};

const SUBREGION: LocationAddEditFormField = {
    label: 'Sub Region',
    field: 'subregion',
    labelToDisplay: 'label',
    formControlName: 'subregion',
    inputType: 'dropdown',
    options: 'subregions',
    alwaysDisabled: true,
    parentField: 'company',
    validators: ['required'],
    mandatory: true,
    tooltip: 'The subregion that the company belongs to.'
};

const BUSINESSUNIT: LocationAddEditFormField = {
    label: 'Business Unit',
    field: 'businessUnit',
    labelToDisplay: 'label',
    formControlName: 'businessUnit',
    inputType: 'dropdown',
    options: 'businessUnits',
    alwaysDisabled: true,
    parentField: 'company',
    validators: ['required'],
    mandatory: true,
    tooltip: 'The business unit that the company belongs to.'
};
const CLUSTER: LocationAddEditFormField = {
    label: 'Cluster',
    field: 'cluster',
    labelToDisplay: 'label',
    formControlName: 'cluster',
    inputType: 'dropdown',
    options: 'clusters',
    alwaysDisabled: true,
    alwaysHidden: true,
    parentField: 'company',
    tooltip: 'The cluster that the company belongs to.'
};
const DIVISION: LocationAddEditFormField = {
    label: 'Division',
    field: 'division',
    labelToDisplay: 'label',
    formControlName: 'division',
    inputType: 'dropdown',
    options: 'divisions',
    alwaysDisabled: true,
    alwaysHidden: true,
    parentField: 'company',
    tooltip: 'The division that the company belongs to.'
};
export const LOCATION_GENERAL_INFORMATION_SECTION: LocationFormSection = {
    name: 'Location General Information',
    fields: [
        {
            label: 'Global Shop Code',
            field: 'globalCode',
            formControlName: 'globalCode',
            visibleIf: 'isGlobalShopCodeVisible',
        },
        {
            label: 'Global Code Small',
            field: 'globalCodeSmall',
            formControlName: 'globalCodeSmall',
            visibleIf: 'isGlobalShopCodeVisible'
        },
        {
            label: 'Global Name',
            field: 'globalName',
            formControlName: 'globalName',
            hint: 'globalNameHint',
            inputType: 'text',
            validators: ['globalNameValidator'],
            hasRecommendation: true,
            tooltip: 'The Location Name used to identify the site globally.',
            hasHistory: true
        },
        {
            label: 'Local Name',
            field: 'localStoreName',
            formControlName: 'localStoreName',
            inputType: 'text',
            validators: ['maxLength', 100, 'localNameValidator'],
            hasHistory: true,
            tooltip: 'The Location Name as set in the local ERP.'
        },
        {
            label: 'Company',
            field: 'company',
            labelToDisplay: 'label',
            formControlName: 'company',
            inputType: 'autocomplete',
            isGrouped: true,
            options: 'companies',
            onChange: 'onCompanyChange',
            onSearch: 'onFEFilteringSearch',
            tooltip: 'The company that the location belongs to.'
        },
        {
            label: 'Subcontractor/Equity flag',
            field: 'subcontractor',
            labelToDisplay: 'label',
            formControlName: 'subcontractor',
            inputType: 'radio',
            defaultValue: false,
            options: 'yesNoRadioOptions',
            tooltip: 'Whether the location shall be excluded from Sales Reporting.'
        },
        {
            label: 'Group',
            field: 'group',
            formControlName: 'group',
            inputType: 'text',
            options: 'groups',
            alwaysDisabled: true,
            parentField: 'company',
            tooltip: 'The Avolta group name.'
        },
        {
            label: 'Business Type',
            field: 'businessType',
            formControlName: 'businessType',
            inputType: 'autocomplete',
            onSearch: 'onBusinessTypeSearch',
            hasBEFiltering: true,
            hasStringOptions: true,
            options: 'businessTypes',
            tooltip: 'The Location`s Business Type.'
        },
        {
            label: 'Business Type Level 2',
            field: 'businessTypeLvl2',
            formControlName: 'businessTypeLvl2',
            inputType: 'autocomplete',
            onSearch: 'onBusinessTypeLevel2Search',
            parentField: 'businessType',
            hasBEFiltering: true,
            hasStringOptions: false,
            labelToDisplay: 'label',
            options: 'businessTypesLevel2',
            tooltip: 'The Location`s Business Type Level 2.'
        },
        {
            label: 'Country',
            field: 'country',
            labelToDisplay: 'label',
            formControlName: 'country',
            inputType: 'autocomplete',
            isGrouped: true,
            options: 'countries',
            onSearch: 'onFEFilteringSearch',
            parentField: 'company',
            tooltip: 'The country where the company\'s headquarter is.'
        },
        {
            label: 'City',
            field: 'city',
            labelToDisplay: 'label',
            formControlName: 'city',
            inputType: 'autocomplete',
            isGrouped: true,
            options: 'cities',
            onSearch: 'onFEFilteringSearch',
            parentField: 'country',
            tooltip: 'City where the location is present.'
        },
        REGION,
        SUBREGION,
        BUSINESSUNIT,
        CLUSTER,
        DIVISION,
        {
            label: 'Branch',
            field: 'branch',
            labelToDisplay: 'label',
            formControlName: 'branch',
            inputType: 'autocomplete',
            onSearch: 'onFEFilteringSearch',
            options: 'branches',
            validators: ['branchConditionalRequired'],
            mandatory: 'isBranchMandatory',
            hasHistory: true,
            parentField: 'country',
            tooltip: 'The group of location\'s back-offices. In case of Dufry group, this is mandatory to be filled in. Otherwise, this is not requested to be filled in.'
        },
        {
            label: 'Back-Office',
            field: 'backOffice',
            labelToDisplay: 'label',
            formControlName: 'backOffice',
            inputType: 'autocomplete',
            onSearch: 'onFEFilteringSearch',
            options: 'backOffices',
            validators: ['maxLength', 100, 'backOfficeConditionalRequired'],
            mandatory: 'isBackOfficeMandatory',
            parentField: 'branch',
            tooltip: 'Back-office\'s name of the location. In case of Dufry group, this is mandatory to be filled in. Otherwise, this is not requested to be filled in.'
        },
        {
            label: 'Supply Chain Region',
            field: 'supplyChainRegion',
            formControlName: 'supplyChainRegion',
            inputType: 'autocomplete',
            onSearch: 'onSupplyChainRegionSearch',
            hasBEFiltering: true,
            hasStringOptions: true,
            options: 'supplyChainRegions',
            validators: ['mandatoryByBusinessType'],
            mandatoryByBusinessType: SUPPLY_CHAIN_REGION_MANDATORY_BY_BUSINESS_TYPE,
            tooltip: 'The group of warehouses that supplies this location.'
        },
        {
            label: 'Location type',
            field: 'locationType',
            formControlName: 'locationType',
            inputType: 'autocomplete',
            options: 'locationTypes',
            onSearch: 'onLocationTypeSearch',
            hasBEFiltering: true,
            hasStringOptions: true,
            onChange: 'onLocationTypeChange',
            validators: ['mandatoryByBusinessType'],
            mandatoryByBusinessType: LOCATION_TYPE_MANDATORY_BY_BUSINESS_TYPE,
            tooltip: 'The location\'s classification.'
        },
        {
            label: 'Is Distribution Center',
            field: 'isDistributionCenter',
            labelToDisplay: 'label',
            formControlName: 'isDistributionCenter',
            inputType: 'radio',
            options: 'yesNoRadioOptions',
            parentField: 'locationType',
            defaultValue: false,
            tooltip: 'Wether or not the location is also a distribution center.'
        },
        {
            label: 'Warehouse Type',
            field: 'warehouseType',
            labelToDisplay: 'code',
            mandatory: true,
            formControlName: 'warehouseType',
            inputType: 'radio',
            options: 'warehouseTypes',
            parentField: 'locationType',
            visibleIf: 'isWarehouseTypeVisible',
            defaultValue: 'Physical',
            tooltip: 'Indicates if the Warehouse is Physical or Virtual.'
        },
        {
            label: 'Operation',
            field: 'operation',
            labelToDisplay: 'label',
            formControlName: 'operation',
            inputType: 'autocomplete',
            options: 'operations',
            onSearch: 'onOperationSearch',
            updateOnBlur: true,
            hasBEFiltering: true,
            tooltip: 'The Operation Location`s definition',
            parentField: 'country'
        },
        {
            label: 'Transit Location',
            field: 'airport',
            formControlName: 'airport',
            inputType: 'autocomplete',
            options: 'airports',
            onSearch: 'onAirportSearch',
            labelToDisplay: 'label',
            hasBEFiltering: true,
            parentField: 'operation',
            tooltip: 'The Transit Location\'s name'
        },
        {
            label: 'Terminal',
            field: 'terminal',
            formControlName: 'terminal',
            inputType: 'autocomplete',
            options: 'terminals',
            onSearch: 'onFEFilteringSearch',
            labelToDisplay: 'label',
            parentField: 'airport',
            tooltip: 'The airport\'s terminal where the location is present.'
        },
        {
            label: 'Terminal Passenger Type',
            field: 'terminalPassengerType',
            formControlName: 'terminalPassengerType',
            inputType: 'autocomplete',
            options: 'terminalPassengerTypes',
            labelToDisplay: 'label',
            onSearch: 'onTerminalPassengerTypeSearch',
            hasBEFiltering: true,
            hasStringOptions: false,
            parentField: 'locationType',
            tooltip: 'The exact place in the channel, where the location is present.'
        },
        {
            label: 'Security Zone',
            field: 'securityZone',
            formControlName: 'securityZone',
            inputType: 'autocomplete',
            options: 'securityZones',
            onSearch: 'onSecurityZoneSearch',
            hasBEFiltering: true,
            hasStringOptions: false,
            labelToDisplay: 'label',
            visibleIf: 'isSecurityZoneVisible',
            validators: ['mandatoryByBusinessType'],
            mandatoryByBusinessType: SECURITY_ZONE_MANDATORY_BY_BUSINESS_TYPE,
            parentField: 'terminalPassengerType',
            tooltip: 'Security zone'
        },
        {
            label: 'Concourse',
            field: 'concourse',
            formControlName: 'concourse',
            inputType: 'text',
            parentField: 'airport',
            visibleIf: 'isConcourseVisible',
            tooltip: 'The Concourse name in the Transit Location where the location is present (if available)'
        },
        {
            label: 'Gate',
            field: 'gate',
            formControlName: 'gate',
            inputType: 'text',
            parentField: 'airport',
            visibleIf: 'isGateVisible',
            tooltip: GATE_TOOLTIP
        },
        {
            label: 'SCHENGEN/NON-SCHENGEN',
            field: 'schengen',
            formControlName: 'schengen',
            inputType: 'autocomplete',
            options: 'schengenOptions',
            onSearch: 'onSchengenSearch',
            hasBEFiltering: true,
            hasStringOptions: false,
            parentField: 'airport',
            visibleIf: 'isSchengenVisible',
            labelToDisplay: 'label',
        }
    ],
    errorFields: [
        'globalName',
        'localStoreName',
        'company',
        'subcontractor',
        'group',
        'businessType',
        'businessTypeLvl2',
        'country',
        'city',
        'region',
        'subregion',
        'cluster',
        'division',
        'branch',
        'backOffice',
        'supplyChainRegion',
        'locationType',
        'isDistributionCenter',
        'operation',
        'airport',
        'terminal',
        'terminalPassengerType',
        'securityZone',
        'concourse',
        'gate',
        'schengen'
    ]
};
