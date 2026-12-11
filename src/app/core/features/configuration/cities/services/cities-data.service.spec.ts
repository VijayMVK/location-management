import { CitiesDataService } from './cities-data.service';
import { TestBed } from '@angular/core/testing';

describe('CitiesDataService', () => {
    let service: CitiesDataService;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [CitiesDataService]
        });
        service = TestBed.inject(CitiesDataService);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should emit and retrieve gridRefresh', done => {
        const refresh = true;
        service.getGridRefresh().subscribe(value => {
            expect(value).toBe(refresh);
            done();
        });
        service.setGridRefresh(refresh);
    });
});