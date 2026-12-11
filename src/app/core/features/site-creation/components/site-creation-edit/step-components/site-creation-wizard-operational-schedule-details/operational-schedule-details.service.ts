import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { IDropdownOption } from '@avolta-ag/ng-library/types';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';
import { ILookup } from 'app/shared/models/lookup.model';
import { delay, map, Observable, of } from 'rxjs';
import { environment } from 'src/environments/environment';
import { sortByText, toCodedDTOs, toLookupOptions } from '../..';
import { SC_API_URL } from '../../../../services';
import { IdCodeDescriptionDto, IdNameDto } from '../../models';
import { PEX_OPTIONS } from './operational-schedule.constants';

export const SC_API_LOCATION_STATUS_OPTIONS_URL = `${SC_API_URL}location-statuses`;
export const LM_API_REPORTING_ACTIVE_STATUS_OPTIONS_URL = `${environment.serverApiUrl}api/sm/enums/reporting-active-statuses`;

@Injectable({ providedIn: 'root' })
export class OperationalScheduleDetailsService {
	private readonly http = inject(HttpClient);
	private readonly locationManagementAddEditService = inject(LocationManagementAddEditService);

	getLocalSellingCurrencies(): Observable<IdCodeDescriptionDto[]> {
		return this.locationManagementAddEditService
			.getCurrencies()
			.pipe(map(currencies => toCodedDTOs<IdCodeDescriptionDto>(currencies ?? [])));
	}

	getPexOptions(): Observable<IDropdownOption[]> {
		return of(sortByText(PEX_OPTIONS, option => option.label)).pipe(delay(250));
	}

	getLocationStatuses(): Observable<IdCodeDescriptionDto[]> {
		return this.http
			.get<ILookup[]>(SC_API_LOCATION_STATUS_OPTIONS_URL)
			.pipe(map(result => toCodedDTOs<IdCodeDescriptionDto>(result ?? [])));
	}

	getReportingActiveStatuses(): Observable<IDropdownOption[]> {
		return this.http
			.get<IdNameDto[]>(LM_API_REPORTING_ACTIVE_STATUS_OPTIONS_URL)
			.pipe(map(result => toLookupOptions(result ?? [])));
	}
}
