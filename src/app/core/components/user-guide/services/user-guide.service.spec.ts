import { TestBed } from '@angular/core/testing';
import { UserGuideService } from './user-guide.service';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from 'src/environments/environment';

describe('UserGuideService', () => {
  let service: UserGuideService;
  let httpMock: HttpTestingController;
  const resourceUrl = environment.serverApiUrl + 'api/sm/administration';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(UserGuideService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should download the user guide as a Blob and return the full HttpResponse', () => {
    const mockBlob = new Blob(['dummy content'], { type: 'application/pdf' });
    const expectedUrl = `${resourceUrl}/user-guides`;

    service.downloadUserGuide().subscribe(response => {
      expect(response.body).toEqual(mockBlob);
      expect(response.status).toBe(200);
    });

    const req = httpMock.expectOne(expectedUrl);
    expect(req.request.method).toBe('GET');
    expect(req.request.responseType).toBe('blob');

    req.flush(mockBlob, { status: 200, statusText: 'OK' });
  });
});
