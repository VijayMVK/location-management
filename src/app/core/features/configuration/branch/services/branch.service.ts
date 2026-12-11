import { HttpClient, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { HelperService } from 'app/core/services/helper.service';
import { IBranch } from 'app/shared/models/branch.model';
import { Page } from 'app/shared/models/page.model';
import { createRequestOption } from 'app/shared/utils/request-util';
import { map, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
	providedIn: 'root',
})
export class BranchService {
	private readonly http = inject(HttpClient);

	public resourceUrl = environment.serverApiUrl + 'api' + '/sm/configuration';

	getBranch(params: any): Observable<Page<IBranch>> {
		const options = createRequestOption(params);
		return this.http
			.get<Page<IBranch>>(`${this.resourceUrl}/branches`, { params: options })
            .pipe(
				map((page: Page<IBranch>) => ({
					...page,
					content: page?.content.map(branch => this.mapToIBranch(branch)) || [],
				})),
			);
	}

	getBranchCode(req: any) {
		const options = createRequestOption(req);
		return this.http.get(`${this.resourceUrl}/new-branch-code`, {
			params: options,
			observe: 'response',
			responseType: 'text',
		});
	}

	saveNewBranch(branch: IBranch): Observable<HttpResponse<IBranch>> {
		return this.http.post(`${this.resourceUrl}/branch/save`, { ...branch }, { observe: 'response' });
	}

	updateExistingBranch(branch: IBranch): Observable<HttpResponse<IBranch>> {
		return this.http.put(
			`${this.resourceUrl}/branch/update/${branch.id}`,
			{ ...branch },
			{ observe: 'response' },
		);
	}

	exportExcel(params: any, locationIds: any): Observable<HttpResponse<Blob>> {
		return this.http.get(`${this.resourceUrl}/branches/export`, {
			observe: 'response',
			responseType: 'blob',
		});
	}

	private mapToIBranch(branch: IBranch): IBranch {
		return {
			...branch,
			country: {
				...branch.country,
				label: HelperService.prefixWithLabelOnEntity(branch.country, ['code', 'name']),
			},
			label: HelperService.prefixWithLabelOnEntity(branch, ['code', 'name']),
		};
	}
}
