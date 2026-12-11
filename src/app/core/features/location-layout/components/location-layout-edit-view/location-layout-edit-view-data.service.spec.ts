import { LocationLayoutEditViewDataService } from './location-layout-edit-view-data.service';
import { ILayoutFile } from 'app/core/features/location-layout/models/layouts-files.model';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';

describe('LocationLayoutEditViewDataService', () => {
    let service: LocationLayoutEditViewDataService;

    beforeEach(() => {
        service = new LocationLayoutEditViewDataService();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('isLayoutArchived', () => {
        it('should return true if layout has an endDate', () => {
            const layout: ILayoutVersion = { endDate: '2025-12-31' } as any;
            expect(service.isLayoutArchived(layout)).toBe(true);
        });

        it('should return false if layout does not have an endDate', () => {
            const layout: ILayoutVersion = { endDate: undefined } as any;
            expect(service.isLayoutArchived(layout)).toBe(false);
        });

        it('should return false if layout is null', () => {
            expect(service.isLayoutArchived(null)).toBe(false);
        });
    });

    it('should emit and get currentSearch', (done) => {
        const testValue = 'file search';
        service.getCurrentSearch().subscribe(value => {
            expect(value).toBe(testValue);
            done();
        });
        service.setCurrentSearch(testValue);
    });

    it('should emit and get hasFiles', (done) => {
        const hasFiles = true;
        service.getHasFiles().subscribe(value => {
            expect(value).toBe(hasFiles);
            done();
        });
        service.setHasFiles(hasFiles);
    });

    it('should emit and get fileDetails', (done) => {
        const file: ILayoutFile = { id: 1, name: 'layout1.pdf' } as any;
        service.getFileDetails().subscribe(value => {
            expect(value).toEqual(file);
            done();
        });
        service.setFileDetails(file);
    });

    it('should emit versionsTreeRefresh event', (done) => {
        service.getVersionsTreeRefresh().subscribe(() => {
            expect(true).toBe(true);
            done();
        });
        service.setVersionsTreeRefresh();
    });

    it('should emit filesRefresh event', (done) => {
        service.getFilesRefresh().subscribe(() => {
            expect(true).toBe(true);
            done();
        });
        service.setFilesRefresh();
    });

    it('should emit and get selectedFiles', (done) => {
        const files: ILayoutFile[] = [
            { id: 1, name: 'file1' },
            { id: 2, name: 'file2' }
        ] as any;

        service.getSelectedFiles().subscribe(value => {
            expect(value).toEqual(files);
            done();
        });
        service.setSelectedFiles(files);
    });

    it('should emit and get layouts', (done) => {
        const layouts: ILayoutVersion[] = [
            { id: 1, version: 'v1' },
            { id: 2, version: 'v2' }
        ] as any;

        service.getLayouts().subscribe(value => {
            expect(value).toEqual(layouts);
            done();
        });

        service.setLayouts(layouts);
    });
});