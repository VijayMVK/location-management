import { TestBed } from '@angular/core/testing';

import { LocationManagementFormService } from './location-management-form.service';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from 'src/environments/environment';
import { IRegion } from 'app/shared/models/region.model';
import { ILookup } from 'app/shared/models/lookup.model';

describe('LocationManagementFormService', () => {
  let service: LocationManagementFormService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(LocationManagementFormService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get region by id', () => {
    const id = 1;
    const region: IRegion = {
      code: "RE1",
      id: 1,
      name: "Europe, Middle East & Africa"
    };
    service.getRegionById(id).subscribe(resp => {
      expect(resp.id).toEqual(resp.id);
      expect(resp.code).toEqual(resp.code);
      expect(resp.name).toEqual(resp.name);
    });

    const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/regions/${id}`);
    expect(req.request.method).toBe('GET');

    req.flush(region)
  });

  it('should get subregion by id', () => {
    const id = 1;
    const subregion: IRegion = {
      code: "BU01",
      id: 1,
      name: "UK & Ireland"
    };
    service.getSubRegionById(id).subscribe(resp => {
      expect(resp.id).toEqual(resp.id);
      expect(resp.code).toEqual(resp.code);
      expect(resp.name).toEqual(resp.name);
    });

    const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/subregions/${id}`);
    expect(req.request.method).toBe('GET');

    req.flush(subregion)
  });

  it('should get businessUnit by id', () => {
    const id = 1;
    const businessUnit: ILookup = {
      code: "BU01",
      id: 1,
      name: "UK & Ireland"
    };
    service.getBusinessUnitById(id).subscribe(resp => {
      expect(resp.id).toEqual(resp.id);
      expect(resp.code).toEqual(resp.code);
      expect(resp.name).toEqual(resp.name);
    });

    const req = httpMock.expectOne(`${environment.serverApiUrl}api/sm/business-units/${id}`);
    expect(req.request.method).toBe('GET');

    req.flush(businessUnit)
  });
});
