import { Page } from 'app/shared/models/page.model';
import { SiteCreationRequestDTO } from '../../../site-creation-edit/models';
import { SiteCreationRowDTO } from '../../models';

/** Multi-select filter options from BE (`filters` on the page response). */
export interface SiteCreationRowsFilterOptionsDTO {
	locationTypes: string[];
	companies: string[];
	regions: string[];
	overallStatuses: string[];
}

/**
 * Live `GET /requests-dashboard` body: Spring `Page` of flat request rows + `filters`
 * (same envelope style as `GET …/companies`).
 */
export interface SiteCreationRowsResponseDTO extends Page<SiteCreationRowDTO> {
	filters: SiteCreationRowsFilterOptionsDTO;
	content: SiteCreationRowDTO[];
	totalElements: number;
	number: number;
}

/** Wire row before date / lmProcess hydration. */
export interface SiteCreationRowWireDTO
	extends Omit<
		Partial<SiteCreationRequestDTO>,
		'requestId' | 'requestCode' | 'wizardSteps' | 'companySelection'
	> {
	requestId: number;
	requestCode: string;
	globalShopCode?: string;
	overallStatus: string;
	approvalStatus?: string;
	returnReason?: string | null;
	rejectionReason?: string | null;
	currentWizardStep?: number;
	wizardSteps?: SiteCreationRequestDTO['wizardSteps'];
	readOnlyFields?: string[];
	companySelection?: SiteCreationRequestDTO['companySelection'];
	locationClassification?: SiteCreationRequestDTO['locationClassification'];
	/** Flattened scalars used by the grid. */
	companyName?: string | null;
	region?: string | null;
	locationName?: string | null;	
	globalName?: string | null;
	locationType?: string | null;
	requesterName?: string | null;
	requesterEmail?: string | null;
	actionRequired?: boolean;
	availableActions?: string[];
	daysOpen?: number | null;
	daysWaiting?: number | null;
	submittedAt?: string | null;
	createdAt: string;
	updatedAt?: string | null;
	lastUpdatedAt?: string | null;
	processStages?: ProcessStageWireDTO[];
}

export interface ProcessStageWireDTO {
	stageKey: string;
	label: string;
	status: string;
	startedAt?: string | null;
	completedAt?: string | null;
}

/** Raw HTTP body for `GET /requests-dashboard`. */
export type SiteCreationTableResponseDTO = Page<SiteCreationRowWireDTO> & {
	filters: SiteCreationRowsFilterOptionsDTO;
};
