import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { createRequestOption } from 'app/shared/utils/request-util';
import { BehaviorSubject, Observable, of, tap } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
	providedIn: 'root',
})
export class UnitsOfMeasureService {
	private readonly http = inject(HttpClient);
	private cachedUnitOfMeasureResponse?: HttpResponse<string>;
	private readonly unitOfMeasureSubject = new BehaviorSubject<string | null>(null);

	public readonly unitOfMeasureChanges$ = this.unitOfMeasureSubject.asObservable();

	public resourceUrl = environment.serverApiUrl + 'api' + '/sm/uom';

	getUnitOfMeasure(): Observable<HttpResponse<string>> {
		if (this.cachedUnitOfMeasureResponse) {
			this.unitOfMeasureSubject.next(this.cachedUnitOfMeasureResponse.body);
			return of(this.cachedUnitOfMeasureResponse);
		}

		return this.http.get(this.resourceUrl, { observe: 'response', responseType: 'text' }).pipe(
			tap(response => {
				this.cachedUnitOfMeasureResponse = response;
				this.unitOfMeasureSubject.next(response.body);
			}),
		);
	}

	saveUnitOfMeasure(params?: any) {
		this.cachedUnitOfMeasureResponse = undefined;
		this.unitOfMeasureSubject.next(null);
		const options = createRequestOption(params);
		return this.http.post(this.resourceUrl, {}, { params: options, responseType: 'text' });
	}
}
