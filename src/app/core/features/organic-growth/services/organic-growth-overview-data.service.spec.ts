import {TestBed} from '@angular/core/testing';
import {OrganicGrowthOverviewDataService} from './organic-growth-overview-data.service';
import {IOrganicGrowthPeriod} from 'app/core/features/organic-growth/models/organic-growth.model';

describe('OrganicGrowthOverviewDataService', () => {
    let service: OrganicGrowthOverviewDataService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [OrganicGrowthOverviewDataService]
        });
        service = TestBed.inject(OrganicGrowthOverviewDataService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should set and get currentPeriod', (done) => {
        const period: IOrganicGrowthPeriod = { id: 123 } as IOrganicGrowthPeriod;
        service.getCurrentPeriod().subscribe(value => {
            expect(value).toEqual(period);
            done();
        });
        service.setCurrentPeriod(period);
    });

    it('should set and get refreshedPeriod', (done) => {
        const periodId = 456;
        service.getRefreshedPeriod().subscribe(value => {
            expect(value).toBe(periodId);
            done();
        });
        service.setRefreshedPeriod(periodId);
    });

    it('should set and get currentFilterType', (done) => {
        const filterType = 1;
        service.getCurrentFilterType().subscribe(value => {
            expect(value).toBe(filterType);
            done();
        });
        service.setCurrentFilterType(filterType);
    });

    it('should set and get tableRowsRefresh', (done) => {
        service.getTableRowsRefresh().subscribe(value => {
            expect(value).toBeUndefined();
            done();
        });
        service.setTableRowsRefresh();
    });
});
