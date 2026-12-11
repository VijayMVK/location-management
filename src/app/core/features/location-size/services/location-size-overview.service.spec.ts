import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { LocationSizeOverviewService } from './location-size-overview.service';
import { environment } from 'src/environments/environment';
import {
  IDataAccuracyParam,
  IDataAccuracyResponse,
  ILocationSizeProperty,
  ILocationSqmInfo,
  IPropertiesParam,
} from 'app/shared/models/location-sqm-info.model';
import { provideHttpClient } from '@angular/common/http';
import { ILocationSizeKPI } from 'app/shared/models/location-size-kpi.model';
import { BUSINESS_TYPE } from 'app/shared/constants/location-management-form.constants';
import { LOCATION_SIZE_PROPERTY_TYPES } from 'app/shared/constants/right-panel-reasons.constants';

describe('LocationSizeOverviewService', () => {
  let service: LocationSizeOverviewService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({

      providers: [LocationSizeOverviewService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(LocationSizeOverviewService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // Verify that no unmatched requests are pending
  });

  it('should call filterLocations and return the filtered locations', () => {
    const mockResponse = { data: 'test' };
    const reqData = { specificFilters: { filter: 'test' } };

    service.filterLocations(reqData).subscribe((response) => {
      expect(response.body).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(
      `${environment.serverApiUrl}api/sm/sizes/filtered`,
    );
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);
  });

  it('should call exportExcel and return the exported blob', () => {
    const mockBlob = new Blob(['excel content'], {
      type: 'application/vnd.ms-excel',
    });
    const params = { specificFilters: { filter: 'test' } };

    service.exportExcel(params).subscribe((response) => {
      expect(response.body).toEqual(mockBlob);
    });

    const req = httpMock.expectOne(
      `${environment.serverApiUrl}api/sm/sizes/export`,
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.responseType).toBe('blob');
    req.flush(mockBlob);
  });

  it('should call getLocationSize and return location size info', () => {
    const mockLocationSqm: ILocationSqmInfo = { totalSqm: 100 };
    const location_id = 1;

    service.getLocationSize(location_id).subscribe((response) => {
      expect(response.body).toEqual(mockLocationSqm);
    });

    const req = httpMock.expectOne(
      `${environment.serverApiUrl}api/sm/sizes/${location_id}`,
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockLocationSqm);
  });

  it('should call saveLocationSize and save location size data', () => {
    const locationSqmData: ILocationSqmInfo = { totalSqm: 100 };

    service.saveLocationSize(locationSqmData, { skipReasonCheck: false }).subscribe((response) => {
      expect(response.body).toEqual(locationSqmData);
    });

    const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/sizes?skipReasonCheck=false`);
    expect(req.request.method).toBe('PUT');
    req.flush(locationSqmData);
  });

  it('should call getUnmappedSpaceReasons and return space reasons', () => {
    const mockReasons = ['Reason1', 'Reason2'];
    const params = { filter: 'test' };

    service.getUnmappedSpaceReasons(params).subscribe((response) => {
      expect(response.body).toEqual(mockReasons);
    });

    const req = httpMock.expectOne(
      `${environment.serverApiUrl}api/sm/enums/unmapped-space-reasons?filter=test`,
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockReasons);
  });

  it('should call getChangeReasons and return change reasons', () => {
    const mockReasons = ['Reason1', 'Reason2'];
    const params = { filter: 'test' };
    service.getChangeReasons(params).subscribe((response) => {
      expect(response.body).toEqual(mockReasons);
    });
    const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/enums/change-in-size-reasons?filter=test`);
    expect(req.request.method).toBe('GET');
    req.flush(mockReasons);
  });

  it('should call getDataAccuracyStatus and return space reasons', () => {
    const mockDataAccuracyStatus: IDataAccuracyResponse = { dataAccuracyStatus: 'Unverified' };
    const params: IDataAccuracyParam = { totalLocationSize: 12, totalOperationalSpace: 22, unmappedSpace: 11, unmappedSpaceReason: 'TOS' };
    service.getDataAccuracyStatus(params).subscribe((response) => {
      expect(response).toEqual(mockDataAccuracyStatus);
    });
    const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/sizes/data-accuracy-status?totalLocationSize=12&totalOperationalSpace=22&unmappedSpace=11&unmappedSpaceReason=TOS`);
    expect(req.request.method).toBe('GET');
    req.flush(mockDataAccuracyStatus);
  });

  it('should call getProperties and return an array of ILocationSizeProperty', () => {
    const params: IPropertiesParam = { businessType: BUSINESS_TYPE.FB, code: LOCATION_SIZE_PROPERTY_TYPES.FOH };
    const mockResponse: ILocationSizeProperty[] = [
      { id: 1, name: 'Property 1' },
      { id: 2, name: 'Property 2' }
    ];

    service.getProperties(params).subscribe(res => {
      expect(res).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(
      r => r.url.includes('/api/sm/sizes/properties') && r.method === 'GET'
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should call getKpiInfo and return result', () => {
    const params = { locationId: 1 };
    const mockKpi: ILocationSizeKPI = { locationsWithSizeWarnings: 100, totalActiveLocations: 50 };

    service.getKpiInfo(params).subscribe(res => {
      expect(res.body).toEqual(mockKpi);
    });

    const req = httpMock.expectOne(
      r => r.url.includes('/api/sm/sizes/aggregations') && r.method === 'GET'
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockKpi, { status: 200, statusText: 'OK' });
  });
});
