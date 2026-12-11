import { formatDate } from '@angular/common';
import {
	IGridFilterCondition,
	IGridFilterOption,
	IGridFilterOptionsMap,
	IGridLazyLoadEvent,
} from '@avolta-ag/ng-library/components/grid';
import { selectedFilterValues, toSortParams } from '../../../utils/grid-query.utils';
import {
	SiteCreationRequest,
	SiteCreationRequestDTO,
} from '../../site-creation-edit/models';
import {
	PROCESS_STAGE_ORDER,
	ProcessStageDTO,
	ProcessStageKey,
	SiteCreationOverviewDTO,
	SiteCreationRowDTO,
	StageDetailDTO,
	stageDisplayLabel,
} from '../models';
import { IProgressStep } from '../progress-cell';
import {
	OverallStatus,
	OVERALL_STATUS_LABEL,
	PROGRESS_STEP_WIDTH,
	RequestAction,
	STAGE_PROGRESS_LABEL,
	STAGE_PROGRESS_SEVERITY,
	StageProgressStatus,
} from './constants';
import {
	SiteCreationRow,
	SiteCreationRowsFilterCondition,
	SiteCreationRowsFilterOptionsDTO,
	SiteCreationRowsFilters,
	SiteCreationRowsGridQuery,
	SiteCreationRowsQuery,
	SiteCreationRowsResponseDTO,
	SiteCreationRowWireDTO,
	SiteCreationTableResponseDTO,
} from './models';

const ISO_DATE_FORMAT = 'yyyy-MM-dd';

type MultiSelectField = 'locationType' | 'companyName' | 'region' | 'overallStatus';

const MULTI_SELECT_FILTER_KEY: Record<MultiSelectField, keyof SiteCreationRowsFilterOptionsDTO> = {
	locationType: 'locationTypes',
	companyName: 'companies',
	region: 'regions',
	overallStatus: 'overallStatuses',
};

/** Grid column field → BE sort property. */
const SORT_FIELD: Partial<Record<keyof SiteCreationRow, string>> = {
	requestCode: 'requestCode',
	globalName: 'globalName',
	locationType: 'locationType',
	companyName: 'companyName',
	region: 'region',
	overallStatus: 'overallStatus',
	requesterName: 'requesterEmail',
	createdAt: 'createdAt',
	lastUpdatedAt: 'updatedAt',
	daysOpen: 'daysOpen',
};

/** Converts the grid's lazy-load event into the query sent to the overview shell. */
export function toSiteCreationRowsGridQuery(
	event: IGridLazyLoadEvent<SiteCreationRow>,
): SiteCreationRowsGridQuery {
	return {
		page: event.pageIndex,
		size: event.pageSize,
		sort: toSortParams(event.sorting, field => SORT_FIELD[field as keyof SiteCreationRow] ?? field),
		...toSiteCreationRowsFilters(event.filters),
	};
}

/**
 * Flat HTTP params for `GET /requests-dashboard` (companies-style: page/size/sort + filter keys).
 * The selected tab is sent as `view`; the backend owns that view's status set.
 * Multi-selects are comma-joined; `filterConditions` carries equals / not_equals metadata.
 */
export function toSiteCreationRequestsHttpParams(query: SiteCreationRowsQuery): Record<string, unknown> {
	const { filters, filterConditions, view, page, size, sort } = query;
	const requestCode = filters.requestCode?.trim();
	const globalName = filters.globalName?.trim();

	const params: Record<string, unknown> = {
		page,
		size,
		sort,
		view,
	};

	if (requestCode) {
		params['requestCode'] = requestCode;
	}
	if (globalName) {
		params['globalName'] = globalName;
	}
	// Tile views (active, blocked, …) must not send statuses — `view` is the filter.
	// The status column still applies on All, where the backend has no status set.
	if (view === 'all' && filters.overallStatuses?.length) {
		params['overallStatuses'] = filters.overallStatuses.join(',');
	}
	if (query.tileFilter?.completedFrom) {
		params['completedFrom'] = query.tileFilter.completedFrom;
	}
	if (query.tileFilter?.completedTo) {
		params['completedTo'] = query.tileFilter.completedTo;
	}
	if (filters.regions?.length) {
		params['regions'] = filters.regions.join(',');
	}
	if (filters.locationTypes?.length) {
		params['locationTypes'] = filters.locationTypes.join(',');
	}
	if (filters.companies?.length) {
		params['companies'] = filters.companies.join(',');
	}
	if (filters.requester) {
		params['requester'] = filters.requester;
	}
	if (filters.createdAt) {
		params['createdAt'] = filters.createdAt;
	}
	if (filters.lastUpdatedAt) {
		params['lastUpdatedAt'] = filters.lastUpdatedAt;
	}

	// Same as companies: only send metadata for fields that are present on the request.
	const activeConditions = filterConditions?.filter(metadata => metadata.field in params);
	if (activeConditions?.length) {
		params['filterConditions'] = JSON.stringify(activeConditions);
	}

	return params;
}

/** Maps the live BE page response → hydrated grid page. */
export function toSiteCreationRowsResponse(
	response: SiteCreationTableResponseDTO,
): SiteCreationRowsResponseDTO {
	return {
		...response,
		content: (response.content ?? []).map(toSiteCreationRowDto),
		filters: {
			locationTypes: response.filters?.locationTypes ?? [],
			companies: response.filters?.companies ?? [],
			regions: response.filters?.regions ?? [],
			overallStatuses: response.filters?.overallStatuses ?? [],
		},
	};
}

export function toSiteCreationRowDto(wire: SiteCreationRowWireDTO): SiteCreationRowDTO {
	const requestDto: SiteCreationRequestDTO = {
		requestId: wire.requestId,
		requestCode: wire.requestCode,
		globalShopCode: wire.globalShopCode ?? '',
		wizardSteps: wire.wizardSteps ?? [],
		companySelection: withOverviewCompanyRegion(wire.companySelection, wire.region),
		locationClassification: normalizeLocationClassification(wire.locationClassification),
		locationIdentity: wire.locationIdentity,
		physicalLocation: normalizePhysicalLocation(wire.physicalLocation),
		operationalScheduleDetails: wire.operationalScheduleDetails,
		summarySubmitApproval: wire.summarySubmitApproval,
		enrichment: wire.enrichment,
	};

	const processStages = (wire.processStages ?? []).map(
		(stage): ProcessStageDTO => ({
			stageKey: stage.stageKey as ProcessStageKey,
			label: stage.label,
			status: stage.status as StageProgressStatus,
			startedAt: stage.startedAt,
			completedAt: stage.completedAt,
		}),
	);

	return {
		requestId: wire.requestId,
		requestCode: wire.requestCode,
		lmProcess: SiteCreationRequest.fromDto(requestDto),
		globalName: wire.globalName ?? wire.locationName ?? wire.locationClassification?.globalName ?? null,
		locationType: wire.locationType ?? wire.locationClassification?.siteType2 ?? null,
		companyName: wire.companyName ?? wire.companySelection?.company?.name ?? null,
		region: wire.region ?? wire.companySelection?.company?.region?.code ?? null,
		requesterName: wire.requesterName ?? wire.requesterEmail ?? null,
		requesterEmail: wire.requesterEmail ?? null,
		overallStatus: wire.overallStatus as OverallStatus,
		returnReason: wire.returnReason?.trim() || null,
		rejectionReason: wire.rejectionReason?.trim() || null,
		processStages,
		actionRequired: !!wire.actionRequired,
		availableActions: (wire.availableActions ?? []) as RequestAction[],
		daysOpen: wire.daysOpen ?? null,
		daysWaiting: wire.daysWaiting ?? null,
		submittedAt: wire.submittedAt ? new Date(wire.submittedAt) : null,
		createdAt: new Date(wire.createdAt),
		lastUpdatedAt: toLastUpdatedAt(wire),
	};
}

function toLastUpdatedAt(wire: SiteCreationRowWireDTO): Date | null {
	const iso = wire.updatedAt ?? wire.lastUpdatedAt;
	return iso ? new Date(iso) : null;
}

/**
 * Overview company payloads may omit nested `region` and send a numeric `id`.
 * Normalize so the shared summary can display the flat row region.
 */
function withOverviewCompanyRegion(
	companySelection: SiteCreationRequestDTO['companySelection'],
	region: string | null | undefined,
): SiteCreationRequestDTO['companySelection'] {
	if (!companySelection?.company) {
		return companySelection;
	}
	const company = {
		...companySelection.company,
		id: String(companySelection.company.id),
	};
	if (!company.region && region) {
		company.region = { id: 0, code: region, name: region };
	}
	return { ...companySelection, company };
}

/** Overview may send `shopType: { code }` without `id`. */
function normalizeLocationClassification(
	classification: SiteCreationRequestDTO['locationClassification'],
): SiteCreationRequestDTO['locationClassification'] {
	if (!classification?.shopType) {
		return classification;
	}
	const shopType = classification.shopType as { id?: number; code: string };
	return {
		...classification,
		shopType: { id: shopType.id ?? 0, code: shopType.code },
	};
}

/** Overview may send `transitLocation.type` as a string code instead of `{ id, name }`. */
function normalizePhysicalLocation(
	physical: SiteCreationRequestDTO['physicalLocation'],
): SiteCreationRequestDTO['physicalLocation'] {
	if (!physical?.transitLocation) {
		return physical;
	}
	const rawType = physical.transitLocation.type as unknown;
	if (typeof rawType !== 'string') {
		return physical;
	}
	return {
		...physical,
		transitLocation: {
			...physical.transitLocation,
			type: { id: 0, name: rawType },
		},
	};
}

/** Builds the five step-progress pills from `processStages` (ordered). */
export function toStepProgress(
	row: SiteCreationRowDTO,
	overview?: SiteCreationOverviewDTO | null,
): IProgressStep[] {
	const byKey = new Map(row.processStages.map(stage => [stage.stageKey, stage]));
	const detailsByKey = new Map((overview?.stages ?? []).map(stage => [stage.stageKey, stage]));
	return PROCESS_STAGE_ORDER.map(stageKey => {
		const stage = byKey.get(stageKey);
		const detail = detailsByKey.get(stageKey);
		const status = detail?.status ?? stage?.status ?? StageProgressStatus.NOT_STARTED;
		const known = status in STAGE_PROGRESS_LABEL;
		return {
			label: known ? STAGE_PROGRESS_LABEL[status] : String(status),
			severity: known
				? STAGE_PROGRESS_SEVERITY[status]
				: STAGE_PROGRESS_SEVERITY[StageProgressStatus.NOT_STARTED],
			width: PROGRESS_STEP_WIDTH,
			tooltip: buildProgressTooltip(stageKey, status, detail, stage?.label),
		};
	});
}

function buildProgressTooltip(
	stageKey: ProcessStageKey,
	status: StageProgressStatus,
	detail: StageDetailDTO | undefined,
	processLabel?: string | null,
): string {
	const stageLabel = stageDisplayLabel(stageKey, detail?.label ?? processLabel);
	const statusLabel = STAGE_PROGRESS_LABEL[status] ?? String(status);
	const lines = [`${stageLabel}`, `Status: ${statusLabel}`];
	if (detail?.lastActionBy || detail?.lastActionAt) {
		lines.push(
			`Last action: ${[detail.lastActionBy, detail.lastActionAt].filter(Boolean).join(' — ')}`,
		);
	}
	if (detail?.whoNeedsToAct) {
		lines.push(`Needs action: ${detail.whoNeedsToAct}`);
	}
	if (detail?.codeOrReference) {
		lines.push(`Code / ref: ${detail.codeOrReference}`);
	}
	return lines.join('\n');
}

/** Maps BE filter options to the grid's multi-select options, keyed by column field. */
export function toGridFilterOptions(filters: SiteCreationRowsFilterOptionsDTO): IGridFilterOptionsMap {
	return {
		locationType: toFilterOptions(filters.locationTypes),
		companyName: toFilterOptions(filters.companies),
		region: toFilterOptions(filters.regions),
		overallStatus: (filters.overallStatuses ?? []).map(value => ({
			key: value,
			label: OVERALL_STATUS_LABEL[value as OverallStatus] ?? value,
		})),
	};
}

function toSiteCreationRowsFilters(
	conditions: readonly IGridFilterCondition<SiteCreationRow>[],
): Pick<SiteCreationRowsGridQuery, 'filters' | 'filterConditions'> {
	const filters: SiteCreationRowsFilters = {};
	const filterConditions: SiteCreationRowsFilterCondition[] = [];
	for (const condition of conditions) {
		applyFilterCondition(filters, filterConditions, condition);
	}
	return { filters, filterConditions };
}

function applyFilterCondition(
	filters: SiteCreationRowsFilters,
	filterConditions: SiteCreationRowsFilterCondition[],
	condition: IGridFilterCondition<SiteCreationRow>,
): void {
	switch (condition.field) {
		case 'requestCode':
		case 'globalName':
		case 'requesterName':
			applyTextFilter(filters, filterConditions, condition);
			return;
		case 'locationType':
		case 'companyName':
		case 'region':
		case 'overallStatus':
			applyMultiSelectFilter(filters, filterConditions, condition);
			return;
		case 'createdAt':
		case 'lastUpdatedAt':
			applyDateFilter(filters, filterConditions, condition);
			return;
	}
}

function applyTextFilter(
	filters: SiteCreationRowsFilters,
	filterConditions: SiteCreationRowsFilterCondition[],
	condition: IGridFilterCondition<SiteCreationRow>,
): void {
	if (typeof condition.value !== 'string' || !condition.value) {
		return;
	}
	if (condition.field === 'requesterName') {
		setFilterMetadata(filterConditions, 'requester', condition);
		filters.requester = condition.value;
		return;
	}
	if (condition.field === 'requestCode' || condition.field === 'globalName') {
		setFilterMetadata(filterConditions, condition.field, condition);
		filters[condition.field] = condition.value;
	}
}

function applyMultiSelectFilter(
	filters: SiteCreationRowsFilters,
	filterConditions: SiteCreationRowsFilterCondition[],
	condition: IGridFilterCondition<SiteCreationRow>,
): void {
	const field = condition.field as MultiSelectField;
	const key = MULTI_SELECT_FILTER_KEY[field];
	if (!key) {
		return;
	}
	const values = selectedFilterValues(condition).map(String);
	if (!values.length) {
		return;
	}
	setFilterMetadata(filterConditions, key, condition);
	filters[key] = [...(filters[key] ?? []), ...values];
}

function applyDateFilter(
	filters: SiteCreationRowsFilters,
	filterConditions: SiteCreationRowsFilterCondition[],
	condition: IGridFilterCondition<SiteCreationRow>,
): void {
	if (condition.field !== 'createdAt' && condition.field !== 'lastUpdatedAt') {
		return;
	}
	const isoDate = toFilterDateParam(condition.value);
	if (isoDate) {
		setFilterMetadata(filterConditions, condition.field, condition);
		filters[condition.field] = isoDate;
	}
}

function setFilterMetadata(
	filterConditions: SiteCreationRowsFilterCondition[],
	key: keyof SiteCreationRowsFilters,
	condition: IGridFilterCondition<SiteCreationRow>,
): void {
	const existing = filterConditions.find(metadata => metadata.field === key);
	const operator = condition.operator ?? 'or';
	if (existing && (existing.condition !== condition.condition || existing.operator !== operator)) {
		throw new Error(`Site creation filter ${key} cannot combine different conditions or operators.`);
	}
	if (!existing) {
		filterConditions.push({ field: key, condition: condition.condition, operator });
	}
}

/**
 * av-grid date filters are stored as UTC ISO strings (dayjs.utc).
 * Prefer the leading `yyyy-MM-dd` so the selected calendar day is not shifted by local TZ.
 */
function toFilterDateParam(value: unknown): string | null {
	if (value instanceof Date && !Number.isNaN(value.getTime())) {
		const y = value.getUTCFullYear();
		const m = String(value.getUTCMonth() + 1).padStart(2, '0');
		const d = String(value.getUTCDate()).padStart(2, '0');
		return `${y}-${m}-${d}`;
	}
	if (typeof value === 'string' && value) {
		const match = /^(\d{4}-\d{2}-\d{2})/.exec(value);
		if (match) {
			return match[1];
		}
		return formatDate(value, ISO_DATE_FORMAT, 'en-US');
	}
	return null;
}

function toFilterOptions(values: string[]): IGridFilterOption[] {
	return (values ?? []).map(value => ({ key: value, label: value }));
}
