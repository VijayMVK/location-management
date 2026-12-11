import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { UserFiltersService } from './user-filters.service';
import { environment } from 'src/environments/environment';
import { IUserFilters } from 'app/shared/models/user-filters.model';
import { HttpResponse, provideHttpClient } from '@angular/common/http';

describe('UserFiltersService', () => {
    let service: UserFiltersService;
    let httpMock: HttpTestingController;
    const resourceUrl = environment.serverApiUrl + 'api';

    beforeEach(() => {
        TestBed.configureTestingModule({
            
            providers: [UserFiltersService,provideHttpClient(), provideHttpClientTesting()]
        });
        service = TestBed.inject(UserFiltersService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should fetch user filters using GET', () => {
        const dummyFilters: IUserFilters = {
            screenName: 'Location Management',
            filters: "{\"localShopCode\": true,\"hfmShopCode\": true }"
        };
        const params = { screenName: 'Location Management' };
        service.getUserFilters(params).subscribe((response: HttpResponse<IUserFilters>) => {
            expect(response.body).toEqual(dummyFilters);
        });
        const req = httpMock.expectOne(`${resourceUrl}/sm/user-filters?screenName=Location%20Management`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyFilters);
    });

    it('should save user filters using POST', () => {
        const userFiltersToSave = { screenName: 'Location Management', filters: { location: true, region: false } };
        service.saveUserFilters(userFiltersToSave).subscribe((response: HttpResponse<IUserFilters>) => {
            expect(response.body).toEqual(userFiltersToSave);
        });
        const req = httpMock.expectOne(`${resourceUrl}/sm/user-filters`);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(userFiltersToSave);
        req.flush(userFiltersToSave);
    });
});
