import { LocationRelationDisplayPipe } from './location-relation-display.pipe';
import { ILocationDetails } from '../models/location-details.model';

describe('LocationRelationDisplayPipe', () => {
    it('create an instance', () => {
        const pipe = new LocationRelationDisplayPipe();
        expect(pipe).toBeTruthy();
    });

    it('should return relation name for single relation fields', () => {
        const pipe = new LocationRelationDisplayPipe();
        const field = {
            fieldContainer: 'locationRelations',
            field: 'predecessor',
            inputType: 'locationRelationInputText'
        };
        const locationDetails: ILocationDetails = {
            locationRelations: {
                predecessor: [{linkedLocationName: 'Location ABC' }]
            }
        };

        expect(pipe.transform(field, locationDetails)).toBe('Location ABC');
    });

    it('should return children as semicolon separated list', () => {
        const pipe = new LocationRelationDisplayPipe();
        const field = {
            fieldContainer: 'locationRelations',
            field: 'children',
            inputType: 'groupOfLocationRelationInputTexts'
        };
        const locationDetails: ILocationDetails = {
            locationRelations: {
                children: [
                    { linkedLocationName: 'Location ABC' },
                    { linkedLocationName: 'Location DEF' },
                    { linkedLocationName: 'Location GHI' }
                ]
            }
        };

        expect(pipe.transform(field, locationDetails)).toBe('Location ABC; Location DEF; Location GHI');
    });

    it('should return empty string when relation data is missing', () => {
        const pipe = new LocationRelationDisplayPipe();
        const field = {
            fieldContainer: 'locationRelations',
            field: 'parent',
            inputType: 'locationRelationInputText'
        };

        expect(pipe.transform(field, {})).toBe('');
    });
});
