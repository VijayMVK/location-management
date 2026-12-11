import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ICity } from 'app/shared/models/city.model';
import { ITransitLocation } from 'app/core/features/configuration/shared/models/transit-location.model';
import { ITerminal } from 'app/shared/models/terminal.model';
import { IManagementCountry } from 'app/shared/models/country.model';
import { createRequestOption } from 'app/shared/utils/request-util';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable()
export class TransitLocationsService {
    private readonly http = inject(HttpClient);

    public resourceUrl = environment.serverApiUrl + 'api' + '/sm';

    // ** Overview Endpoints **/

    getTransitLocations(params: any): Observable<HttpResponse<any>> {
        const options = createRequestOption(params);
        return this.http.get<any>(`${this.resourceUrl}/transit-locations`, { params: options, observe: 'response' });
    }

    getTerminals(id: number): Observable<ITerminal[]> {
        return this.http.get<ITerminal[]>(`${this.resourceUrl}/transit-locations/${id}/terminals`);
    }

    exportExcelTransitLocations(params: any): Observable<HttpResponse<any>> {
        const options = createRequestOption(params);
        return this.http.post(
            `${this.resourceUrl}/transit-locations/export`,
            {},
            {
                params: options,
                observe: 'response',
                responseType: 'blob'
            }
        );
    }

    exportExcelTransitLocationsAndTerminals(params: any): Observable<HttpResponse<any>> {
        const options = createRequestOption(params);
        return this.http.post(
            `${this.resourceUrl}/transit-locations/export-terminals`,
            {},
            {
                params: options,
                observe: 'response',
                responseType: 'blob'
            }
        );
    }

    // ** Add & Edit Endpoints **/

    getTransitLocationDetails(id: number): Observable<ITransitLocation> {
        return this.http.get<ITransitLocation>(`${this.resourceUrl}/transit-locations/${id}`);
    }

    saveNewTransitLocation(transitLocation: ITransitLocation): Observable<HttpResponse<ITransitLocation>> {
        return this.http.post(`${this.resourceUrl}/transit-locations`, { ...transitLocation }, { observe: 'response' });
    }

    saveExistingTransitLocation(id: number, transitLocation: ITransitLocation): Observable<HttpResponse<ITransitLocation>> {
        return this.http.put(`${this.resourceUrl}/transit-locations/${id}`, { ...transitLocation }, { observe: 'response' });
    }

    getCountries(params: any): Observable<HttpResponse<IManagementCountry[]>> {
        const options = createRequestOption(params);
        return this.http.get<IManagementCountry[]>(`${this.resourceUrl}/configuration/countries`, { params: options, observe: 'response' });
    }

    getCities(params: any): Observable<HttpResponse<ICity[]>> {
        const options = createRequestOption(params);
        return this.http.get<ICity[]>(`${this.resourceUrl}/configuration/cities/by-country`, { params: options, observe: 'response' });
    }

    getAllCitiesByCountry(params: any): Observable<HttpResponse<ICity[]>> {
        const options = createRequestOption(params);
        return this.http.get<ICity[]>(`${this.resourceUrl}/country-cities`, { params: options, observe: 'response' });
    }

    getNextTerminalCode(id: number): Observable<number> {
        return this.http.get<number>(`${this.resourceUrl}/terminals/${id}/codes`);
    }

    createNewTerminal(terminal: ITerminal): Observable<HttpResponse<ITerminal>> {
        return this.http.post(`${this.resourceUrl}/terminals`, { ...terminal }, { observe: 'response' });
    }

    updateExistingTerminal(id: number, terminal: ITerminal): Observable<HttpResponse<ITerminal>> {
        return this.http.put(`${this.resourceUrl}/terminals/${id}`, { ...terminal }, { observe: 'response' });
    }
}














