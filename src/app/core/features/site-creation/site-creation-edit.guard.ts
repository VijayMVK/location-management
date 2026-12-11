import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { HelperService } from 'app/core/services/helper.service';
import { catchError, map, of } from 'rxjs';
import { OverallStatus } from './components/site-creation-overview/site-creation-grid/constants';
import { SiteCreationService } from './services';
import { canEditSiteCreationRequest } from './site-creation-edit-access';

/** Applies the existing request-status check to direct modal links as well as grid actions. */
export const siteCreationEditGuard: CanActivateFn = route => {
	const service = inject(SiteCreationService);
	const helper = inject(HelperService);
	const router = inject(Router);
	const requestCode = route.paramMap.get('id');
	const overview = router.createUrlTree(['/locations/site-creation/overview']);
	if (!requestCode) {
		helper.triggerSnackBar('Unable to verify the site creation request status.', 10, 'dismissable');
		return overview;
	}

	return service
		.getSiteCreationRows({
			view: 'all',
			page: 0,
			size: 1,
			sort: ['requestCode,asc'],
			filters: { requestCode },
			filterConditions: [{ field: 'requestCode', condition: 'equals', operator: 'and' }],
		})
		.pipe(
			map(page => {
				const row = page.content.find(item => item.requestCode === requestCode);
				if (!row || !Object.values(OverallStatus).includes(row.overallStatus)) {
					throw new Error('Unable to verify the site creation request status.');
				}
				if (row.overallStatus === OverallStatus.PENDING_APPROVAL) {
					helper.triggerSnackBar(
						'This request cannot be edited while pending approval.',
						10,
						'dismissable',
					);
					return overview;
				}
				if (!canEditSiteCreationRequest(row)) {
					helper.triggerSnackBar(
						'This request can only be edited by the requester.',
						10,
						'dismissable',
					);
					return overview;
				}
				return true;
			}),
			catchError(() => {
				helper.triggerSnackBar(
					'Unable to verify the site creation request status.',
					10,
					'dismissable',
				);
				return of(overview);
			}),
		);
};
