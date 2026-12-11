import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { LocationManagementFieldsOptionsService } from './location-management-fields-options.service';
import { environment } from 'src/environments/environment';
import { provideHttpClient } from '@angular/common/http';
import { IBusinessTypesLevel2Params } from 'app/shared/models/location-management-response-models';

describe('LocationManagementFieldsOptionsService', () => {
    let service: LocationManagementFieldsOptionsService;
    let httpMock: HttpTestingController;
    const resourceUrl = environment.serverApiUrl + 'api/sm/enums';

    beforeEach(() => {
        TestBed.configureTestingModule({

            providers: [LocationManagementFieldsOptionsService,provideHttpClient(), provideHttpClientTesting()]
        });
        service = TestBed.inject(LocationManagementFieldsOptionsService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should fetch Avolta Brands', () => {
        const dummyBrands = [{ id: 1, code: 'Brand1', description: 'Brand 1' }, { id: 2, code: 'Brand2', description: 'Brand 2' }];
        service.getAvoltaBrands({query: ''}).subscribe((res) => {
            expect(res.body).toEqual(dummyBrands);
        });

        const req = httpMock.expectOne(`${resourceUrl}/dufry-brands?query=`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyBrands);
    });

    it('should fetch ERP Types', () => {
        const dummyTypes = ['Type1', 'Type2'];
        service.getErpTypes({}).subscribe((res) => {
            expect(res.body).toEqual(dummyTypes);
        });

        const req = httpMock.expectOne(`${resourceUrl}/erp-types`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyTypes);
    });

    it('should fetch Financial Segments', () => {
        const dummyTypes = ['Type1', 'Type2'];
        service.getFinancialShopTypes({}).subscribe((res) => {
            expect(res.body).toEqual(dummyTypes);
        });

        const req = httpMock.expectOne(`${resourceUrl}/financial-shop-types`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyTypes);
    });

    it('should fetch Hudson Concepts', () => {
        const dummyConcepts = ['Concept1', 'Concept2'];
        service.getHudsonConcepts({}).subscribe((res) => {
            expect(res.body).toEqual(dummyConcepts);
        });

        const req = httpMock.expectOne(`${resourceUrl}/hudson-concepts`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyConcepts);
    });

    it('should fetch POS Technologies', () => {
        const dummyTechs = ['Tech1', 'Tech2'];
        service.getPosTechnologies({}).subscribe((res) => {
            expect(res.body).toEqual(dummyTechs);
        });

        const req = httpMock.expectOne(`${resourceUrl}/pos-techs`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyTechs);
    });

    it('should fetch POS Tech Types', () => {
        const dummyTechTypes = ['TechType1', 'TechType2'];
        service.getPosTechTypes({}).subscribe((res) => {
            expect(res.body).toEqual(dummyTechTypes);
        });

        const req = httpMock.expectOne(`${resourceUrl}/pos-tech-types`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyTechTypes);
    });

    it('should fetch Supply Chain Regions', () => {
        const dummyRegions = ['Region1', 'Region2'];
        service.getSupplyChainRegions({}).subscribe((res) => {
            expect(res.body).toEqual(dummyRegions);
        });

        const req = httpMock.expectOne(`${resourceUrl}/supply-chain-regions`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyRegions);
    });

    it('should fetch Business Types', () => {
        const dummyTypes = ['Type1', 'Type2'];
        service.getBusinessTypes({}).subscribe((res) => {
            expect(res.body).toEqual(dummyTypes);
        });

        const req = httpMock.expectOne(`${resourceUrl}/business-types`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyTypes);
    });

    it('should fetch Terminal Passenger Types', () => {
        const dummyPassengerTypes = [{ id: 1, name: 'Type1' }, { id: 2, name: 'Type2' }];
        service.getTerminalPassengerTypes({}).subscribe((res) => {
            expect(res.body).toEqual(dummyPassengerTypes);
        });

        const req = httpMock.expectOne(`${resourceUrl}/passenger-types`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyPassengerTypes);
    });

    it('should fetch Business Type Level2', () => {
        const dummyPassengerTypes = [{ id: 1, name: 'Type1' }, { id: 2, name: 'Type2' }];
        service.getBusinessTypesLevel2(<IBusinessTypesLevel2Params>{}).subscribe((res) => {
            expect(res.body).toEqual(dummyPassengerTypes);
        });

        const req = httpMock.expectOne(`${resourceUrl}/business-types/level2`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyPassengerTypes);
    });

    it('should fetch Security Zones', () => {
        const dummyZones = ['Zone1', 'Zone2'];
        service.getSecurityZones({passengerType: 'DummyPassengerType', query: ''}).subscribe((res) => {
            expect(res.body).toEqual(dummyZones);
        });

        const req = httpMock.expectOne(`${resourceUrl}/security-zones?passengerType=DummyPassengerType&query=`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyZones);
    });

    it('should fetch Schengen Options', () => {
        const dummyOptions = ['Option1', 'Option2'];
        service.getSchengenOptions({region: 'DummyRegion', query: ''}).subscribe((res) => {
            expect(res.body).toEqual(dummyOptions);
        });

        const req = httpMock.expectOne(`${resourceUrl}/schengen-options?region=DummyRegion&query=`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyOptions);
    });

    it('should fetch Shop Grades', () => {
        const dummyGrades = [{ id: 1, name: 'Grade1' }, { id: 2, name: 'Grade2' }];
        service.getShopGrades({}).subscribe((res) => {
            expect(res.body).toEqual(dummyGrades);
        });

        const req = httpMock.expectOne(`${resourceUrl}/shop-grades`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyGrades);
    });

    it('should fetch Hybrid Types', () => {
        const dummyGrades = [{ id: 1, code: 'Type1' }, { id: 2, code: 'Type' }];
        service.getHybridTypes({hybridFlag: true, query: ''}).subscribe((res) => {
            expect(res.body).toEqual(dummyGrades);
        });

        const req = httpMock.expectOne(`${resourceUrl}/hybrid-types?hybridFlag=true&query=`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyGrades);
    });

    it('should fetch Taxation Types', () => {
        const dummyTypes = ['Type1', 'Type2'];
        service.getTaxationTypes({}).subscribe((res) => {
            expect(res.body).toEqual(dummyTypes);
        });

        const req = httpMock.expectOne(`${resourceUrl}/taxation-types`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyTypes);
    });

    it('should fetch Shop Types', () => {
        const dummyTypes = [{ id: 1, name: 'Type1' }, { id: 2, name: 'Type2' }];
        service.getShopTypes({}).subscribe((res) => {
            expect(res.body).toEqual(dummyTypes);
        });

        const req = httpMock.expectOne(`${resourceUrl}/shop-types`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyTypes);
    });

    it('should fetch Service Formats', () => {
        const dummyFormats = [{ id: 1, name: 'Format1' }, { id: 2, name: 'Format2' }];
        service.getServiceFormats({shopType: 'DummyShopType', query: ''}).subscribe((res) => {
            expect(res.body).toEqual(dummyFormats);
        });

        const req = httpMock.expectOne(`${resourceUrl}/service-formats?shopType=DummyShopType&query=`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyFormats);
    });

    it('should fetch Kitchen Concepts', () => {
        const dummyConcepts = [{ id: 1, name: 'Concept1' }, { id: 2, name: 'Concept2' }];
        service.getKitchenConcepts({shopType: 'DummyShopType', query: ''}).subscribe((res) => {
            expect(res.body).toEqual(dummyConcepts);
        });

        const req = httpMock.expectOne(`${resourceUrl}/kitchen-concepts?shopType=DummyShopType&query=`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyConcepts);
    });

    it('should fetch Location Brands', () => {
        const dummyBrands = ['Brand1', 'Brand2'];
        service.getLocationBrands({}).subscribe((res) => {
            expect(res.body).toEqual(dummyBrands);
        });

        const req = httpMock.expectOne(`${resourceUrl}/shop-brands`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyBrands);
    });

    it('should fetch Channels', () => {
        const dummyChannels = [{ id: 1, name: 'Channel1' }, { id: 2, name: 'Channel2' }];
        service.getChannels({}).subscribe((res) => {
            expect(res.body).toEqual(dummyChannels);
        });

        const req = httpMock.expectOne(`${resourceUrl}/channels`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyChannels);
    });

    it('should fetch Sales Types', () => {
        const dummyTypes = ['Type1', 'Type2'];
        service.getSalesTypes({}).subscribe((res) => {
            expect(res.body).toEqual(dummyTypes);
        });

        const req = httpMock.expectOne(`${resourceUrl}/sales-types`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyTypes);
    });

    it('should fetch Location Statuses', () => {
        const dummyStatuses = [{ id: 1, name: 'Status1' }, { id: 2, name: 'Status2' }];
        service.getLocationStatuses({}).subscribe((res) => {
            expect(res.body).toEqual(dummyStatuses);
        });

        const req = httpMock.expectOne(`${resourceUrl}/location-statuses`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyStatuses);
    });

    it('should fetch Location Types', () => {
        const dummyTypes = ['Type1', 'Type2'];
        service.getLocationTypes({}).subscribe((res) => {
            expect(res.body).toEqual(dummyTypes);
        });

        const req = httpMock.expectOne(`${resourceUrl}/location-types`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyTypes);
    });

    it('should fetch Avolta FB Brands', () => {
        const dummyBrands = [{ id: 1, code: 'Brand1', description: 'Brand 1' }, { id: 2, code: 'Brand2', description: 'Brand 2' }];
        service.getAvoltaFbBrands({locationBrand: 'DummyBrand', query: ''}).subscribe((res) => {
            expect(res.body).toEqual(dummyBrands);
        });

        const req = httpMock.expectOne(`${resourceUrl}/avolta-fb-brands?locationBrand=DummyBrand&query=`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyBrands);
    });

    it('should fetch FB Mono Brands', () => {
        const dummyBrands = ['Brand1', 'Brand2'];
        service.getFbMonoBrands({locationBrand: 'DummyBrand', query: ''}).subscribe((res) => {
            expect(res.body).toEqual(dummyBrands);
        });

        const req = httpMock.expectOne(`${resourceUrl}/external-fb-mono-brands?locationBrand=DummyBrand&query=`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyBrands);
    });

    it('should fetch configured FB Mono Brands as objects', () => {
        const dummyBrands = [{
            id: 1,
            code: 'Brand1',
            description: 'Display Brand 1',
            displayBrand: 'Display Brand 1',
            brandRegion: 'Germany'
        }];
        service.getFbMonoBrands({locationBrand: 'DummyBrand', query: ''}).subscribe((res) => {
            expect(res.body).toEqual(dummyBrands);
        });

        const req = httpMock.expectOne(`${resourceUrl}/external-fb-mono-brands?locationBrand=DummyBrand&query=`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyBrands);
    });

    it('should fetch warehouse types', () => {
        const dummyTypes = [{ id: 1, name: 'Type1' }, { id: 2, name: 'Type2' }];
        service.getWarehouseTypes().subscribe((res) => {
            expect(res.body).toEqual(dummyTypes);
        });
        const req = httpMock.expectOne(`${resourceUrl}/warehouse-types`);
        expect(req.request.method).toBe('GET');
        req.flush(dummyTypes);
    });
});
