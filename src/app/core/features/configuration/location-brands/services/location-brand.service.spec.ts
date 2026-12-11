import { HttpResponse, HttpStatusCode, provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ILocationBrandAssociation } from 'app/core/features/configuration/location-brands/models/location-brand-association.model';
import { Page } from 'app/shared/models/page.model';
import { LocationBrandService } from './location-brand.service';

describe('LocationBrandService', () => {
    let service: LocationBrandService;
    let httpMock: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [LocationBrandService, provideHttpClient(), provideHttpClientTesting()],
        });

        service = TestBed.inject(LocationBrandService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should instantiate service', () => {
        expect(service).toBeTruthy();
    });

    it('should GET location brand associations with request options', () => {
        const mockData: Page<ILocationBrandAssociation> = {
            content: [{ id: 1, locationBrand: 'Avolta Retail Brand', displayBrand: 'Brand A', brandRegion: 'Global' }],
            pageable: {
                pageNumber: 0,
                pageSize: 10,
                sort: { sorted: true, unsorted: false, empty: false },
                offset: 0,
                paged: true,
                unpaged: false,
            },
            totalPages: 1,
            totalElements: 1,
            last: true,
            first: true,
            size: 10,
            number: 0,
            numberOfElements: 1,
            empty: false,
        };
        const params = { page: 1, size: 10, sort: ['locationBrand,asc'] };

        service.getLocationBrandAssociations(params).subscribe((resp: HttpResponse<Page<ILocationBrandAssociation>>) => {
            expect(resp.body).toEqual(mockData);
            expect(resp.body?.content).toEqual(mockData.content);
            expect(resp.body?.totalElements).toBe(1);
        });

        const req = httpMock.expectOne(request => request.url === `${service.resourceUrl}/brands`);
        expect(req.request.method).toBe('GET');
        expect(req.request.params.get('page')).toBe('1');
        expect(req.request.params.get('size')).toBe('10');

        req.flush(mockData, { status: 200, statusText: 'OK' });
    });

    it('should export excel', () => {
        service.exportExcel({gridHasRows: true, exportParams: {}}).subscribe((resp: HttpResponse<Blob>) => {
            expect(resp.status).toEqual(HttpStatusCode.Ok);
        });

        const req = httpMock.expectOne(request => request.url === `${service.resourceUrl}/brands/export`);
        expect(req.request.method).toBe('POST');

        req.flush(new Blob(['content']), { status: HttpStatusCode.Ok, statusText: 'OK' });
    });

    it('should GET location brand options', () => {
        const mockOptions = ['Brand1', 'Brand2'];

        service.getLocationBrandOptions().subscribe((resp: HttpResponse<string[]>) => {
            expect(resp.body).toEqual(mockOptions);
        });

        const req = httpMock.expectOne(request => request.url === `${service.resourceUrl}/brands/types`);
        expect(req.request.method).toBe('GET');

        req.flush(mockOptions, { status: 200, statusText: 'OK' });
    });

    it('should POST to create a new location brand association', () => {
        const association: ILocationBrandAssociation = {
            locationBrand: 'Avolta F&B Brand',
            displayBrand: 'Alexa\'s brand',
            brandRegion: 'Global',
        };

        let completed = false;
        service.createLocationBrandAssociation(association).subscribe({
            next: () => {
                completed = true;
            },
            complete: () => {
                expect(completed).toBe(true);
            }
        });

        const req = httpMock.expectOne(request => request.url === `${service.resourceUrl}/brands`);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(association);

        req.flush(null, { status: 200, statusText: 'OK' });
    });

    it('should PUT to update an existing location brand association', () => {
        const association: ILocationBrandAssociation = {
            id: 1,
            locationBrand: 'Avolta F&B Brand',
            displayBrand: 'Updated brand',
            brandRegion: 'Germany',
        };

        let completed = false;
        service.updateLocationBrandAssociation(association.id, association).subscribe({
            next: () => {
                completed = true;
            },
            complete: () => {
                expect(completed).toBe(true);
            }
        });

        const req = httpMock.expectOne(request => request.url === `${service.resourceUrl}/brands/1`);
        expect(req.request.method).toBe('PUT');
        expect(req.request.body).toEqual(association);

        req.flush(null, { status: 200, statusText: 'OK' });
    });
});

