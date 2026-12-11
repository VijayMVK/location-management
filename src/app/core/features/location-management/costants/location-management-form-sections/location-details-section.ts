import { LocationFormSection } from 'app/shared/models/form-section.model';
import { SAP_SITE_GROUPING_REQUIRED_MANDATORY_BY_BUSINESS_TYPE } from 'app/shared/constants/sap-site-grouping-required-mandatory-by-business-type.constants';
import { LOCAL_SITE_CODE_MANDATORY_BY_BUSINESS_TYPE } from 'app/shared/constants/local-site-code-mandatory-by-business-type.constants';
import { CFIN_SITE_CODE_MANDATORY_BY_BUSINESS_TYPE } from 'app/shared/constants/cfin-site-code-mandatory-by-business-type.constants';
import { SAP_SITE_CODE_MANDATORY_BY_BUSINESS_TYPE } from 'app/shared/constants/sap-site-code-mandatory-by-business-type.constants';

export const LOCATION_DETAILS_SECTION: LocationFormSection = {
    name: 'Location Details',
    fields: [
        {
            label: 'Product Categories',
            field: 'categories',
            labelToDisplay: 'label',
            formControlName: 'categories',
            inputType: 'multiselect',
            options: 'categories',
            hasHistory: true,
            tooltip: 'The location\'s types of sold products.'
        },
        {
            label: 'ERP Type',
            field: 'erpType',
            formControlName: 'erpType',
            inputType: 'autocomplete',
            onSearch: 'onErpTypeSearch',
            hasBEFiltering: true,
            hasStringOptions: true,
            options: 'erpTypes',
            hasHistory: true,
            tooltip: 'The database where the location keeps all the internal information.'
        },
        {
            label: 'SAP Site Grouping Required',
            field: 'sapSiteGroupingRequired',
            labelToDisplay: 'label',
            formControlName: 'sapSiteGroupingRequired',
            inputType: 'radio',
            options: 'yesNoRadioOptions',
            defaultValue: false,
            validators: ['mandatoryByBusinessType'],
            parentField: 'erpType',
            mandatoryByBusinessType: SAP_SITE_GROUPING_REQUIRED_MANDATORY_BY_BUSINESS_TYPE,
            hasHistory: true,
            tooltip: 'Whether or not the sap site code allows duplicates.'
        },
        {
            label: 'SAP Site Code',
            field: 'sapSiteCode',
            formControlName: 'sapSiteCode',
            inputType: 'text',
            validators: ['alphanumericOfSize', 4, 'noSpace', 'mandatoryByBusinessType'],
            mandatoryByBusinessType: SAP_SITE_CODE_MANDATORY_BY_BUSINESS_TYPE,
            hasHistory: true,
            parentField: 'company',
            tooltip: 'The code reserved by the SAP department.',
            valueMustBeUppercase: true,
            adjacentField: 'sapSiteCodeUnknown'
        },
        {
            label: 'SAP Site Code not known',
            field: 'sapSiteCodeUnknown',
            fieldContainer: 'sapSiteCode',
            formControlName: 'sapSiteCodeUnknown',
            parentField: 'company',
            inputType: 'checkbox',
            alwaysHidden: true
        },
        {
            label: 'Local Store Code (F&B and NAM)',
            field: 'localStoreCodeFB',
            formControlName: 'localStoreCodeFB',
            inputType: 'text',
            validators: ['maxLength', 40],
            visibleIf: 'isLocalStoreCodeFBVisible',
            hasHistory: true,
            tooltip: 'Unique identifier for a location, commonly referred to as "Store ID #" in the US or Store code for Autogrill Europe.'
        },
        {
            label: 'Local Site Code',
            field: 'localShopCode',
            formControlName: 'localShopCode',
            inputType: 'text',
            options: 'localShopCodes',
            validators: ['maxLength', 50, 'noSpace', 'mandatoryByBusinessType'],
            mandatoryByBusinessType: LOCAL_SITE_CODE_MANDATORY_BY_BUSINESS_TYPE,
            variableInputType: true,
            hasHistory: true,
            parentField: 'company',
            adjacentField: 'localSiteCodeUnknown',
            tooltip: 'The unique identifier local in each specified ERP.'
        },
        {
            label: 'Local Site Code not known',
            field: 'localSiteCodeUnknown',
            fieldContainer: 'localShopCode',
            formControlName: 'localSiteCodeUnknown',
            parentField: 'company',
            inputType: 'checkbox',
            alwaysHidden: true
        },
        {
            label: 'Ship to Code',
            field: 'shipToCode',
            formControlName: 'shipToCode',
            inputType: 'text',
            validators: ['alphanumericOfSize', 4, 'noSpace'],
            alwaysHidden: true,
            hasHistory: true,
            tooltip: 'The port\'s code where the merchandise is dropped.'
        },
        {
            label: 'CFIN Site Code',
            field: 'hfmShopCode',
            formControlName: 'hfmShopCode',
            inputType: 'text',
            validators: ['maxLength', 30, 'alphanumericUnderscoreHyphen', 'noSpace', 'mandatoryByBusinessType'],
            mandatoryByBusinessType: CFIN_SITE_CODE_MANDATORY_BY_BUSINESS_TYPE,
            hasHistory: true,
            parentField: 'company',
            adjacentField: 'cfinUnknown',
            tooltip: 'The location\'s fiscal code.'
        },
        {
            label: 'CFIN Code not known',
            field: 'cfinUnknown',
            fieldContainer: 'hfmShopCode',
            formControlName: 'cfinUnknown',
            parentField: 'company',
            inputType: 'checkbox',
            alwaysHidden: true
        },
        {
            label: 'Global Profit Centre Code',
            field: 'globalProfitCenterCode',
            formControlName: 'globalProfitCenterCode',
            inputType: 'text',
            validators: ['maxLength', 50, 'alphanumericUnderscoreHyphen', 'noSpace'],
            alwaysHidden: true,
            parentField: 'company',
            tooltip: 'The code which other dufry systems identify the location by.'
        },
        {
            label: 'Local ERP Profit Centre Code',
            field: 'localErpProfitCenterCode',
            formControlName: 'localErpProfitCenterCode',
            inputType: 'text',
            validators: ['maxLength', 50, 'alphanumericUnderscoreHyphen', 'noSpace'],
            alwaysHidden: true,
            parentField: 'company',
            tooltip: 'The code which accountability department identifies the location by.'
        },
          {
            label: 'POS Technology',
            field: 'posTech',
            formControlName: 'posTech',
            inputType: 'autocomplete',
            onSearch: 'onPosTechnologySearch',
            hasBEFiltering: true,
            hasStringOptions: false,
            labelToDisplay: 'label',
            options: 'posTechnologies',
            tooltip: 'The POS Technology at the Location'
        },
        {
            label: 'POS Technology Type',
            field: 'posTechType',
            formControlName: 'posTechType',
            inputType: 'autocomplete',
            options: 'posTechTypes',
            onSearch: 'onPosTechTypeSearch',
            hasBEFiltering: true,
            hasStringOptions: false,
            labelToDisplay: 'label',
            hasHistory: true,
            tooltip: 'The system type of the POS at the Location.'
        },
        {
            label: 'No. of POS deployed',
            field: 'posNo',
            formControlName: 'posNo',
            inputType: 'number',
            tooltip: 'The number of POS units deployed at the location',
            preventNegativeValue: true,
            numberOfDigits: 0
        },
        {
            label: 'Local Shop POS ID',
            field: 'localShopPosIds',
            formControlName: 'localShopPosIds',
            inputType: 'multiple-lines',
            validators: ['maxLength', 50, 'noSpace', 'digitsOnly'],
            saveType: 'array',
            hasHistory: true,
            parentField: 'company',
            alwaysHidden: true,
            tooltip: 'The POS\'s id the location currently uses.'
        },
        {
            label: 'Local Selling Currency',
            field: 'localSellingCurrency',
            formControlName: 'localSellingCurrency',
            inputType: 'autocomplete',
            isGrouped: true,
            labelToDisplay: 'label',
            options: 'generalCurrencies',
            onSearch: 'onFEFilteringSearch',
            hasHistory: true,
            tooltip: 'The POS\'s currency the location currently uses.'
        },
        {
            label: 'Local Reporting Currency',
            field: 'localReportingCurrency',
            formControlName: 'localReportingCurrency',
            inputType: 'autocomplete',
            isGrouped: true,
            labelToDisplay: 'label',
            options: 'generalCurrencies',
            onSearch: 'onFEFilteringSearch',
            hasHistory: true,
            tooltip: 'The currency used in internal reports.'
        }
    ],
    errorFields: [
    'categories',
    'erpType',
    'sapSiteGroupingRequired',
    'sapSiteCode',
    'localStoreCodeFB',
    'localShopCode',
    'shipToCode',
    'hfmShopCode',
    'globalProfitCenterCode',
    'localErpProfitCenterCode',
    'posTech',
    'posTechType',
    'posNo',
    'localShopPosIds',
    'localSellingCurrency',
    'localReportingCurrency'
    ]
};