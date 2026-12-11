import { HttpClient, HttpResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { createRequestOption } from 'app/shared/utils/request-util';
import { delay, map, Observable, of, tap } from 'rxjs';
import { environment } from 'src/environments/environment';
import {
	SiteCreationRequest,
	SiteCreationRequestDTO,
	SummarySubmitApprovalStepResult,
} from '../components/site-creation-edit/models';
import { SiteCreationTimelineResponseDTO } from '../components/site-creation-details/site-creation-timeline/models';
import {
	ApprovalDecision,
	StageProgressStatus,
	toSiteCreationRequestsHttpParams,
	toSiteCreationRowDto,
	toSiteCreationRowsResponse,
} from '../components/site-creation-overview/site-creation-grid';
import {
	EnterStageCodeRequest,
	ExternalStageDTO,
	ProcessStageKey,
	SiteCreationOverviewDTO,
	SiteCreationOverviewWireDTO,
	SiteCreationRowDTO,
	StageDetailDTO,
	stageDisplayLabel,
} from '../components/site-creation-overview/models';
import { DashboardSummaryDto } from '../components/site-creation-overview/site-creation-dashboard-summary/site-creation-dashboard-summary.model';
import {
	DashboardSummaryWire,
	toDashboardSummaryDto,
} from '../components/site-creation-overview/site-creation-dashboard-summary/site-creation-dashboard-summary.mapper';
import {
	SiteCreationRow,
	SiteCreationRowWireDTO,
	SiteCreationRowsQuery,
	SiteCreationRowsResponseDTO,
	SiteCreationTableResponseDTO,
} from '../components/site-creation-overview/site-creation-grid/models';

const STUB_LATENCY_MS = 250;

export const SC_API_URL = `${environment.serverApiUrl}api/sm/site-creation/`;
const SC_API_REQUESTS_URL = `${SC_API_URL}requests`;
const SC_API_REQUESTS_DASHBOARD_URL = `${SC_API_URL}requests-dashboard`;

export interface SiteCreationApprovalRequest {
	decision: ApprovalDecision;
	reason?: string;
	/** Collected on Review and Approve (written by BE into Step 2 / Enrichment). */
	operationsGrouping?: string;
	wsrl1?: string;
	wsrl2?: string;
	wsrl3?: string;
}

export interface SiteCreationReturnRequest {
	reason: string;
	targetStep?: string;
}

/** Loads and saves site creation requests, and supplies reference data used by more than one wizard step. */
@Injectable({ providedIn: 'root' })
export class SiteCreationService {
	private readonly http = inject(HttpClient);

	private rows: readonly SiteCreationRow[] = [];
	/** Overview cache for grid step-progress tooltips after a drill-in load. */
	private readonly overviewByRequestCode = new Map<string, SiteCreationOverviewDTO>();

	setRows(rows: readonly SiteCreationRow[]): void {
		this.rows = rows;
	}

	getCachedOverview(requestCode: string): SiteCreationOverviewDTO | undefined {
		return this.overviewByRequestCode.get(requestCode);
	}

	getSiteCreationRequest(requestCode: string): Observable<SiteCreationRequest> {
		if (!requestCode) {
			return of(new SiteCreationRequest()).pipe(delay(STUB_LATENCY_MS));
		}

		return this.http
			.get<SiteCreationRequestDTO>(`${SC_API_REQUESTS_URL}/${encodeURIComponent(requestCode)}`)
			.pipe(map(dto => SiteCreationRequest.fromDto(dto)));
	}

	saveSiteCreationRequest(
		stepPath: string,
		requestCode: string,
		activeStepFormValue: unknown,
		isDraft: boolean = false,
	): Observable<string> {
		return this.http
			.post<SiteCreationRequestDTO>(
				`${SC_API_REQUESTS_URL}/${requestCode}/${stepPath}${isDraft ? '/draft' : ''}`,
				activeStepFormValue,
			)
			.pipe(map(dto => dto.requestCode));
	}

	submitForApproval(
		requestCode: string,
		result: SummarySubmitApprovalStepResult,
	): Observable<SiteCreationRequest> {
		return this.http
			.post<SiteCreationRequestDTO>(
				`${SC_API_REQUESTS_URL}/${encodeURIComponent(requestCode)}/submit`,
				result,
			)
			.pipe(map(dto => SiteCreationRequest.fromDto(dto)));
	}

	/**
	 * Operational tiles and duration KPIs for the overview strip.
	 * `GET /api/sm/site-creation/dashboard/summary`
	 */
	getDashboardSummary(): Observable<DashboardSummaryDto> {
		return this.http
			.get<DashboardSummaryWire>(`${SC_API_URL}dashboard/summary`)
			.pipe(map(wire => toDashboardSummaryDto(wire)));
	}

	/**
	 * Dashboard grid: server-side page / sort / filters (same envelope as `GET …/companies`).
	 * `GET /api/sm/site-creation/requests-dashboard`
	 */
	getSiteCreationRows(query: SiteCreationRowsQuery): Observable<SiteCreationRowsResponseDTO> {
		const params = createRequestOption(toSiteCreationRequestsHttpParams(query));
		return this.http
			.get<SiteCreationTableResponseDTO>(SC_API_REQUESTS_DASHBOARD_URL, { params })
			.pipe(map(body => toSiteCreationRowsResponse(body)));
	}

	/**
	 * Supervisor Approve / Reject (TSD E2).
	 * `POST /api/sm/site-creation/requests/{requestCode}/approval`
	 */
	submitApproval(requestCode: string, body: SiteCreationApprovalRequest): Observable<SiteCreationRowDTO> {
		return this.http
			.post<SiteCreationRowWireDTO>(
				`${SC_API_REQUESTS_URL}/${encodeURIComponent(requestCode)}/approval`,
				body,
			)
			.pipe(
				map(wire => toSiteCreationRowDto(wire)),
				tap(() => this.overviewByRequestCode.delete(requestCode)),
			);
	}

	/**
	 * Supervisor Return for Modification (TSD E3).
	 * `POST /api/sm/site-creation/requests/{requestCode}/return`
	 */
	returnForModification(
		requestCode: string,
		body: SiteCreationReturnRequest,
	): Observable<SiteCreationRowDTO> {
		return this.http
			.post<SiteCreationRowWireDTO>(
				`${SC_API_REQUESTS_URL}/${encodeURIComponent(requestCode)}/return`,
				body,
			)
			.pipe(
				map(wire => toSiteCreationRowDto(wire)),
				tap(() => this.overviewByRequestCode.delete(requestCode)),
			);
	}

	/**
	 * Drill-in header + stage tooltips (TSD E4).
	 * `GET /api/sm/site-creation/requests/{requestCode}/overview`
	 */
	getRequestOverview(requestCode: string): Observable<SiteCreationOverviewDTO> {
		return this.http
			.get<SiteCreationOverviewWireDTO>(
				`${SC_API_REQUESTS_URL}/${encodeURIComponent(requestCode)}/overview`,
			)
			.pipe(
				map(wire => this.toOverviewDto(wire)),
				tap(overview => this.overviewByRequestCode.set(requestCode, overview)),
			);
	}

	/**
	 * Action timeline for the drill-in (phase 1, read-only).
	 * `GET /api/sm/site-creation/requests/{requestCode}/timeline`
	 * Returns a bare array of timeline events.
	 */
	getRequestTimeline(requestCode: string): Observable<SiteCreationTimelineResponseDTO> {
		return this.http.get<SiteCreationTimelineResponseDTO>(
			`${SC_API_REQUESTS_URL}/${encodeURIComponent(requestCode)}/timeline`,
		);
	}

	/**
	 * External-code stage detail (guidance, package flag, entered code).
	 * `GET /api/sm/site-creation/requests/{requestCode}/stages/{stageKey}`
	 */
	getExternalStage(
		requestCode: string,
		stageKey: ProcessStageKey,
	): Observable<ExternalStageDTO> {
		return this.http.get<ExternalStageDTO>(externalStageUrl(requestCode, stageKey));
	}

	/**
	 * Enter the returned external code for a MANUAL_CODE_ENTRY stage
	 * (Profit / Cost Centre, SAP, Gamma).
	 * `POST /api/sm/site-creation/requests/{requestCode}/stages/{stageKey}/code`
	 */
	enterStageCode(
		requestCode: string,
		stageKey: ProcessStageKey,
		body: EnterStageCodeRequest,
	): Observable<ExternalStageDTO> {
		return this.http
			.post<ExternalStageDTO>(`${externalStageUrl(requestCode, stageKey)}/code`, body)
			.pipe(tap(() => this.overviewByRequestCode.delete(requestCode)));
	}

	/**
	 * Download the pre-filled stage package (.xlsx).
	 * `GET /api/sm/site-creation/requests/{requestCode}/stages/{stageKey}/package`
	 */
	downloadStagePackage(
		requestCode: string,
		stageKey: ProcessStageKey,
	): Observable<HttpResponse<Blob>> {
		return this.http.get(`${externalStageUrl(requestCode, stageKey)}/package`, {
			observe: 'response',
			responseType: 'blob',
		});
	}

	private toOverviewDto(wire: SiteCreationOverviewWireDTO): SiteCreationOverviewDTO {
		return {
			row: toSiteCreationRowDto(wire.row),
			stages: (wire.stages ?? []).map(stage => this.toStageDetailDto(stage)),
		};
	}

	private toStageDetailDto(stage: SiteCreationOverviewWireDTO['stages'][number]): StageDetailDTO {
		const stageKey = stage.stageKey as ProcessStageKey;
		return {
			stageKey,
			label: stageDisplayLabel(stageKey, stage.label),
			status: stage.status as StageProgressStatus,
			lastActionBy: stage.lastActionBy ?? null,
			lastActionAt: stage.lastActionAt ?? null,
			whoNeedsToAct: stage.whoNeedsToAct ?? null,
			codeOrReference: stage.codeOrReference ?? null,
			snowTicketId: stage.snowTicketId ?? null,
			startedAt: stage.startedAt ?? null,
			completedAt: stage.completedAt ?? null,
		};
	}
}

function externalStageUrl(requestCode: string, stageKey: ProcessStageKey): string {
	return `${SC_API_REQUESTS_URL}/${encodeURIComponent(requestCode)}/stages/${encodeURIComponent(stageKey)}`;
}

/** Parses `filename` / `filename*` from a Content-Disposition header. */
export function filenameFromContentDisposition(header: string | null): string | null {
	if (!header) {
		return null;
	}
	const utf8 = /filename\*\s*=\s*UTF-8''([^;]+)/i.exec(header);
	if (utf8?.[1]) {
		try {
			return decodeURIComponent(utf8[1].trim().replace(/^"|"$/g, ''));
		} catch {
			return utf8[1].trim().replace(/^"|"$/g, '');
		}
	}
	const plain = /filename\s*=\s*("?)([^";]+)\1/i.exec(header);
	return plain?.[2]?.trim() ?? null;
}
