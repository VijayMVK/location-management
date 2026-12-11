import { CityFormField } from 'app/shared/models/form-field.model';

export const CITIES_FORM_FIELDS: CityFormField[] = [
    {
        label: 'Country Name',
        field: 'country',
        formControlName: 'country',
        inputType: 'autocomplete',
        options: 'countries',
        onSearch: 'onCountrySearch',
        onBlur: 'onAutocompleteBlur',
        labelToDisplay: 'label',
        validators: ['required'],
        mandatory: true,
        disabledIfEntityExistent: true,
        tooltip: 'Please select the country name.'
    },
    {
        label: 'City Name',
        field: 'name',
        formControlName: 'name',
        inputType: 'text',
        validators: ['required', 'maxLength', 100],
        mandatory: true,
        tooltip: 'Please provide the city name'
    }
];















