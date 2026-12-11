import { TestBed } from '@angular/core/testing';

import { UserGuideMainPageService } from './user-guide-main-page.service';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from 'src/environments/environment';
import { IUserGuideUploadHistory } from 'app/core/features/configuration/user-guide/models/user-guide-upload-history.model';

describe('UserGuideMainPageService', () => {
  let service: UserGuideMainPageService;
  let httpMock: HttpTestingController;
  const resourceUrl = environment.serverApiUrl + 'api/sm/administration/user-guides';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UserGuideMainPageService, provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(UserGuideMainPageService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('uploadUserGuide', () => {
    const formData = new FormData();
    formData.append('file', new File(['abc'],'name'));
    const expectedUrl = `${resourceUrl}`;

    service.uploadUserGuide(formData).subscribe((response) => {
      expect(response).toEqual({});
    });

    const req = httpMock.expectOne(expectedUrl);
    expect(req.request.method).toBe('POST');

    req.flush({}, { status: 200, statusText: 'OK' });
  });

  it('getUploadHistory should return upload history array', () => {
    const mockUploadHistory: IUserGuideUploadHistory[] = [
      {
        id: 1,
        fileName: 'user-guide.pdf',
        lastModifiedBy: 'john doe',
        lastModifiedDate: new Date('2024-01-15')
      },
      {
        id: 2,
        fileName: 'user-guide-v2.pdf',
        lastModifiedBy: 'jane smith',
        lastModifiedDate: new Date('2024-01-20')
      }
    ];
    const expectedUrl = `${resourceUrl}/history`;

    service.getUploadHistory().subscribe((response) => {
      expect(response).toEqual(mockUploadHistory);
      expect(response.length).toBe(2);
      expect(response[0].id).toBe(1);
      expect(response[0].fileName).toBe('user-guide.pdf');
      expect(response[1].id).toBe(2);
      expect(response[1].fileName).toBe('user-guide-v2.pdf');
    });

    const req = httpMock.expectOne(expectedUrl);
    expect(req.request.method).toBe('GET');

    req.flush(mockUploadHistory, { status: 200, statusText: 'OK' });
  });

  it('getUploadHistory should handle empty array response', () => {
    const expectedUrl = `${resourceUrl}/history`;

    service.getUploadHistory().subscribe((response) => {
      expect(response).toEqual([]);
      expect(response.length).toBe(0);
    });

    const req = httpMock.expectOne(expectedUrl);
    expect(req.request.method).toBe('GET');

    req.flush([], { status: 200, statusText: 'OK' });
  });

  it('getUploadHistory should handle error response', () => {
    const expectedUrl = `${resourceUrl}/history`;

    service.getUploadHistory().subscribe({
      next: () => fail('should have failed with 500 error'),
      error: (error) => {
        expect(error.status).toBe(500);
      }
    });

    const req = httpMock.expectOne(expectedUrl);
    expect(req.request.method).toBe('GET');

    req.flush({ error: 'Internal Server Error' }, { status: 500, statusText: 'Internal Server Error' });
  });
});
