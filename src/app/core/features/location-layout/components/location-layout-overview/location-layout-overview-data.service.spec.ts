import { TestBed } from '@angular/core/testing';
import { LocationLayoutOverviewDataService } from './location-layout-overview-data.service';

describe('LocationLayoutOverviewDataService', () => {
    let service: LocationLayoutOverviewDataService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [LocationLayoutOverviewDataService]
        });
        service = TestBed.inject(LocationLayoutOverviewDataService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should emit and get tableParams', (done) => {
        const params = { page: 1, size: 10 };
        service.getTableParamsSubject().subscribe(value => {
            expect(value).toEqual(params);
            done();
        });
        service.setTableParamsSubject(params);
    });
});