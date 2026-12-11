import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SC_API_URL } from 'app/core/features/site-creation/services/site-creation.service';
import { environment } from 'src/environments/environment';
import {
	API_COST_CENTER_CATEGORIES,
	API_PROFIT_CENTER_LAYERS,
} from './site-creation-wizard-location-classification-data.service';

/** Base URL of every lookup endpoint used by the Location Classification step. */
export const LOCATION_CLASSIFICATION_LOOKUPS_URL = `${environment.serverApiUrl}api/sm/enums/`;

const MAX_LOOKUP_ROUNDS = 10;

/** Response bodies keyed by enum path relative to `api/sm/enums/`, e.g. `channels` or `business-types/level2`. */
export type LocationClassificationLookupResponses = Partial<Record<string, unknown[]>>;

/**
 * Answers every pending Location Classification lookup request, including the ones triggered by
 * effects reacting to earlier responses. Paths not listed in `responses` are answered with an empty list.
 */
export function flushLocationClassificationLookups(
	httpTesting: HttpTestingController,
	responses: LocationClassificationLookupResponses = {},
): void {
	for (let round = 0; round < MAX_LOOKUP_ROUNDS; round++) {
		TestBed.flushEffects();
		const pending = httpTesting.match(
			request =>
				request.url.startsWith(LOCATION_CLASSIFICATION_LOOKUPS_URL) ||
				[API_PROFIT_CENTER_LAYERS, API_COST_CENTER_CATEGORIES].includes(request.url),
		);
		if (pending.length === 0) {
			return;
		}
		// Flushing one response can make a `switchMap` cancel another request from the same batch.
		pending
			.filter(request => !request.cancelled)
			.forEach(request => {
				const isEnumLookup = request.request.url.startsWith(LOCATION_CLASSIFICATION_LOOKUPS_URL);
				const lookupKey = request.request.url.slice(
					isEnumLookup ? LOCATION_CLASSIFICATION_LOOKUPS_URL.length : SC_API_URL.length,
				);
				request.flush(responses[lookupKey] ?? []);
			});
	}
	throw new Error(`Lookup requests did not settle after ${MAX_LOOKUP_ROUNDS} rounds`);
}
