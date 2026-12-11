import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
	BehaviorSubject,
	catchError,
	finalize,
	map,
	Observable,
	of,
	ReplaySubject,
	share,
	switchMap,
	tap,
	throwError,
} from 'rxjs';
import { environment } from 'src/environments/environment';
import { FEATURE_FLAG_MASTER_SWITCH } from '../constants/feature-flags/feature-flags.constants';
import { FeatureFlag, FeatureToggleDTO } from '../models/feature-flags';

const API_URL = `${environment.serverApiUrl}api/sm`;
export const API_FEATURE_FLAGS = `${API_URL}/feature-flags`;
export const API_FEATURE_FLAGS_PUBLIC = `${API_URL}/feature-flags/public`;

@Injectable({ providedIn: 'root' })
export class FeatureFlagsService {
	protected http = inject(HttpClient);
	private readonly featureFlags$ = new BehaviorSubject<Map<string, FeatureFlag>>(new Map());
	private featureFlagsLoaded = false;
	private inFlightFetch$?: Observable<FeatureFlag[]>;
	private latestFetch$?: Observable<FeatureFlag[]>;
	private fetchVersion = 0;

	/** Loads public flag states as FeatureFlag instances without administration metadata. */
	fetchFeatureFlags(): Observable<FeatureFlag[]> {
		if (!this.inFlightFetch$) {
			const version = ++this.fetchVersion;
			this.inFlightFetch$ = this.http.get<Record<string, boolean>>(API_FEATURE_FLAGS_PUBLIC).pipe(
				map(featureToggles =>
					Object.entries(featureToggles).map(
						([featureName, enabled]) => new FeatureFlag({ featureName, enabled }),
					),
				),
				tap(featureFlags => {
					if (version === this.fetchVersion) {
						this.featureFlagsLoaded = true;
						this.featureFlags$.next(
							new Map(featureFlags.map(featureFlag => [featureFlag.name, { ...featureFlag }])),
						);
					}
				}),
				switchMap(featureFlags =>
					version === this.fetchVersion ? of(featureFlags) : this.getLatestFetch(),
				),
				catchError(error =>
					version === this.fetchVersion ? throwError(() => error) : this.getLatestFetch(),
				),
				finalize(() => {
					if (version === this.fetchVersion) {
						this.inFlightFetch$ = undefined;
					}
				}),
				share({
					connector: () => new ReplaySubject<FeatureFlag[]>(1),
					// Superseded requests must observe a completed refresh's error, not retry it.
					resetOnError: false,
					resetOnComplete: false,
					resetOnRefCountZero: false,
				}),
			);
			this.latestFetch$ = this.inFlightFetch$;
		}

		return this.inFlightFetch$;
	}

	/** Fetches fresh public flags even if an earlier request is still in flight. */
	refreshFeatureFlags(): Observable<FeatureFlag[]> {
		this.inFlightFetch$ = undefined;
		return this.fetchFeatureFlags();
	}

	/** Loads the full feature flag list for the administration screen. */
	getFeatureFlagsList(): Observable<FeatureFlag[]> {
		return this.http
			.get<FeatureToggleDTO[]>(API_FEATURE_FLAGS)
			.pipe(map((featureToggles: FeatureToggleDTO[]) => featureToggles.map(ft => new FeatureFlag(ft))));
	}

	getFeatureFlag(name: string): FeatureFlag | undefined {
		const featureFlag = this.featureFlags$.value.get(name);
		return featureFlag ? { ...featureFlag } : undefined;
	}

	getIsFeatureFlagEnabled(name: string): Observable<boolean> {
		if (!this.featureFlagsLoaded) {
			this.fetchFeatureFlags().subscribe({ error: () => undefined });
		}

		return this.featureFlags$.pipe(map(() => this.hasActiveFeatures([name])));
	}

	hasActiveFeatures(featureFlags: string[]) {
		const isMasterSwitchEnabled = this.isFeatureFlagEnabled(FEATURE_FLAG_MASTER_SWITCH);
		if (!isMasterSwitchEnabled) {
			return false;
		}

		return featureFlags.some(flag => this.isFeatureFlagEnabled(flag));
	}

	updateFeatureFlag(featureFlag: FeatureToggleDTO): Observable<FeatureFlag> {
		return this.http
			.put<FeatureToggleDTO>(`${API_FEATURE_FLAGS}/${featureFlag.featureName}`, featureFlag)
			.pipe(map(featureToggle => new FeatureFlag(featureToggle)));
	}

	private isFeatureFlagEnabled(name: string): boolean {
		const featureFlag = this.featureFlags$.value.get(name);
		return featureFlag ? featureFlag.enabled : false;
	}

	private getLatestFetch(): Observable<FeatureFlag[]> {
		if (!this.latestFetch$) {
			throw new Error('No current feature flag fetch is available.');
		}
		return this.latestFetch$;
	}
}
