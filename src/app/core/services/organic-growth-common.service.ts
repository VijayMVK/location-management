import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ILocationIdParam } from 'app/shared/models/organic-growth-general-info.model';
import { createRequestOption } from 'app/shared/utils/request-util';
import { Observable } from 'rxjs';
import { ORGANIC_GROWTH_URL } from '../features/organic-growth/services/organic-growth-overview.service';

@Injectable({
	providedIn: 'root',
})
export class OrganicGrowthCommonService {
	protected http = inject(HttpClient);

	getOrganicGrowthIdByLocation(params: ILocationIdParam): Observable<number> {
		const options = createRequestOption(params);
		return this.http.get<number>(`${ORGANIC_GROWTH_URL}/data/locations`, { params: options });
	}
}
