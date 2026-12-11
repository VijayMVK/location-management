import { ILayoutFile } from 'app/core/features/location-layout/models/layouts-files.model';
import { IsLayoutFilePdfPipe } from 'app/core/features/location-layout/pipes/is-layout-file-pdf.pipe';

describe('IsLayoutFilePdfPipe', () => {
    let pipe: IsLayoutFilePdfPipe;

    beforeEach(() => {
        pipe = new IsLayoutFilePdfPipe();
    });

    it('should return true for pdf files', () => {
        const file: ILayoutFile = { fileType: 'PDF' };
        expect(pipe.transform(file)).toBe(true);
    });

    it('should return false for non-pdf files', () => {
        const file: ILayoutFile = { fileType: 'DWG' };
        expect(pipe.transform(file)).toBe(false);
    });

    it('should return false when file is missing', () => {
        expect(pipe.transform(null)).toBe(false);
    });
});
