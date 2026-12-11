import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { HTTP_INTERCEPTORS, HttpClient, provideHttpClient } from '@angular/common/http';
import { TokenInterceptor } from './token.interceptor';


describe('Token Interceptor', () => {
  let httpMock: HttpTestingController;
  let httpClient: HttpClient;

  beforeEach(() => {
    TestBed.configureTestingModule({

      providers: [
        provideHttpClient(), provideHttpClientTesting(),
        {
          provide: HTTP_INTERCEPTORS,
          useClass: TokenInterceptor,
          multi: true,
        },
      ],
    });

    httpMock = TestBed.inject(HttpTestingController);
    httpClient = TestBed.inject(HttpClient);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should set token for any endpoint', () => {
    const testUrl = '/endpoint';

    httpClient.get(testUrl).subscribe();

    const httpRequest = httpMock.expectOne(testUrl);
    expect(httpRequest.request.headers.get('Authorization')).toBeDefined();
  });

  it('should not set token for user-details-token', () => {
    const testUrl = '/user-details-token';

    httpClient.get(testUrl).subscribe({});

    const httpRequest = httpMock.expectOne(testUrl);
    expect(httpRequest.request.headers.get('Authorization')).toBeNull();
  });
});