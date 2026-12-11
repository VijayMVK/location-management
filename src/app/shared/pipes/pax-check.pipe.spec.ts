import { PaxCheckPipe } from './pax-check.pipe';
import { IRegion } from 'app/shared/models/region.model';
describe('PaxCheckPipe', () => {
    let pipe: PaxCheckPipe;

    beforeEach(() => {
        pipe = new PaxCheckPipe();
    });

    it('should return true if item is in selectedItems', () => {
        const selectedItems: IRegion[] = [{ id: 1, shortName: 'Region 1' }];
        const item: IRegion = { id: 1, shortName: 'Region 1' };

        const result = pipe.transform(item, selectedItems);

        expect(result).toBe(true);
    });

    it('should return false if item is not in selectedItems', () => {
        const selectedItems: IRegion[] = [{ id: 1, shortName: 'Region 1' }];
        const item: IRegion = { id: 2, shortName: 'Region 2' };

        const result = pipe.transform(item, selectedItems);

        expect(result).toBe(false);
    });

    it('should return false if item is undefined', () => {
        const selectedItems: IRegion[] = [{ id: 1, shortName: 'Region 1' }];
        const item: IRegion = undefined;

        const result = pipe.transform(item, selectedItems);

        expect(result).toBe(false);
    });

    it('should return false if selectedItems is empty', () => {
        const selectedItems: IRegion[] = [];
        const item: IRegion = { id: 1, shortName: 'Region 1' };

        const result = pipe.transform(item, selectedItems);

        expect(result).toBe(false);
    });

    it('should return false if selectedItems is null or undefined', () => {
        const item: IRegion = { id: 1, shortName: 'Region 1' };

        let result = pipe.transform(item, null);
        expect(result).toBe(false);

        result = pipe.transform(item, undefined);
        expect(result).toBe(false);
    });
});
