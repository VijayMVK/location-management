import { HasCADFilesSelectedPipe } from 'app/core/features/location-layout/pipes/has-cad-files-selected.pipe';

describe('HasCADFilesSelectedPipe', () => {
    let pipe: HasCADFilesSelectedPipe;

    beforeEach(() => {
        pipe = new HasCADFilesSelectedPipe();
    });

    it('should return false when only pdf files are selected', () => {
        expect(pipe.transform([{ fileType: 'pdf' }] as any)).toBe(false);
    });

    it('should return true when cad files are selected', () => {
        expect(pipe.transform([{ fileType: 'dwg' }] as any)).toBe(true);
    });

    it('should return false when selection is empty', () => {
        expect(pipe.transform([])).toBe(false);
    });
});
