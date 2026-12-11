import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { IDropdownOption } from '@avolta-ag/ng-library/types';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';
import { LocationManagementFieldsOptionsService } from 'app/core/features/location-management/services/location-management-fields-options.service';
import { SC_API_URL } from 'app/core/features/site-creation/services';
import { IAirport } from 'app/shared/models/airport.model';
import { ICity } from 'app/shared/models/city.model';
import { ITransitLocationParams } from 'app/shared/models/location-management-response-models';
import { createRequestOption } from 'app/shared/utils/request-util';
import { map, Observable } from 'rxjs';
import { sortByCode, sortByText, toLookupOptions } from '../..';
import { IdCodeNameDto, IdCodeDto, IdNameDto, TransitLocationDTO } from '../../models';

export const SC_API_AIRPORT_TERMINAL_URL = `${SC_API_URL}airport-terminal`;
export const SC_API_SCHENGEN_OPTIONS_URL = `${SC_API_URL}schengen-options`;

@Injectable({ providedIn: 'root' })
export class PhysicalLocationService {
	private readonly locationManagementAddEditService = inject(LocationManagementAddEditService);
	private readonly fieldsOptionsService = inject(LocationManagementFieldsOptionsService);
	private readonly http = inject(HttpClient);

	getCitiesByCountry(countryId: number): Observable<IdNameDto[]> {
		return this.locationManagementAddEditService
			.getCities({ countryId })
			.pipe(
				map(cities =>
					sortByText(
						cities
							.filter((city): city is ICity & { id: number } => typeof city.id === 'number')
							.map(city => ({ id: city.id, name: city.label || city.name || String(city.id) })),
						city => city.name,
					),
				),
			);
	}

	getTransitLocations(countryId: number, operationId: number): Observable<TransitLocationDTO[]> {
		const params: ITransitLocationParams = { countryId, operationId, query: '' };
		return this.locationManagementAddEditService.getAirports(params).pipe(
			map(({ body }) => {
				const airports = (body ?? []).filter(
					(airport): airport is IAirport & { id: number } => typeof airport.id === 'number',
				);
				return sortByText(airports, airport => airport.iata || airport.label || airport.name || '')
					.map((airport): TransitLocationDTO => {
						const city = airport.cities?.[0];
						return {
							id: airport.id,
							name:
								airport.label ||
								[airport.iata, airport.name].filter(Boolean).join(' - ') ||
								String(airport.id),
							type:
								typeof airport.type?.id === 'number' && typeof airport.type.name === 'string'
									? { id: airport.type.id, name: airport.type.name }
									: null,
							city:
								city && typeof city.id === 'number'
									? { id: city.id, name: city.label || city.name || String(city.id) }
									: null,
						};
					});
			}),
		);
	}

	getTerminalsByTransitLocation(airportId: number): Observable<IdNameDto[]> {
		return this.http.get<IdCodeNameDto[]>(`${SC_API_AIRPORT_TERMINAL_URL}/${airportId}`).pipe(
			map(terminals =>
				sortByCode(terminals).map(terminal => ({
					id: terminal.id,
					name: [terminal.code, terminal.name].filter(Boolean).join(' - ') || String(terminal.id),
				})),
			),
		);
	}

	/** Loads passenger types filtered by the Location Type selected in Step 2. */
	getTerminalPassengerTypes(locationType: string): Observable<IDropdownOption[]> {
		return this.fieldsOptionsService
			.getTerminalPassengerTypes({ locationType, query: '' })
			.pipe(
				map(({ body }) =>
					toLookupOptions(
						(body ?? []).map(value =>
							value.code && value.description
								? { ...value, label: `${value.code} - ${value.description}` }
								: value,
						),
					),
				),
			);
	}

	/** Loads Security Zones filtered by the selected Terminal Passenger Type. */
	getSecurityZones(passengerType: string): Observable<IDropdownOption[]> {
		return this.fieldsOptionsService
			.getSecurityZones({ passengerType, query: '' })
			.pipe(map(({ body }) => toLookupOptions(body ?? [])));
	}

	/** Loads Schengen DTOs, retaining their IDs for draft and completed submissions. */
	getSchengenStatuses(regionCode: string, transitLocationType: number): Observable<IdCodeDto[]> {
		const options = createRequestOption({ regionCode, transitLocationType });
		return this.http
			.get<IdCodeDto[]>(SC_API_SCHENGEN_OPTIONS_URL, { params: options })
			.pipe(map(statuses => sortByCode(statuses)));
	}
}
