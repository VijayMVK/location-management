import { OperationFormField } from 'app/shared/models/form-field.model';

export const OPERATIONS_FORM_FIELDS: OperationFormField[] = [
    {
        label: 'Country',
        field: 'country',
        labelToDisplay: 'label',
        formControlName: 'country',
        inputType: 'autocomplete',
        options: 'countries',
        onChange: 'onCountryChange',
        onSearch: 'onCountrySearch',
        onBlur: 'onAutocompleteBlur',
        validators: ['required'],
        mandatory: true,
        disabledIfEntityExistent: true,
        tooltip: 'Select country'
    },
    {
        label: 'Company',
        field: 'companies',
        labelToDisplay: 'label',
        formControlName: 'companies',
        inputType: 'multiselect',
        options: 'companies',
        onSearch: 'onCompanySearch',
        onBlur: 'onAutocompleteBlur',
        isOptionSelected: 'isCompanySelected',
        allOptionsSelected: 'allCompaniesAreSelected',
        onSelectAll: 'selectAllCompanies',
        validators: ['required'],
        mandatory: true,
        initiallyDisabled: true,
        tooltip: 'Select company'
    },
    {
        label: 'Avolta Operation Name',
        field: 'name',
        formControlName: 'name',
        inputType: 'text',
        validators: ['required', 'maxLength', 100],
        mandatory: true,
        simpleLabel: 'code',
        inputLabel: 'name',
        tooltip: 'Provide the Avolta Operation name'
    },
    {
        label: 'Transit Location',
        field: 'transitLocations',
        formControlName: 'transitLocations',
        inputType: 'multiple-lines',
        inputLabel: 'name',
        onPushToFormArray: 'onTransitLocationPushToFormArray',
        onSearch: 'onTransitLocationSearch',
        onBlur: 'onMultipleInputClear',
        options: 'transitLocations',
        labelToDisplay: 'label',
        saveType: 'array',
        tooltip: 'Provide the Transit location associated to the Avolta Operation in the selected company.',
        initiallyDisabled: true,
        multipleInputName: 'transitLocationMultipleInput'
    },
    {
        label: 'Included in PAX',
        field: 'includedInPax',
        labelToDisplay: 'label',
        formControlName: 'includedInPax',
        inputType: 'radio',
        options: 'includedInPaxRadioOptions',
        defaultValue: null,
        tooltip: 'Whether the operation participates in PAX data collection. If No or No selection, the operation is excluded from all PAX processing until explicitly set to Yes.'
    }
];