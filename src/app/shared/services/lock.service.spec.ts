import { TestBed } from '@angular/core/testing';

import { LockService } from './lock.service';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { IActivateLockParams, IDeactivateLockParams } from 'app/shared/models/activate-lock-params.model';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { environment } from 'src/environments/environment';

describe('LockService', () => {
  let httpMock: HttpTestingController;
  let service: LockService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(LockService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should POST to /locks and return number for activateLock', () => {
    const mockResponse = 1;
    const params: IActivateLockParams = { resourceId: 1, resourceType: RESOURCE_TYPE.LOCATION_SIZE };

    service.activateLock(params).subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(
      `${environment.serverApiUrl}api/sm/locks/${RESOURCE_TYPE.LOCATION_SIZE}/${1}`,
    );
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);
  });

    it('should DELETE to /locks and do not return anything', () => {
    const params: IDeactivateLockParams = { resourceType: RESOURCE_TYPE.LOCATION_SIZE };

    service.deactivateLock(params).subscribe((resp) => {
      expect(resp).toBeNull();
    });

    const req = httpMock.expectOne(
      `${environment.serverApiUrl}api/sm/locks/${RESOURCE_TYPE.LOCATION_SIZE}`,
    );
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('should DELETE to /locks and do not return anything by deleting all locks', () => {

    service.deactivateAllLocks().subscribe((resp) => {
      expect(resp).toBeNull();
    });

    const req = httpMock.expectOne(
      `${environment.serverApiUrl}api/sm/locks`,
    );
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
