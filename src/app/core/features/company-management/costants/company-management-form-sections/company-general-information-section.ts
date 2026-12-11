import { USER_ROLE_TYPES } from "app/shared/constants/user-types.constants";
import { CompanyFormSection } from "app/shared/models/form-section.model";


export const COMPANY_GENERAL_INFORMATION_SECTION: CompanyFormSection = {
    name: 'General Information',
    fields: [
        {
            label: 'Company Name (Description)',
            field: 'name',
            formControlName: 'name',
            inputType: 'text',
            validators: ['required', 'minLength', 10, 'maxLength', 100],
            mandatory: true,
            tooltip: 'The reporting name of the company.'
        },
        {
            label: 'Code',
            field: 'code',
            formControlName: 'code',
            inputType: 'text',
            validators: ['required', 'maxLength', 10, 'noSpace'],
            mandatory: true,
            tooltip: 'The reporting company\'s code.'
        },
        {
            label: 'Company Legal Name',
            field: 'companyLegalName',
            formControlName: 'companyLegalName',
            inputType: 'text',
            validators: ['required', 'maxLength', 100],
            mandatory: true,
            tooltip: 'The company legal name.'
        },
        {
            label: 'Group',
            field: 'group',
            formControlName: 'group',
            inputType: 'dropdown',
            options: 'groups',
            validators: ['required'],
            editableInFinalStatus: true,
            mandatory: true,
            tooltip: 'The Avolta group name.'
        },
        {
            label: 'Company Legal Representative',
            field: 'companyLegalRepresentative',
            formControlName: 'companyLegalRepresentative',
            inputType: 'text',
            validators: ['maxLength', 100],
            editableInFinalStatus: true,
            tooltip: 'The company legal representative.'
        },
        {
            label: 'Company Register Number',
            field: 'companyRegisterNumber',
            formControlName: 'companyRegisterNumber',
            inputType: 'text',
            validators: ['maxLength', 100, 'noSpace'],
            tooltip: 'The company register number.'
        },
        {
            label: 'Tax Number',
            field: 'taxNumber',
            formControlName: 'taxNumber',
            inputType: 'text',
            validators: ['maxLength', 100],
            editableInFinalStatus: true,
            tooltip: 'The tax number of the company.'
        },
        {
            label: 'SAP Code',
            field: 'sapCode',
            formControlName: 'sapCode',
            inputType: 'text',
            validators: ['required', 'maxLength', 10, 'noSpace'],
            mandatory: true,
            tooltip: 'The SAP company code.'
        },
        {
            label: 'CFIN Code',
            field: 'hfmCode',
            formControlName: 'hfmCode',
            inputType: 'text',
            validators: ['required', 'maxLength', 20, 'noSpace'],
            mandatory: true,
            tooltip: 'The Central Finance code.'
        },
        {
            label: 'Company Type',
            field: 'companyType',
            formControlName: 'companyType',
            inputType: 'dropdown',
            options: 'companyTypes',
            validators: ['required'],
            mandatory: true,
            tooltip: 'The company\'s classification.'
        },
        {
            label: 'Company Reporting Currency',
            field: 'currency',
            formControlName: 'currency',
            inputType: 'autocomplete',
            isGrouped: true,
            options: 'generalCurrencies',
            onSearch: 'onFEFilteringSearch',
            onBlur: 'onAutocompleteBlur',
            labelToDisplay: 'label',
            validators: ['required'],
            mandatory: true,
            editableInFinalStatus: true,
            tooltip: 'The currency of the company\'s chart of accounts.'
        },
        {
            label: 'Country Reporting Currency',
            field: 'reportingCurrency',
            formControlName: 'reportingCurrency',
            inputType: 'autocomplete',
            isGrouped: true,
            options: 'generalCurrencies',
            onSearch: 'onFEFilteringSearch',
            onBlur: 'onAutocompleteBlur',
            labelToDisplay: 'label',
            validators: ['required'],
            mandatory: true,
            editableInFinalStatus: true,
            tooltip: 'The reporting currency of the company.'
        },
        {
            label: 'Included for PAX',
            field: 'isPaxIncluded',
            labelToDisplay: 'label',
            formControlName: 'isPaxIncluded',
            inputType: 'radio',
            options: 'yesNoRadioOptions',
            defaultValue: true,
            validators: ['required'],
            mandatory: true,
            visibleFor: [USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR],
            editableInFinalStatus: true,
            tooltip: 'The Company to be included/excluded for PAX data'
        },
        {
            label: 'Equity Company',
            field: 'isEquity',
            labelToDisplay: 'label',
            formControlName: 'isEquity',
            inputType: 'radio',
            options: 'yesNoRadioOptions',
            defaultValue: false,
            validators: ['required'],
            mandatory: true,
            editableInFinalStatus: true,
            tooltip: 'If the Company is an Equity Company, it shall be marked Yes.'
        },
        {
            label: 'Company Status',
            field: 'companyStatus',
            formControlName: 'companyStatus',
            inputType: 'autocomplete',
            options: 'companyStatuses',
            onSearch: 'onCompanyStatusSearch',
            onBlur: 'onAutocompleteBlur',
            labelToDisplay: 'label',
            validators: ['required'],
            mandatory: true,
            editableInFinalStatus: true,
            tooltip: 'The status of the company.'
        },
        {
            label: 'Reporting Active Status',
            field: 'reportingActiveStatus',
            formControlName: 'reportingActiveStatus',
            inputType: 'autocomplete',
            options: 'reportingActiveStatuses',
            onSearch: 'onReportingActiveStatusSearch',
            onBlur: 'onAutocompleteBlur',
            labelToDisplay: 'label',
            defaultValue: { id: 1, code: 'ACTIVE', label: 'ACTIVE' },
            validators: ['required'],
            mandatory: true,
            editableInFinalStatus: true,
            tooltip: 'The reporting active status of the company.'
        }
    ]
};

