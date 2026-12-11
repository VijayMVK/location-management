import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { IDropdownOption } from '@avolta-ag/ng-library/types';
import { map, Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { toStringOptions } from '../..';

const SC_ERPS_DESTINATION_URL = `${environment.serverApiUrl}api/sm/enums/erps-destinations`;

/** Supplies Step 3 - Location Identity reference data. Stubbed until its API is available. */
@Injectable({ providedIn: 'root' })
export class SiteCreationWizardLocationIdentityDataService {
	private readonly http = inject(HttpClient);

	getErpTypes(): Observable<IDropdownOption[]> {
		return this.http
			.get<string[]>(SC_ERPS_DESTINATION_URL)
			.pipe(map(response => toStringOptions(response ?? [])));
	}
}
