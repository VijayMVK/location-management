import { CompanyFormSection } from 'app/shared/models/form-section.model';

export const COMPANY_ADDRESS_ORGANIZATION_SECTION: CompanyFormSection = {
    name: 'Address / Organization',
    fields: [
        {
            label: 'Country',
            field: 'country',
            formControlName: 'country',
            inputType: 'autocomplete',
            isGrouped: true,
            options: 'countries',
            onChange: 'onCountryChange',
            onSearch: 'onFEFilteringSearch',
            onBlur: 'onAutocompleteBlur',
            labelToDisplay: 'label',
            validators: ['required'],
            mandatory: true,
            tooltip: 'The country where the company is trading.'
        },
        {
            label: 'Region',
            field: 'region',
            formControlName: 'region',
            inputType: 'autocomplete',
            isGrouped: false,
            options: 'regions',
            onChange: 'onRegionChange',
            onSearch: 'onFEFilteringSearch',
            onBlur: 'onAutocompleteBlur',
            labelToDisplay: 'label',
            validators: ['required'],
            parentField: 'country',
            mandatory: true,
            tooltip: 'The region where the company is trading.'
        },
        {
            label: 'Sub Region',
            field: 'subregion',
            formControlName: 'subregion',
            inputType: 'autocomplete',
            isGrouped: false,
            options: 'subregions',
            onChange: 'onSubRegionChange',
            onSearch: 'onFEFilteringSearch',
            onBlur: 'onAutocompleteBlur',
            labelToDisplay: 'label',
            parentField: 'region',
            validators: ['required'],
            mandatory: true,
            tooltip: 'The subregion where the company is trading.'
        },
        {
            label: 'Business Unit',
            field: 'businessUnit',
            formControlName: 'businessUnit',
            inputType: 'autocomplete',
            isGrouped: false,
            options: 'businessUnits',
            onSearch: 'onFEFilteringSearch',
            onBlur: 'onAutocompleteBlur',
            labelToDisplay: 'label',
            parentField: 'subregion',
            validators: ['required'],
            mandatory: true,
            tooltip: 'The business unit that the company belongs to.'
        },
        {
            label: 'Division',
            field: 'division',
            formControlName: 'division',
            inputType: 'dropdown',
            options: 'divisions',
            labelToDisplay: 'label',
            validators: ['required'],
            mandatory: true,
            tooltip: 'The division that the company belongs to.'
        },
        {
            label: 'Cluster',
            field: 'cluster',
            formControlName: 'cluster',
            inputType: 'dropdown',
            options: 'clusters',
            labelToDisplay: 'label',
            validators: ['required'],
            mandatory: true,
            tooltip: 'The cluster that the company belongs to.'
        },
        {
            label: 'Address',
            field: 'address',
            formControlName: 'address',
            inputType: 'text',
            validators: ['maxLength', 250],
            editableInFinalStatus: true,
            tooltip: 'The company\'s complete address.'
        },
        {
            label: 'Post Code / Zip Code',
            field: 'postCode',
            formControlName: 'postCode',
            inputType: 'text',
            validators: ['maxLength', 50],
            editableInFinalStatus: true,
            tooltip: 'The company\'s postal / zip code.'
        },
        {
            label: 'Contact Phone Number',
            field: 'contactPhoneNumber',
            formControlName: 'contactPhoneNumber',
            inputType: 'phone-input',
            onChange: 'onPhoneNumberUpdate',
            validators: ['phoneFormat'],
            parentField: 'country',
            editableInFinalStatus: true,
            tooltip: 'The company\'s official phone number.'
        },
        {
            label: 'Contact Email',
            field: 'contactEmail',
            formControlName: 'contactEmail',
            inputType: 'text',
            validators: ['emailFormat', 'maxLength', 50, 'noSpace'],
            editableInFinalStatus: true,
            tooltip: 'The company\'s official email address.'
        }
    ]
};

