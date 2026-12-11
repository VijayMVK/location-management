import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { HelperService } from 'app/core/services/helper.service';
import { FEATURE_FLAG_SITE_CREATION_FEATURE } from 'app/shared/constants/feature-flags/feature-flags.constants';
import { FeatureFlagsService } from 'app/shared/services/feature-flags.service';
import { catchError, map, of } from 'rxjs';

/** Blocks Site Creation and its child routes when the feature is unavailable. */
export const siteCreationFeatureGuard: CanActivateFn = () => {
	const featureFlags = inject(FeatureFlagsService);
	const router = inject(Router);
	const helper = inject(HelperService);
	const overview = router.createUrlTree(['/locations/overview']);

	return featureFlags.fetchFeatureFlags().pipe(
		map(() => featureFlags.hasActiveFeatures([FEATURE_FLAG_SITE_CREATION_FEATURE]) || overview),
		catchError(() => {
			helper.triggerSnackBar('Feature flags could not be loaded.', 10, 'dismissable');
			return of(overview);
		}),
	);
};
