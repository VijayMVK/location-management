import { UnitsOfMeasureService } from './units-of-measure.service';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
describe('CompanyManagementAddEditService - Save Methods', () => {
    let service: UnitsOfMeasureService;
    let httpMock: HttpTestingController;
    const resourceUrl = environment.serverApiUrl + 'api' + '/sm/uom';

    beforeEach(() => {
        TestBed.configureTestingModule({
            
            providers: [UnitsOfMeasureService,provideHttpClient(), provideHttpClientTesting()],
        });
        service = TestBed.inject(UnitsOfMeasureService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should save unit of measure', () => {
        service.saveUnitOfMeasure().subscribe(res => {
            expect(res).toBeNull();
        });

        const req = httpMock.expectOne(`${resourceUrl}`);
        expect(req.request.method).toBe('POST');
        req.flush(null);
    });

});