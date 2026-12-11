import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { BranchService } from './branch.service';
import { environment } from 'src/environments/environment';
import { IBranch } from 'app/shared/models/branch.model';
import { provideHttpClient } from '@angular/common/http';
import { Page } from 'app/shared/models/page.model';

describe('BranchService', () => {
  let service: BranchService;
  let httpMock: HttpTestingController;
  const resourceUrl = environment.serverApiUrl + 'api/sm/configuration';

  beforeEach(() => {
    TestBed.configureTestingModule({

      providers: [BranchService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BranchService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should get branches', () => {
    const backendPage = {
      content: [
        {
          id: 1,
          code: 'B01',
          name: 'Zurich Airport',
          country: {
            code: 'CH',
            name: 'Switzerland'
          },
          lastModifiedDate: '2026-05-15T00:00:00Z'
        }
      ],
      totalPages: 1,
      totalElements: 1,
      last: true,
      first: true,
      numberOfElements: 1,
      size: 20,
      number: 0,
      empty: false
    } as Page<any>;

    service.getBranch({ page: 0, size: 20 }).subscribe((resp) => {
      expect(resp.totalElements).toBe(1);
      expect(resp.content[0]).toMatchObject({
        id: 1,
        code: 'B01',
        name: 'Zurich Airport',
        country: {
          code: 'CH',
          name: 'Switzerland',
          label: 'CH - Switzerland'
        },
        label: 'B01 - Zurich Airport'
      } as IBranch);
    });

    const req = httpMock.expectOne(request => request.method === 'GET' && request.url === `${resourceUrl}/branches`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('0');
    expect(req.request.params.get('size')).toBe('20');
    req.flush(backendPage);
  });

  it('should get new branch code', () => {
    const mockBranchCode = 'BR123';
    service.getBranchCode({}).subscribe((resp) => {
      expect(resp.body).toEqual(mockBranchCode);
    });
    const req = httpMock.expectOne(`${resourceUrl}/new-branch-code`);
    expect(req.request.method).toBe('GET');
    req.flush(mockBranchCode);
  });

  it('should save new branch', () => {
    const mockBranch: IBranch = { id: 1, name: 'Branch1' };
    service.saveNewBranch(mockBranch).subscribe((resp) => {
      expect(resp.body).toEqual(mockBranch);
    });
    const req = httpMock.expectOne(`${resourceUrl}/branch/save`);
    expect(req.request.method).toBe('POST');
    req.flush(mockBranch);
  });

  it('should update existing branch', () => {
    const mockBranch: IBranch = { id: 1, name: 'Branch1' };
    service.updateExistingBranch(mockBranch).subscribe((resp) => {
      expect(resp.body).toEqual(mockBranch);
    });
    const req = httpMock.expectOne(`${resourceUrl}/branch/update/1`);
    expect(req.request.method).toBe('PUT');
    req.flush(mockBranch);
  });

  it('should export excel', () => {
    const mockExcelBlob = new Blob([''], { type: 'application/vnd.ms-excel' });
    service.exportExcel({}, []).subscribe((resp) => {
      expect(resp.body).toEqual(mockExcelBlob);
    });
    const req = httpMock.expectOne(`${resourceUrl}/branches/export`);
    expect(req.request.method).toBe('GET');
    req.flush(mockExcelBlob);
  });
});













