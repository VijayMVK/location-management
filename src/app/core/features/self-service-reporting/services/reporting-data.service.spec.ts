import { TestBed } from '@angular/core/testing';
import { ReportingDataService } from './reporting-data.service';
import { IReportingRow } from 'app/core/features/self-service-reporting/models/reporting-table-row.model';

describe('ReportingDataService', () => {
    let service: ReportingDataService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [ReportingDataService]
        });
        service = TestBed.inject(ReportingDataService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should emit and retrieve currentSearch value', (done) => {
        const searchValue = 'test search';

        service.getCurrentSearch().subscribe(value => {
            expect(value).toBe(searchValue);
            done();
        });

        service.setCurrentSearch(searchValue);
    });

    it('should emit and retrieve tableData', (done) => {
        const mockData = { exportParams: { reportType: 'summary' } };

        service.getTableData().subscribe(data => {
            expect(data).toEqual(mockData);
            done();
        });

        service.setTableData(mockData);
    });

    it('should emit and retrieve downloadData', (done) => {
        const mockDownloadData: IReportingRow = { name: 'Report A' } as unknown as IReportingRow;

        service.getDownloadData().subscribe(data => {
            expect(data).toEqual(mockDownloadData);
            done();
        });

        service.setDownloadData(mockDownloadData);
    });
});
