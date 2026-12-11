import { GenericDataService } from './generic-data-service';
import { take } from 'rxjs/operators';

describe('GenericDataService (no TestBed)', () => {
    let svc: GenericDataService;

    beforeEach(() => {
        svc = new GenericDataService();
    });

    it('should notify currentSearch subscribers when setCurrentSearch is called', done => {
        const testVal = 'search-text';
        svc.getCurrentSearch().pipe(take(1)).subscribe(val => {
            expect(val).toBe(testVal);
            done();
        });
        svc.setCurrentSearch(testVal);
    });

    it('should broadcast currentKpiStatusList to subscribers', done => {
        const testStatusList = ['SUBMITTED'];
        svc.getCurrentKpiStatusList().pipe(take(1)).subscribe(val => {
            expect(val).toBe(testStatusList);
            done();
        });
        svc.setCurrentKpiStatusList(testStatusList);
    });

    it('should broadcast tableData correctly', done => {
        const testData = { exportParams: { a: 1 }, gridHasRows: true };
        svc.getTableData().pipe(take(1)).subscribe(val => {
            expect(val).toBe(testData);
            done();
        });
        svc.setTableData(testData);
    });

    it('should broadcast tableRowsRefresh correctly', done => {
        const successMessage = 'Table refreshed successfully';
        svc.getTableRowsRefresh().pipe(take(1)).subscribe(val => {
            expect(val).toBe(successMessage);
            done();
        });
        svc.setTableRowsRefresh(successMessage);
    });
});
