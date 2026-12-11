import { SiteCreationRequest } from '../../../site-creation-edit/models';
import { DashboardProgressTagModel, OverallStatusSeverity } from '../../dashboard-progress-tag';
import { ProcessStageDTO, SiteCreationRowDTO } from '../../models';
import { IProgressStep } from '../../progress-cell';
import {
	OverallStatus,
	OVERALL_STATUS_LABEL,
	OVERALL_STATUS_SEVERITY,
	RequestAction,
} from '../constants';
import { ISiteCreationRequestChild } from './site-creation-request-child.model';

export class SiteCreationRow implements SiteCreationRowDTO {
	requestId!: number;
	requestCode!: string;
	lmProcess!: SiteCreationRequest;
	globalName!: string | null;
	locationType!: string | null;
	companyName!: string | null;
	region!: string | null;
	requesterName!: string | null;
	requesterEmail!: string | null;
	overallStatus!: OverallStatus;
	returnReason!: string | null;
	rejectionReason!: string | null;
	processStages!: ProcessStageDTO[];
	actionRequired!: boolean;
	availableActions!: RequestAction[];
	daysOpen!: number | null;
	daysWaiting!: number | null;
	submittedAt!: Date | null;
	createdAt!: Date;
	lastUpdatedAt!: Date | null;

	stepProgress: IProgressStep[] = [];
	children: ISiteCreationRequestChild[] = [];
	readonly overallStatusSeverity: OverallStatusSeverity;
	readonly overallStatusTag: DashboardProgressTagModel;

	constructor(row: SiteCreationRowDTO) {
		Object.assign(this, row);
		this.overallStatusSeverity =
			OVERALL_STATUS_SEVERITY[row.overallStatus] ?? OverallStatusSeverity.GREY;
		this.overallStatusTag = {
			label: OVERALL_STATUS_LABEL[row.overallStatus] ?? String(row.overallStatus),
			severity: this.overallStatusSeverity,
		};
	}
}
