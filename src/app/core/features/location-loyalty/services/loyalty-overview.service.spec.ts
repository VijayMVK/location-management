import { TestBed } from '@angular/core/testing';

import { LoyaltyOverviewService } from './loyalty-overview.service';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { environment } from 'src/environments/environment';
import { MOCK_RESP_LOYALTY_GRID } from '../components/location-loyalty-overview/loyalty-overview-table/loyalty-overview-table-mock-data-for-test';
import { provideHttpClient } from '@angular/common/http';
import { IBrands } from 'app/core/features/location-loyalty/models/loyalty-grid-response.model';
import { ILookup } from 'app/shared/models/lookup.model';
import { ILoyaltyExportFilters } from 'app/core/features/location-loyalty/models/loyalty-export-filters.model';

describe('LoyaltyOverviewService', () => {
  let service: LoyaltyOverviewService;
  let httpMock: HttpTestingController;
  const resourceUrl = environment.serverApiUrl + 'api/sm/loyalty';


  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LoyaltyOverviewService, provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(LoyaltyOverviewService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch data grid and dropdowns', () => {
    service.getLoyalties({}).subscribe((res) => {
      expect(res).toStrictEqual(MOCK_RESP_LOYALTY_GRID);
    });

    const req = httpMock.expectOne(`${resourceUrl}/filtered`);
    expect(req.request.method).toBe('GET');
    req.flush(MOCK_RESP_LOYALTY_GRID);
  });

  it('should fetch brands successfully', () => {
    const mockBrandsResponse: IBrands[] = [
      { id: 5, name: 'Artesanias & Electronicos', code: '2005375', region: 'Global' },
      { id: 2, code: 'B2', name: 'Brand 2' }
    ];
    const locationId = 123;
    service.getBrands(locationId).subscribe(response => {
      expect(response).toEqual(mockBrandsResponse);
    });
    const req = httpMock.expectOne((req) =>
      req.method === 'GET' && req.url.includes(`api/sm/locations/${locationId}/brands`)
    );
    req.flush(mockBrandsResponse);
  });

  it('should fetch partner programs by location successfully', () => {
    const mockPartnerProgramsResponse: ILookup[] = [
      { id: 1, code: 'Earn membership points' },
      { id: 3, code: 'No Participation' }
    ];
    const locationId = 14921;
    service.getPartnerProgramsByLocation(locationId).subscribe(response => {
      expect(response).toEqual(mockPartnerProgramsResponse);
    });
    const req = httpMock.expectOne(`${resourceUrl}/${locationId}/partner-programs`);
    expect(req.request.method).toBe('GET');
    req.flush(mockPartnerProgramsResponse);
  });

  it('should export standard excel and return HttpResponse<Blob>', () => {
    const mockBlob = new Blob(['standard content'], { type: 'application/json'});
    const requestParams = {};
    const exportFilter: ILoyaltyExportFilters = { globalCode: 'abc' };

    service.exportStandardExcel(requestParams, exportFilter).subscribe((res) => {
      expect(res.body).toEqual(mockBlob);
      expect(res.status).toBe(200);
    });

    const req = httpMock.expectOne(`${resourceUrl}/export/standard`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(exportFilter);
    req.flush(mockBlob, { status: 200, statusText: 'OK' });
  });

  it('should export detailed excel and return HttpResponse<Blob>', () => {
    const mockBlob = new Blob(['detailed content'], { type: 'application/json' });
    const requestParams = {};
    const exportFilter: ILoyaltyExportFilters = { globalCode: 'abc' };

    service.exportDetailedExcel(requestParams, exportFilter).subscribe((res) => {
      expect(res.body).toEqual(mockBlob);
      expect(res.status).toBe(200);
    });

    const req = httpMock.expectOne(`${resourceUrl}/export/detailed`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(exportFilter);
    req.flush(mockBlob, { status: 200, statusText: 'OK' });
  });
});
