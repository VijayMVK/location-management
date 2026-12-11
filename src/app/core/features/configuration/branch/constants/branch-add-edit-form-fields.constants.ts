import { BranchFormField } from 'app/shared/models/form-field.model';

export const BRANCH_FORM_FIELDS: BranchFormField[] = [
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
        tooltip: 'Please select a country for the new branch'
    },
    {
        label: 'Branch (Code-Name)',
        formControlName: 'branch',
        field: 'branch',
        tooltip: 'Please fill in the branch details',
        mandatory: true,
        saveType: 'object',
        subFields: [
            {
                field: 'code',
                formControlName: 'code',
                parentField: 'branch',
                tooltip: 'Please provide the branch code',
                inputType: 'number',
                validators: ['required', 'minLength', 1, 'numeric', 'maxLength', 3],
                mandatory: true
            },
            {
                field: 'name',
                tooltip: 'Please provide the branch name',
                formControlName: 'name',
                parentField: 'branch',
                inputType: 'text',
                validators: ['required', 'maxLength', 100],
                mandatory: true
            }
        ]
    }
];















