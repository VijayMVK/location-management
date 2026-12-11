import { TestBed } from '@angular/core/testing';

import { LocationManagementCopyStoreService } from './location-management-copy-store.service';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from 'src/environments/environment';
import { ICopyType } from 'app/shared/models/copy-type.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';

describe('LocationManagementCopyStoreService', () => {
  let service: LocationManagementCopyStoreService;
  let httpMock: HttpTestingController;
  const resourceUrl = environment.serverApiUrl + 'api/sm/locations';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LocationManagementCopyStoreService, provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(LocationManagementCopyStoreService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch copy types', () => {
    const mockCopyTypes: ICopyType[] = [
      { id: 1, name: 'Type 1' },
      { id: 2, name: 'Type 2' }
    ];

    service.getCopyTypes().subscribe((data) => {
      expect(data).toEqual(mockCopyTypes);
    });

    const req = httpMock.expectOne(`${resourceUrl}/copy-actions`);
    expect(req.request.method).toBe('GET');
    req.flush(mockCopyTypes);
  });

  it('should fetch a location copy', () => {
    const locationId = 1;
    const copyId = 2;
    const locationCopy: ILocationDetails = {locationId};

    service.getCopy(locationId, copyId).subscribe((data) => {
      expect(data).toEqual(locationCopy);
    });

    const req = httpMock.expectOne(`${resourceUrl}/${locationId}/actions/${copyId}`);
    expect(req.request.method).toBe('GET');
    req.flush(locationCopy);
  });
});
