import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { IOrganicGrowthGeneralInfo, IPopulationType, IRequestID, IRequestParameter } from 'app/shared/models/organic-growth-general-info.model';
import { IOrganicGrowthRightPanelResponse } from 'app/core/features/organic-growth/models/organic-growth-right-panel-response.model';
import { IOrganicGrowthHistory, IOrganicGrowthHistoryParameter, IOrganicGrowthPeriod, IOrganicGrowthSalesVariation } from 'app/core/features/organic-growth/models/organic-growth.model';
import { environment } from 'src/environments/environment';
import { OrganicGrowthOverviewService } from './organic-growth-overview.service';

describe('OrganicGrowthOverviewService', () => {
    let service: OrganicGrowthOverviewService;
    let httpMock: HttpTestingController;
    const resourceUrl = `${environment.serverApiUrl}api/sm/og`;

    beforeEach(() => {
        TestBed.configureTestingModule({

            providers: [OrganicGrowthOverviewService,provideHttpClient(), provideHttpClientTesting()]
        });
        service = TestBed.inject(OrganicGrowthOverviewService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('Should Instantiate Service', () => {
        expect(service).toBeTruthy();
    });

    it('Should getPeriods', () => {
        const mockResp: IOrganicGrowthPeriod[] = [
            { id: 1, period: 202401 },
            { id: 2, period: 202402 }
        ];

        service.getPeriods().subscribe({
            next: (resp) => {
                expect(resp).toBeDefined();
                expect(resp.length).toEqual(mockResp.length);
            }
        });

        const request = httpMock.expectOne(`${service.resourceUrl}/months/all`);
        expect(request.request.method).toBe('GET');
        request.flush(mockResp);
    });

    it('should retrieve periods', () => {
        const mockPeriods = [{ id: 1, name: 'January' }];
        service.getPeriods().subscribe(periods => {
            expect(periods).toEqual(mockPeriods);
        });
        const req = httpMock.expectOne(`${resourceUrl}/months/all`);
        expect(req.request.method).toBe('GET');
        req.flush(mockPeriods);
    });

    it('should retrieve filter types', () => {
        const mockFilterTypes = [{ id: 1, name: 'Type A' }];
        service.getFilterTypes().subscribe(response => {
            expect(response.body).toEqual(mockFilterTypes);
        });
        const req = httpMock.expectOne(`${resourceUrl}/location-filters`);
        expect(req.request.method).toBe('GET');
        req.flush(mockFilterTypes);
    });

    it('should retrieve organic growth history', () => {
        const mockRequest: IOrganicGrowthHistoryParameter = { ogId: 1, fieldName: 'field1' };
        const mockHistory: IOrganicGrowthHistory[] = [
            { id: 1, lastUpdatedBy: 'User', historyField: { type: 'string', history: 'History 1' }, lastUpdatedDate: '2024-12-01' }
        ];
        service.getHistory(mockRequest).subscribe(history => {
            expect(history).toEqual(mockHistory);
        });
        const req = httpMock.expectOne(`${resourceUrl}/history?ogId=1&fieldName=field1`);
        expect(req.request.method).toBe('GET');
        req.flush(mockHistory);
    });

    it('should retrieve warnings', () => {
        const params = { periodId: 123 };
        const mockWarning = 'Warning message';
        service.getWarnings(params).subscribe(response => {
            expect(response.body).toBe(mockWarning);
        });
        const req = httpMock.expectOne(`${resourceUrl}/data/warnings?periodId=123`);
        expect(req.request.method).toBe('POST');
        req.flush(mockWarning);
    });

    it('should handle empty history response', () => {
        const mockRequest: IOrganicGrowthHistoryParameter = { ogId: 1, fieldName: 'field1' };
        service.getHistory(mockRequest).subscribe(history => {
            expect(history).toEqual([]);
        });
        const req = httpMock.expectOne(`${resourceUrl}/history?ogId=1&fieldName=field1`);
        expect(req.request.method).toBe('GET');
        req.flush([]);
    });

    it('should handle invalid request parameters', () => {
        const mockRequest: any = { ogId: null, fieldName: null };
        service.getHistory(mockRequest).subscribe(
            {
                next: () => fail('should have failed with an error'),
                error: error => {
                    expect(error).toBeTruthy();
                    expect(error.status).toBe(400);
                }
            }
        );
        const req = httpMock.expectOne(`${resourceUrl}/history?ogId=&fieldName=`);
        expect(req.request.method).toBe('GET');
        req.flush({ message: 'Invalid parameters' }, { status: 400, statusText: 'Bad Request' });
    });

    it('should handle server errors gracefully', () => {
        const mockRequest: IOrganicGrowthHistoryParameter = { ogId: 2, fieldName: 'field2' };
        service.getHistory(mockRequest).subscribe({
            next: () => fail('should have failed with an error'),
            error: error => {
                expect(error).toBeTruthy();
                expect(error.status).toBe(500);
            }
        }
        );
        const req = httpMock.expectOne(`${resourceUrl}/history?ogId=2&fieldName=field2`);
        expect(req.request.method).toBe('GET');
        req.flush(
            { message: 'Internal server error' },
            { status: 500, statusText: 'Internal Server Error' }
        );
    });

    it('should handle unauthorized error', () => {
        const mockRequest: IOrganicGrowthHistoryParameter = { ogId: 1, fieldName: 'field1' };
        service.getHistory(mockRequest).subscribe(
            {
                next: () => fail('should have failed with an error'),
                error: error => {
                    expect(error).toBeTruthy();
                    expect(error.status).toBe(401);
                }
            }
        );
        const req = httpMock.expectOne(`${resourceUrl}/history?ogId=1&fieldName=field1`);
        expect(req.request.method).toBe('GET');
        req.flush(
            { message: 'Unauthorized access' },
            { status: 401, statusText: 'Unauthorized' }
        );
    });

    it('should filter organic growths with request parameters', () => {
        const params: IRequestParameter = {
            period: '1',
            exportParams: undefined
        };
        const mockResponse: IPopulationType = {
            dropdowns: {
                ogScopes: [],
                exclusionOptions: [],
                adjustmentReasonCodes: [],
                adjustmentReasonDescriptions: [],
                locationStatuses: [],
                ogStatuses: []
            },
            organicGrowths: undefined
        };

        service.filterOrganicGrowths(params).subscribe(resp => {
            expect(resp).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(`${resourceUrl}/data?period=1&exportParams=`);
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);
    });

    it('should get sales variation details by ID', () => {
        const mockResponse: IOrganicGrowthSalesVariation = {
            locationId: 1, period: 123,
            cmSales: 0,
            pmSales: 0,
            lySales: 0,
            pmVariation: 0,
            lyVariation: 0,
            cmCurrency: '',
            pmCurrency: '',
            lyCurrency: ''
        };

        service.getSalesVariationDetails(1).subscribe(resp => {
            expect(resp).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(`${resourceUrl}/1/sales/discrepancies`);
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);
    });

    it('should get organic growth by ID', () => {
        const mockRequest: IRequestID = { id: 5 };
        const ogGeneralInfo: IOrganicGrowthGeneralInfo = {
            id: 5,
            location: {
                globalShopCode: 'A01', globalShopName: 'Shop A',
                locationId: 0
            },
            ogComments: '',
            reason: null
        };
        const mockResponse: IOrganicGrowthRightPanelResponse = {
            organicGrowthStageDTO: ogGeneralInfo,
            locationRelations: {}
        };

        service.getOrganicGrowthById(mockRequest).subscribe(resp => {
            expect(resp).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(`${resourceUrl}?id=5`);
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);
    });

    it('should export excel data', () => {
        const mockParams: IRequestParameter = {
            period: '202401',
            exportParams: undefined
        };
        const mockIds = [1, 2, 3];
        const mockBlob = new Blob(['dummy data'], { type: 'application/vnd.ms-excel' });

        service.exportExcel(mockParams, mockIds).subscribe(resp => {
            expect(resp.body).toEqual(mockBlob);
        });

        const req = httpMock.expectOne(`${resourceUrl}/exports?period=202401&exportParams=`);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(mockIds);
        expect(req.request.responseType).toBe('blob');
        req.flush(mockBlob);
    });

    it('should PATCH inclusion status with boolean body', () => {
        const id = 15301;
        const isIncluded = true;

        service.updateInclusionStatus(id, isIncluded).subscribe(resp => {
            expect(resp).toBeUndefined();
        });

        const req = httpMock.expectOne(`${resourceUrl}/${id}`);
        expect(req.request.method).toBe('PATCH');
        expect(req.request.body).toBe(true);
        req.flush(null);
    });

    it('should handle error on PATCH inclusion status', () => {
        const id = 999;
        const isIncluded = false;

        service.updateInclusionStatus(id, isIncluded).subscribe({
            next: () => fail('expected error'),
            error: err => {
                expect(err.status).toBe(500);
            }
        });

        const req = httpMock.expectOne(`${resourceUrl}/${id}`);
        expect(req.request.method).toBe('PATCH');
        expect(req.request.body).toBe(false);
        req.flush({ message: 'Server error' }, { status: 500, statusText: 'Server Error' });
    });

});
