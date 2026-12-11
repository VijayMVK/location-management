import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ICountryParameter, IOperationsParameter, IReportConfiguration } from 'app/core/features/self-service-reporting/models/report-configuration.model';
import { ICompany } from 'app/shared/models/company.model';
import { IRegion } from 'app/shared/models/region.model'
import { ICountry } from 'app/shared/models/country.model';
import { IOperation } from 'app/shared/models/operation.model';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { _isEqual } from 'app/shared/services/lodash-utils/utils';
import { ReportFormSection } from 'app/shared/models/form-section.model';
import { REPORT_CONFIGURATION_FORM_SECTIONS } from 'app/core/features/self-service-reporting/constants/report-configuration-form-fields.constants';
import { createRequestOption } from 'app/shared/utils/request-util';

interface OperationSsrFilterRequest {
    countryIds: number[];
    companyIds: number[];
}

@Injectable()
export class ReportingService {
    private readonly http = inject(HttpClient);

    public resourceUrl = environment.serverApiUrl + 'api';

    getFormSection(reportName: string): ReportFormSection {
        return REPORT_CONFIGURATION_FORM_SECTIONS.find(x => _isEqual(x.name.toLowerCase(), reportName.toLowerCase()));
    }

    getReporting(params: any): Observable<HttpResponse<any>> {
        const options = createRequestOption(params);
        return this.http.get<any>(`${this.resourceUrl}/sm/ssr/reports/report-types`, { params: options, observe: 'response' });
    }

    getSubRegions(): Observable<HttpResponse<IRegion[]>> {
        return this.http.get<IRegion[]>(`${this.resourceUrl}/sm/subregions`, { observe: 'response' });
    }

    getCountriesBySubRegion(req?: any): Observable<HttpResponse<ICountry[]>> {
        const options = createRequestOption(req);
        return this.http.get<ICountry[]>(`${this.resourceUrl}/sm/ssr/countries`, { params: options, observe: 'response' });
    }

    getCompanies(req: ICountryParameter): Observable<HttpResponse<ICompany[]>> {
        const options = createRequestOption(req);
        return this.http.get<ICompany[]>(`${this.resourceUrl}/sm/ssr/companies`, { params: options, observe: 'response' });
    }

    getOperationsByCountriesAndCompaniesForSsr(req: IOperationsParameter): Observable<HttpResponse<IOperation[]>> {
        const operationSsrFilterRequest: OperationSsrFilterRequest = {
            countryIds: req.countries,
            companyIds: req.companies
        };
        return this.http.post<IOperation[]>(`${this.resourceUrl}/sm/ssr/operations`, operationSsrFilterRequest, { observe: 'response' });
    }

    reportingPreview(params: any) {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/sm/ssr/templates`, params, {
            params: options,
            observe: 'response',
            responseType: 'blob'
        });
    }

    reportingConfiguration(requestParams: IReportConfiguration, reportType: string) {
        return this.http.post(`${this.resourceUrl}/sm/ssr/reports?reportType=${reportType}`, requestParams, {
            observe: 'response',
            responseType: 'blob'
        });
    }
}
