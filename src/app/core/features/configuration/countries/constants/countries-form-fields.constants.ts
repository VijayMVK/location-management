import { CountryFormField } from 'app/shared/models/form-field.model';

export const COUNTRIES_FORM_FIELDS: CountryFormField[] = [
    {
        label: 'Country Name',
        field: 'name',
        formControlName: 'name',
        inputType: 'text',
        validators: ['required'],
        mandatory: true,
        tooltip: 'Please provide the country name'
    },
    {
        label: 'Country ISO 2',
        field: 'code',
        formControlName: 'code',
        inputType: 'text',
        validators: ['required', 'maxLength', 2],
        mandatory: true,
        disabledIfEntityExistent: true,
        tooltip: 'Please provide the country ISO 2 letter codes'
    },
    {
        label: 'Country ISO 3',
        field: 'codeIso',
        formControlName: 'codeIso',
        inputType: 'text',
        validators: ['required', 'maxLength', 3],
        mandatory: true,
        onBlur: 'onIsoBlur',
        disabledIfEntityExistent: true,
        tooltip: 'Please provide the country ISO 3 letter codes'
    },
    {
        label: 'Alternate Code',
        field: 'codeAlternative',
        formControlName: 'codeAlternative',
        inputType: 'text',
        validators: ['required', 'maxLength', 3],
        mandatory: true,
        disabledIfEntityExistent: true,
        tooltip: 'Provide the country alternate 3 letter code'
    }
];














