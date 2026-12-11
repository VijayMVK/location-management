import { TestBed } from '@angular/core/testing';
import { take } from 'rxjs/operators';
import { LocationManagementOverviewDataService } from './location-management-overview-data.service';

describe('LocationManagementOverviewDataService', () => {
    let service: LocationManagementOverviewDataService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [LocationManagementOverviewDataService],
        });

        service = TestBed.inject(LocationManagementOverviewDataService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should publish and emit current search', done => {
        service.getCurrentSearch().pipe(take(1)).subscribe(search => {
            expect(search).toBe('test-query');
            done();
        });
        service.setCurrentSearch('test-query');
    });

    it('should publish and emit kpi status list', done => {
        const statuses = ['OPEN', 'DRAFT'];

        service.getCurrentKpiStatusList().pipe(take(1)).subscribe(list => {
            expect(list).toEqual(statuses);
            done();
        });
        service.setCurrentKpiStatusList(statuses);
    });

    it('should publish and emit table data', done => {
        const tableData = { exportParams: { sort: 'id' }, gridHasRows: true };

        service.getTableData().pipe(take(1)).subscribe(data => {
            expect(data).toEqual(tableData);
            done();
        });
        service.setTableData(tableData);
    });

    it('should publish and emit table rows refresh', done => {
        service.getTableRowsRefresh().pipe(take(1)).subscribe(message => {
            expect(message).toBe('refresh-message');
            done();
        });
        service.setTableRowsRefresh('refresh-message');
    });
});
