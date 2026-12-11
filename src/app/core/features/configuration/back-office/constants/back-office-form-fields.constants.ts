import { BackOfficeFormField } from 'app/shared/models/form-field.model';

export const BACK_OFFICE_FORM_FIELDS: BackOfficeFormField[] = [
    {
        label: 'Country Name',
        field: 'country',
        formControlName: 'country',
        inputType: 'autocomplete',
        options: 'countries',
        onSearch: 'onCountrySearch',
        onChange: 'onCountryChange',
        onBlur: 'onAutocompleteBlur',
        labelToDisplay: 'label',
        validators: ['required'],
        mandatory: true,
        disabledIfEntityExistent: true,
        tooltip: 'Back office Country'
    },
    {
        label: 'Company',
        field: 'company',
        formControlName: 'company',
        inputType: 'autocomplete',
        options: 'companies',
        onSearch: 'onCompanySearch',
        onChange: 'onCompanyChange',
        onBlur: 'onAutocompleteBlur',
        labelToDisplay: 'label',
        validators: ['required'],
        mandatory: true,
        disabledIfEntityExistent: true,
        initiallyDisabled: true,
        tooltip: 'Back office Company'
    },
    {
        label: 'Branch',
        field: 'branch',
        formControlName: 'branch',
        inputType: 'autocomplete',
        options: 'branches',
        onSearch: 'onBranchSearch',
        onBlur: 'onAutocompleteBlur',
        onChange: 'onBranchChange',
        labelToDisplay: 'label',
        validators: ['required'],
        mandatory: true,
        disabledIfEntityExistent: true,
        initiallyDisabled: true,
        tooltip: 'Back Office Branch'
    },
    {
        label: 'BackOffice (Code-Description)',
        field: 'backOffice',
        formControlName: 'backOffice',
        saveType: 'object',
        mandatory: true,
        tooltip: 'Please fill in the Back Office details',
        subFields: [
            {
                field: 'code',
                formControlName: 'code',
                parentField: 'backOffice',
                tooltip: 'Please provide the backOffice code',
                inputType: 'number',
                validators: ['required', 'minLength', 1, 'maxLength', 3],
                mandatory: true
            },
            {
                field: 'name',
                tooltip: 'Please provide the backOffice name',
                formControlName: 'name',
                parentField: 'backOffice',
                inputType: 'text',
                validators: ['required', 'maxLength', 100],
                mandatory: true
            }
        ]
    }
];














