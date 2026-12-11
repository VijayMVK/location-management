import { PaxTooltipPipe } from './pax-tooltip.pipe';
import { IPaxByTerminalGridColumn } from 'app/shared/models/pax-by-terminal-column.model';

describe('PaxTooltipPipe', () => {
    let pipe: PaxTooltipPipe;

    beforeEach(() => {
        pipe = new PaxTooltipPipe();
    });

    it('should return the formatted tooltip if hfmShopCode and localStoreName are present and col.field is "globalCode"', () => {
        const rowData = {
            hfmShopCode: '123',
            localStoreName: 'Test Store',
        };
        const col: IPaxByTerminalGridColumn = { field: 'globalCode' };

        const result = pipe.transform(rowData, col);

        expect(result).toBe('HFM: 123 - Name: Test Store');
    });

    it('should return the value of rowData[col.field] if col.field is not "globalCode"', () => {
        const rowData = {
            hfmShopCode: '123',
            localStoreName: 'Test Store',
            someOtherField: 'Some Value',
        };
        const col: IPaxByTerminalGridColumn = { field: 'someOtherField' };

        const result = pipe.transform(rowData, col);

        expect(result).toBe('Some Value');
    });

    it('should return undefined if rowData[col.field] is undefined', () => {
        const rowData = {};
        const col: IPaxByTerminalGridColumn = { field: 'globalCode' };

        const result = pipe.transform(rowData, col);

        expect(result).toBeUndefined();
    });

    it('should return the formatted tooltip if hfmShopCode is missing but localStoreName is present, and col.field is "globalCode"', () => {
        const rowData = {
            localStoreName: 'Test Store',
        };
        const col: IPaxByTerminalGridColumn = { field: 'globalCode' };

        const result = pipe.transform(rowData, col);

        expect(result).toBe(undefined);
    });

    it('should return the formatted tooltip if localStoreName is missing but hfmShopCode is present, and col.field is "globalCode"', () => {
        const rowData = {
            hfmShopCode: '123',
        };
        const col: IPaxByTerminalGridColumn = { field: 'globalCode' };

        const result = pipe.transform(rowData, col);

        expect(result).toBe(undefined);
    });
});
