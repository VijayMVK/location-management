import { SiteCreationRequest } from '../../../site-creation-edit/models';
import { OverallStatusSeverity } from '../../dashboard-progress-tag';
import { OverallStatus, OVERALL_STATUS_LABEL } from '../constants';
import { SiteCreationRow } from './site-creation-row.model';

describe('SiteCreationRow', () => {
	it('builds the overall-status tag from known statuses', () => {
		const row = new SiteCreationRow({
			requestId: 1,
			requestCode: 'REQ-1',
			lmProcess: new SiteCreationRequest(),
			globalName: 'Shop',
			locationType: 'Airport',
			companyName: 'ACME',
			region: 'EMEA',
			requesterName: 'Ada',
			requesterEmail: 'ada@example.com',
			overallStatus: OverallStatus.PENDING_APPROVAL,
			returnReason: null,
			rejectionReason: null,
			processStages: [],
			actionRequired: true,
			availableActions: [],
			daysOpen: 2,
			daysWaiting: null,
			submittedAt: null,
			createdAt: new Date('2026-01-01T00:00:00.000Z'),
			lastUpdatedAt: null,
		});

		expect(row.overallStatusSeverity).toBe(OverallStatusSeverity.LIME);
		expect(row.overallStatusTag).toEqual({
			label: OVERALL_STATUS_LABEL[OverallStatus.PENDING_APPROVAL],
			severity: OverallStatusSeverity.LIME,
		});
	});

	it('falls back for unknown overall statuses', () => {
		const row = new SiteCreationRow({
			requestId: 2,
			requestCode: 'REQ-2',
			lmProcess: new SiteCreationRequest(),
			globalName: null,
			locationType: null,
			companyName: null,
			region: null,
			requesterName: null,
			requesterEmail: null,
			overallStatus: 'MYSTERY' as OverallStatus,
			returnReason: null,
			rejectionReason: null,
			processStages: [],
			actionRequired: false,
			availableActions: [],
			daysOpen: null,
			daysWaiting: null,
			submittedAt: null,
			createdAt: new Date('2026-01-01T00:00:00.000Z'),
			lastUpdatedAt: null,
		});

		expect(row.overallStatusSeverity).toBe(OverallStatusSeverity.GREY);
		expect(row.overallStatusTag.label).toBe('MYSTERY');
	});
});
