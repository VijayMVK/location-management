import { FILTER_TYPE } from "app/shared/enums/filter-type.enum";
import { LOCATION_SIZE_ALL_COLS } from "./location-size-overview-table.constants";

describe('LOCATION_SIZE_ALL_COLS', () => {
    it('should contain the correct number of columns', () => {
        expect(LOCATION_SIZE_ALL_COLS.length).toBe(25);
    });

    it('should have valid configurations for each column', () => {
        const firstColumn = LOCATION_SIZE_ALL_COLS[0];
        expect(firstColumn.header).toBe('');
        expect(firstColumn.field).toBe('checkbox');
        expect(firstColumn.type).toBe('checkbox');
        expect(firstColumn.columnSize).toBe(45);
        expect(firstColumn.resizable).toBe(true);
        expect(firstColumn.frozen).toBe(true);

        const secondColumn = LOCATION_SIZE_ALL_COLS[1];
        expect(secondColumn.header).toBe('');
        expect(secondColumn.field).toBe('buttons');
        expect(secondColumn.type).toBe('buttons');
        expect(secondColumn.columnSize).toBe(80);
    });

    it('should have unit-convertible columns where required', () => {
        const unitConvertibleColumns = LOCATION_SIZE_ALL_COLS.filter(
            col => col.shouldBeUnitConvertible
        );
        expect(unitConvertibleColumns.length).toBeGreaterThan(0);
        for (const col of unitConvertibleColumns) {
            expect(col.shouldBeUnitConvertible).toBe(true);
        }
    });

    it('should have valid filter types for columns', () => {
        const columnsWithFilters = LOCATION_SIZE_ALL_COLS.filter(col => col.filterType);
        for (const col of columnsWithFilters) {
            expect(col.filterType).toBeDefined();
            expect(['text', 'multiselect', 'dateRange', 'number', FILTER_TYPE.CLEAR_CHECKBOX]).toContain(col.filterType);
        }
    });
});
