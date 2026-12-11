import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from 'src/environments/environment';
import { IManagementOperation } from 'app/core/features/configuration/operations/models/operation-management.model';
import { ITransitLocation } from 'app/core/features/configuration/shared/models/transit-location.model';
import { ICompany } from 'app/shared/models/company.model';
import { Observable } from 'rxjs';
import { createRequestOption } from 'app/shared/utils/request-util';

@Injectable()
export class OperationsService {
    private readonly http = inject(HttpClient);

    public resourceUrl = environment.serverApiUrl + 'api' + '/sm';

    getOperations(params: any) {
        const options = createRequestOption(params);
        return this.http.get(`${this.resourceUrl}/configuration/operations`, { params: options, observe: 'response' });
    }

    getOperationDetails(id: number): Observable<IManagementOperation> {
        return this.http.get<IManagementOperation>(`${this.resourceUrl}/configuration/operations/${id}`);
    }

    getPagedCompaniesByCountry(params: any): Observable<HttpResponse<ICompany[]>> {
        const options = createRequestOption(params);
        return this.http.get<ICompany[]>(`${this.resourceUrl}/configuration/companies-by-country`, {
            params: options,
            observe: 'response'
        });
    }

    getAllCompaniesByCountry(params: any): Observable<HttpResponse<ICompany[]>> {
        const options = createRequestOption(params);
        return this.http.get<ICompany[]>(`${this.resourceUrl}/configuration/all-companies-by-country`, {
            params: options,
            observe: 'response'
        });
    }

    getTransitLocationsByCountry(params: any): Observable<HttpResponse<ITransitLocation[]>> {
        const options = createRequestOption(params);
        return this.http.get<ITransitLocation[]>(`${this.resourceUrl}/transit-locations/by-country`, {
            params: options,
            observe: 'response'
        });
    }

    saveNewOperation(operation: IManagementOperation): Observable<HttpResponse<IManagementOperation>> {
        return this.http.post(`${this.resourceUrl}/configuration/operations/new`, { ...operation }, { observe: 'response' });
    }

    saveExistingOperation(id: number, operation: IManagementOperation): Observable<HttpResponse<IManagementOperation>> {
        return this.http.put(`${this.resourceUrl}/configuration/operations/update/${id}`, { ...operation }, { observe: 'response' });
    }

    createNewTransitLocation(params: any): Observable<HttpResponse<ITransitLocation>> {
        const options = createRequestOption(params);
        return this.http.post<ITransitLocation>(
            `${this.resourceUrl}/transit-locations/add-transit-location-to-operation`,
            {},
            { params: options, observe: 'response' }
        );
    }

    exportExcelOperations(params: any) {
        const options = createRequestOption(params);
        return this.http.post(
            `${this.resourceUrl}/configuration/operations/export`,
            {},
            {
                params: options,
                observe: 'response',
                responseType: 'blob'
            }
        );
    }

    exportExcelOperationsTransitLocations(params: any) {
        const options = createRequestOption(params);
        return this.http.post(
            `${this.resourceUrl}/configuration/operations/export-transit-locations`,
            {},
            {
                params: options,
                observe: 'response',
                responseType: 'blob'
            }
        );
    }
}














