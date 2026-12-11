import { PARTIAL_SUBMITTED_TABLE_COLUMNS } from './partial-submitted-section-table.constants';

describe('PARTIAL_SUBMITTED_TABLE_COLUMNS', () => {
    it('should have the correct templateColumns', () => {
        expect(PARTIAL_SUBMITTED_TABLE_COLUMNS.templateColumns).toEqual(['row', 'locationName', 'errorList']);
    });

    it('should have the correct fields definition', () => {
        expect(PARTIAL_SUBMITTED_TABLE_COLUMNS.fields).toEqual([
            {
                header: 'Row',
                field: 'row'
            },
            {
                header: 'Location Name',
                field: 'locationName'
            },
            {
                header: 'Errors',
                field: 'errorList'
            }
        ]);
    });
});
