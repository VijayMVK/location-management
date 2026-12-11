import { TestBed } from '@angular/core/testing';
import { DownloadableReportsDataService } from './downloadable-reports-data.service';

describe('DownloadableReportsDataService', () => {
    let service: DownloadableReportsDataService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [DownloadableReportsDataService]
        });
        service = TestBed.inject(DownloadableReportsDataService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should emit and get currentSearch value', done => {
        const searchValue = 'report1';
        service.getCurrentSearch().subscribe(value => {
            expect(value).toBe(searchValue);
            done();
        });
        service.setCurrentSearch(searchValue);
    });

    it('should emit and get tableData value', done => {
        const tableValue = { exportParams: { key: 'val' } };
        service.getTableData().subscribe(value => {
            expect(value).toEqual(tableValue);
            done();
        });
        service.setTableData(tableValue);
    });

    it('should emit and get downloadData value', done => {
        const downloadId = '123';
        service.getDownloadData().subscribe(value => {
            expect(value).toBe(downloadId);
            done();
        });
        service.setDownloadData(downloadId);
    });
});
