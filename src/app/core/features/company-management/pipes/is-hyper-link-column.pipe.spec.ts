import { IsHyperLinkColumnPipe } from './is-hyper-link-column.pipe';
import {IGridColumn} from 'app/shared/models/grid-column.model';

describe('IsHyperLinkColumnPipe', () => {
    let pipe: IsHyperLinkColumnPipe;

    beforeEach(() => {
        pipe = new IsHyperLinkColumnPipe();
    });

    it('should return true if column is a hyperlink column', () => {
        const column: IGridColumn = { field: 'globalName' };
        const result = pipe.transform(column);
        expect(result).toBe(true);
    });

    it('should return false if column is not a hyperlink column', () => {
        const column: IGridColumn = { field: 'nonHyperlink' };
        const result = pipe.transform(column);
        expect(result).toBe(false);
    });
});
