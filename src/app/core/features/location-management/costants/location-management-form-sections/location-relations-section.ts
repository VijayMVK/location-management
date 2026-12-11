import { LocationFormSection } from 'app/shared/models/form-section.model';

export const LOCATION_RELATIONS_SECTION: LocationFormSection = {
    name: 'Location Relations',
    fields: [
        {
            label: 'Predecessor',
            field: 'predecessor',
            formControlName: 'predecessor',
            fieldContainer: 'locationRelations',
            inputType: 'locationRelationInputText',
            tooltip: 'The Predecessor for this current location.',
            alwaysDisabled: true
        },
        {
            label: 'Successor',
            field: 'successor',
            formControlName: 'successor',
            fieldContainer: 'locationRelations',
            inputType: 'locationRelationInputText',
            tooltip: 'The Successor for this current location.',
            alwaysDisabled: true
        },
        {
            label: 'Parent',
            field: 'parent',
            formControlName: 'parent',
            fieldContainer: 'locationRelations',
            inputType: 'locationRelationInputText',
            tooltip: 'The Parent for this current location.',
            alwaysDisabled: true
        },
        {
            label: 'Children',
            field: 'children',
            formControlName: 'children',
            fieldContainer: 'locationRelations',
            inputType: 'groupOfLocationRelationInputTexts',
            tooltip: 'The Children for this current location.',
            alwaysDisabled: true
        }
    ],
    errorFields: []
};
