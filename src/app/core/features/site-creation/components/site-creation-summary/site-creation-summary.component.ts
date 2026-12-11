import {
	ChangeDetectionStrategy,
	Component,
	computed,
	HostBinding,
	input,
	output,
	ViewEncapsulation,
} from '@angular/core';
import { Button } from '@avolta-ag/ng-library/components/button';
import { Fieldset } from '@avolta-ag/ng-library/components/fieldset';
import { Icon } from '@avolta-ag/ng-library/components/icon';
import { PROGRESS_STATUS_ICON, ProgressStatus, ProgressTagModel } from '../progress-tag';
import { ProgressTagComponent } from '../progress-tag/progress-tag.component';
import { SiteCreationWizardStepIndex, WIZARD_STEP_ICON, WIZARD_STEP_LIST } from '../site-creation-edit';
import { SiteCreationRequest } from '../site-creation-edit/models';
import { formatSummaryValue } from './constants';
import { SummaryRow, SummarySection } from './models';
import { toSiteCreationSummaryRows } from './site-creation-summary.mapper';

/** Fallback icon for non-wizard summary sections. */
const FALLBACK_SECTION_ICON = 'account_tree';

/**
 * Shared read-only summary of wizard step payloads.
 * Used by the dashboard drill-in (`allowActions=false`) and Step 7 (`allowActions=true`).
 *
 * Outer titled shell + `av-fieldset` sections (expand/collapse like wizard form steps).
 * Drill-in may prepend process-stage sections (Approval / Profit-CC / SAP / Gamma)
 * above Company Selection via {@link leadingSections}.
 */
@Component({
	selector: 'app-site-creation-summary',
	standalone: true,
	imports: [Button, Fieldset, Icon, ProgressTagComponent],
	templateUrl: './site-creation-summary.component.html',
	styleUrl: './site-creation-summary.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationSummaryComponent {
	@HostBinding('class') readonly hostClass = 'site-creation-summary';

	/** When false (drill-in), Edit actions are hidden. */
	readonly allowActions = input(true);

	readonly siteCreationRequest = input.required<SiteCreationRequest>();
	/** Outer container title. */
	readonly title = input('Request Overview Summary');
	/**
	 * Process-stage sections rendered above Company Selection (drill-in).
	 * Newest completed stage first (Gamma → SAP → Profit/CC → Approval details).
	 */
	readonly leadingSections = input<readonly SummarySection[]>([]);
	/** Enrichment labels to omit when moved into a leading Approval details section. */
	readonly omitEnrichmentFieldLabels = input<readonly string[]>([]);

	/** Requests editing a section within the enclosing modal wizard. */
	readonly editStep = output<SiteCreationWizardStepIndex>();

	readonly subtitle = computed(() => {
		const request = this.siteCreationRequest();
		const code = request.requestCode?.trim();
		const name = request.locationClassification?.globalName?.trim();
		if (code && name) {
			return `${code} - ${name}`;
		}
		return code || name || null;
	});

	readonly metaFields = computed<SummaryRow[]>(() => {
		const request = this.siteCreationRequest();
		const company = request.companySelection?.company;
		return [
			{ label: 'Request ID', value: formatSummaryValue(request.requestCode) },
			{
				label: 'Location name',
				value: formatSummaryValue(request.locationClassification?.globalName),
			},
			{
				label: 'Location type',
				value: formatSummaryValue(request.locationClassification?.siteType2),
			},
			{ label: 'Company', value: formatSummaryValue(company?.name) },
			{
				label: 'Region',
				value: formatSummaryValue(company?.region?.name ?? company?.region?.code),
			},
			{
				label: 'Global shop code',
				value: formatSummaryValue(request.globalShopCode || null),
			},
		];
	});

	readonly editableSectionCount = computed(
		() =>
			this.columns()
				.flat()
				.filter(section => section.editStep !== undefined).length,
	);

	readonly completedSectionCount = computed(
		() =>
			this.columns()
				.flat()
				.filter(
					section =>
						section.editStep !== undefined &&
						section.statusTag?.severity === ProgressStatus.COMPLETED,
				).length,
	);

	/** Canonical step-field rows (wizard labels + formatting). Drill-in and Step 7 both use this. */
	private readonly summaryRows = computed(() => toSiteCreationSummaryRows(this.siteCreationRequest()));

	readonly companySelectionRows = computed(() => this.summaryRows().companySelection);
	readonly locationClassificationRows = computed(() => this.summaryRows().locationClassification);
	readonly locationIdentityRows = computed(() => this.summaryRows().locationIdentity);
	readonly physicalLocationRows = computed(() => this.summaryRows().physicalLocation);
	readonly operationalScheduleDetailsRows = computed(() => this.summaryRows().operationalScheduleDetails);
	readonly enrichmentRows = computed(() => {
		const omit = new Set(this.omitEnrichmentFieldLabels());
		if (!omit.size) {
			return this.summaryRows().enrichment;
		}
		return this.summaryRows().enrichment.filter(row => !omit.has(row.label));
	});

	/** Two-column composition matching the overview mockup. */
	readonly columns = computed<SummarySection[][]>(() => {
		const request = this.siteCreationRequest();
		return [
			[
				...this.leadingSections(),
				this.toSection(
					'company-selection',
					'Company Selection',
					this.companySelectionRows(),
					'Not completed yet.',
					SiteCreationWizardStepIndex.COMPANY_SELECTION,
					!!request.companySelection,
				),
				this.toSection(
					'location-identity',
					'Location Identity',
					this.locationIdentityRows(),
					'Not completed yet.',
					SiteCreationWizardStepIndex.LOCATION_IDENTITY,
					!!request.locationIdentity,
				),
				this.toSection(
					'operational-schedule',
					'Operational and Schedule Details',
					this.operationalScheduleDetailsRows(),
					'Not completed yet.',
					SiteCreationWizardStepIndex.OPERATIONAL_SCHEDULE_DETAILS,
					!!request.operationalScheduleDetails,
				),
			],
			[
				this.toSection(
					'location-classification',
					'Location Classification',
					this.locationClassificationRows(),
					'Not completed yet.',
					SiteCreationWizardStepIndex.LOCATION_CLASSIFICATION,
					!!request.locationClassification,
				),
				this.toSection(
					'physical-location',
					'Physical Location',
					this.physicalLocationRows(),
					'Not completed yet.',
					SiteCreationWizardStepIndex.PHYSICAL_LOCATION,
					!!request.physicalLocation,
				),
				this.toSection(
					'enrichment',
					'Additional LM Enrichment (optional)',
					this.enrichmentRows(),
					'Skipped. Enrichment does not block submission.',
					SiteCreationWizardStepIndex.ENRICHMENT,
					!!request.enrichment,
					true,
				),
			],
		];
	});

	onEditStep(stepIndex: SiteCreationWizardStepIndex): void {
		this.editStep.emit(stepIndex);
	}

	private toSection(
		id: string,
		title: string,
		rows: SummaryRow[],
		emptyMessage: string,
		editStep?: SiteCreationWizardStepIndex,
		complete = rows.length > 0,
		optional = false,
	): SummarySection {
		const showActions = this.allowActions() && editStep !== undefined;
		return {
			id,
			title,
			icon: this.iconForStep(editStep),
			rows,
			emptyMessage,
			editStep,
			showActions,
			statusTag: editStep !== undefined ? this.toStatusTag(complete, optional) : undefined,
		};
	}

	private iconForStep(editStep?: SiteCreationWizardStepIndex): string {
		if (editStep === undefined) {
			return FALLBACK_SECTION_ICON;
		}
		const stepLabel = WIZARD_STEP_LIST[editStep];
		return stepLabel ? WIZARD_STEP_ICON[stepLabel] : FALLBACK_SECTION_ICON;
	}

	private toStatusTag(complete: boolean, optional: boolean): ProgressTagModel {
		if (complete) {
			return {
				label: 'Completed',
				severity: ProgressStatus.COMPLETED,
				icon: PROGRESS_STATUS_ICON[ProgressStatus.COMPLETED],
			};
		}
		if (optional) {
			return {
				label: 'Skipped',
				severity: ProgressStatus.SKIPPED,
				icon: PROGRESS_STATUS_ICON[ProgressStatus.SKIPPED],
			};
		}
		return {
			label: 'Not Started',
			severity: ProgressStatus.NOT_STARTED,
			icon: PROGRESS_STATUS_ICON[ProgressStatus.NOT_STARTED],
		};
	}
}
