import { HttpClient, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { IPaxQuarterIndicator, IPaxUploadIndicatorParameter } from 'app/shared/models/pax-configuration-selection.model';
import { createRequestOption } from 'app/shared/utils/request-util';
import { map, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { IPaxByDestinationByTerminalCompaniesRequest, IPaxByDestinationByTerminalDestinationCountriesRequest, IPaxByDestinationByTerminalOperationsRequest, IPaxByDestinationByTerminalTerminalsRequest } from '../components/pax-overview/pax-by-destination-by-terminal/pax-by-destination-by-terminal-request.model';
import { PaxCompanyData, PaxDataCompanyForDestinationTerminalDTO, PaxDataDestinationCountryForDestinationTerminalDTO, PaxDataTerminalForDestinationTerminalDTO, PaxDestinationCountryData, PaxOperationData, PaxTerminalData } from '../components/pax-overview/pax-by-destination-by-terminal/pax-by-destination-by-terminal.models';

export const API_SM_PAX = `${environment.serverApiUrl}api/sm/pax`;
export const API_SM_PAX_DATA_COMPANIES_BY_DESTINATION_BY_TERMINAL
    = `${API_SM_PAX}/data/companies-by-destination-by-terminal`;

export const API_SM_PAX_DATA_OPERATIONS_BY_DESTINATION_BY_TERMINAL
    = `${API_SM_PAX}/data/operations-by-destination-by-terminal`;

export const API_SM_PAX_DATA_TERMINALS_BY_DESTINATION_BY_TERMINAL
    = `${API_SM_PAX}/data/terminals-by-destination-by-terminal`;

export const API_SM_PAX_DATA_DESTINATION_COUNTRIES_BY_DESTINATION_BY_TERMINAL
    = `${API_SM_PAX}/data/destination-countries-by-destination-by-terminal`;

@Injectable()
export class PaxOverviewService {
    protected http = inject(HttpClient);

    private readonly resourceUrl = API_SM_PAX;

    getRule(req?: any) {
        const options = createRequestOption(req);
        return this.http.get(`${this.resourceUrl}/rule-aggregations/summarize`, { params: options, observe: 'response' });
    }

    exportExcel(req?: any): Observable<any> {
        const options = createRequestOption(req);
        return this.http.post(
            `${this.resourceUrl}/exports`,
            {},
            {
                params: options,
                observe: 'response',
                responseType: 'blob'
            }
        );
    }

    downloadTemplate(params: any): Observable<any> {
        const options = createRequestOption(params);
        return this.http.post(`${this.resourceUrl}/templates`, options, {
            observe: 'response',
            responseType: 'blob'
        });
    }

    uploadTemplate(params: any, body: any): Observable<HttpResponse<number>> {
        const options = createRequestOption(params);
        return this.http.post<number>(`${this.resourceUrl}/upload`, body, { params: options, observe: 'response' });
    }

    processUploadedFile(fileId: number) {
        return this.http.post(`${this.resourceUrl}/process/${fileId}`, { observe: 'response' });
    }

    getFileStatus(fileId: number) {
        return this.http.post(`${this.resourceUrl}/status/${fileId}`, { observe: 'response' });
    }

    downloadErrorsFile(fileId: number) {
        return this.http.get(`${this.resourceUrl}/download-error-file/${fileId}`, {
            observe: 'response',
            responseType: 'blob'
        });
    }

    getTableCountries(req?: any): Observable<HttpResponse<any>> {
        const options = createRequestOption(req);
        return this.http.get(`${this.resourceUrl}/data/countries`, { params: options, observe: 'response' });
    }

    getTableCompanies(req?: any): Observable<HttpResponse<any[]>> {
        const options = createRequestOption(req);
        return this.http.get<any[]>(`${this.resourceUrl}/data/companies`, { params: options, observe: 'response' });
    }

    getOperations(req?: any): Observable<HttpResponse<any[]>> {
        const options = createRequestOption(req);
        return this.http.get<any[]>(`${this.resourceUrl}/data/operations`, { params: options, observe: 'response' });
    }

    getTerminals(req?: any): Observable<HttpResponse<any[]>> {
        const options = createRequestOption(req);
        return this.http.get<any[]>(`${this.resourceUrl}/data/terminals`, { params: options, observe: 'response' });
    }

    getStores(req?: any): Observable<HttpResponse<any[]>> {
        const options = createRequestOption(req);
        return this.http.get<any[]>(`${this.resourceUrl}/data/locations`, { params: options, observe: 'response' });
    }

    getDestinationByTerminalCompanies(req: IPaxByDestinationByTerminalCompaniesRequest): Observable<PaxCompanyData[]> {
        const options = createRequestOption(req);
        return this.http.get<PaxDataCompanyForDestinationTerminalDTO[]>(
            API_SM_PAX_DATA_COMPANIES_BY_DESTINATION_BY_TERMINAL,
            { params: options }
        ).pipe(
			map((companies: PaxDataCompanyForDestinationTerminalDTO[]) =>
				companies.map(company => new PaxCompanyData(company))
			)
		);
    }

    getDestinationByTerminalOperations(req: IPaxByDestinationByTerminalOperationsRequest): Observable<PaxOperationData[]> {
        const options = createRequestOption(req);
        return this.http.get<PaxDataCompanyForDestinationTerminalDTO[]>(
			API_SM_PAX_DATA_OPERATIONS_BY_DESTINATION_BY_TERMINAL,
			{ params: options }
		).pipe(
			map((operations: PaxDataCompanyForDestinationTerminalDTO[]) =>
				operations.map(operation => new PaxOperationData(operation))
			)
		);
    }

    getDestinationByTerminalTerminals(req: IPaxByDestinationByTerminalTerminalsRequest): Observable<PaxTerminalData[]> {
        const options = createRequestOption(req);
        return this.http.get<PaxDataTerminalForDestinationTerminalDTO[]>(
			API_SM_PAX_DATA_TERMINALS_BY_DESTINATION_BY_TERMINAL,
			{ params: options }
		).pipe(
			map((terminals: PaxDataTerminalForDestinationTerminalDTO[]) =>
				terminals.map(terminal => new PaxTerminalData(terminal))
			)
		);
    }

    getDestinationByTerminalDestinationCountries(req: IPaxByDestinationByTerminalDestinationCountriesRequest): Observable<PaxDestinationCountryData[]> {
        const options = createRequestOption(req);
        return this.http.get<PaxDataDestinationCountryForDestinationTerminalDTO[]>(
			API_SM_PAX_DATA_DESTINATION_COUNTRIES_BY_DESTINATION_BY_TERMINAL,
			{ params: options }
		).pipe(
			map((destinationCountries: PaxDataDestinationCountryForDestinationTerminalDTO[]) =>
				destinationCountries.map(destinationCountry => new PaxDestinationCountryData(destinationCountry))
			)
		);
    }

    getPaxByDestination(req?: any): Observable<HttpResponse<any[]>> {
        const options = createRequestOption(req);
        return this.http.get<any[]>(`${this.resourceUrl}/data/by-destination`, { params: options, observe: 'response' });
    }

    getPaxUploadIndicators(req: IPaxUploadIndicatorParameter): Observable<IPaxQuarterIndicator[]> {
        const options = createRequestOption(req);
        return this.http.get<IPaxQuarterIndicator[]>(`${this.resourceUrl}/upload-indicators`, { params: options });
    }

    savePaxUploadIndicators(payload: IPaxQuarterIndicator[]): Observable<IPaxQuarterIndicator[]> {
        return this.http.put<IPaxQuarterIndicator[]>(`${this.resourceUrl}/upload-indicators`, payload);
    }
}
