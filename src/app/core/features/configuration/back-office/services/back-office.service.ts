import { HttpClient, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { HelperService } from 'app/core/services/helper.service';
import { IBranch } from 'app/shared/models/branch.model';
import { ICompany } from 'app/shared/models/company.model';

import { IManagementBackOffice } from 'app/shared/models/back-office.model';
import { Page } from 'app/shared/models/page.model';
import { createRequestOption } from 'app/shared/utils/request-util';
import { map, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable()
export class BackOfficeService {
    private readonly http = inject(HttpClient);

    backOffice: IManagementBackOffice;
    public resourceUrl = environment.serverApiUrl + 'api' + '/sm/configuration';

    getBackOffice(params: any): Observable<Page<IManagementBackOffice>> {
        const options = createRequestOption(params);
        return this.http
            .get<Page<IManagementBackOffice>>(`${this.resourceUrl}/back-offices`, { params: options })
            .pipe(
                map((page: Page<IManagementBackOffice>) => ({
                    ...page,
                    content: page?.content.map(backOfficeGrid => this.mapToBackOffice(backOfficeGrid)) || []
                }))
            );
    }

    getCompaniesByCountry(req?: any): Observable<HttpResponse<ICompany[]>> {
        const options = createRequestOption(req);
        return this.http.get<ICompany[]>(`${this.resourceUrl}/companies`, {
            params: options,
            observe: 'response'
        });
    }

    getBranchesCompany(req: any) {
        const options = createRequestOption(req);
        return this.http.get<IBranch[]>(`${this.resourceUrl}/branch-location`, { params: options });
    }

    getBackOfficeCode(req: any) {
        const options = createRequestOption(req);
        return this.http.get(`${this.resourceUrl}/back-offices/code`, { params: options, observe: 'response', responseType: 'text' });
    }

    getBackOfficeDetails(id: number): Observable<HttpResponse<IManagementBackOffice>> {
        return this.http.get<IManagementBackOffice>(`${this.resourceUrl}/back-offices/${id}`, { observe: 'response' });
    }

    saveNewBackOffice(backOffice: IManagementBackOffice): Observable<IManagementBackOffice> {
        return this.http.post(`${this.resourceUrl}/back-offices`, { ...backOffice });
    }

    saveExistingBackOffice(id: number, backOffice: IManagementBackOffice): Observable<HttpResponse<IManagementBackOffice>> {
        return this.http.put(`${this.resourceUrl}/back-offices/${id}`, { ...backOffice }, { observe: 'response' });
    }

    exportExcel(params: any, ids: any) {
        return this.http.get(`${this.resourceUrl}/back-offices/exports`, {
            observe: 'response',
            responseType: 'blob'
        });
    }

    private mapToBackOffice(apiBackoffice: IManagementBackOffice): IManagementBackOffice {
        const baseBackOffice = {
            code: apiBackoffice.codeSmall,
            name: apiBackoffice.name
        };

        return {
            ...apiBackoffice,
            country: {
                ...apiBackoffice.country,
                label: HelperService.prefixWithLabelOnEntity(apiBackoffice.country, ['codeIso', 'name'])
            },
            branch: {
                ...apiBackoffice.branch,
                label: HelperService.prefixWithLabelOnEntity(apiBackoffice.branch, ['code', 'name'])
            },
            company: {
                ...apiBackoffice.company,
                label: HelperService.prefixWithLabelOnEntity(apiBackoffice.company, ['code', 'name'])
            },
            label: HelperService.prefixWithLabelOnEntity(baseBackOffice, ['code', 'name'])
        };
    }
}














