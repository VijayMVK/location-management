import { formatDate } from '@angular/common';
import {
	SiteCreationTimelineEntryDTO,
	SiteCreationTimelineItem,
	SiteCreationTimelineResponseDTO,
} from './models';

const TIMESTAMP_FORMAT = 'yyyy-MM-dd HH:mm';

const EVENT_TYPE_LABEL: Record<string, string> = {
	REQUEST_CREATED: 'Request created',
	WIZARD_SAVED: 'Wizard saved',
	WIZARD_STEP_SAVED: 'Wizard step saved',
	SUBMITTED_FOR_APPROVAL: 'Submitted for approval',
	APPROVED: 'Approved',
	REJECTED: 'Rejected',
	STAGE_TRIGGERED: 'Stage triggered',
	CODE_ENTERED: 'Code entered',
	STAGE_MARKED_COMPLETE: 'Stage marked complete',
	STAGE_BLOCKED: 'Stage blocked',
	REQUEST_CANCELLED: 'Request cancelled',
	REQUEST_COMPLETED: 'Request completed',
};

/** Maps the timeline response to display items, newest first (POC layout). */
export function mapSiteCreationTimeline(
	entries: SiteCreationTimelineResponseDTO | null | undefined,
): SiteCreationTimelineItem[] {
	return [...(entries ?? [])]
		.sort((a, b) => occurredAtMillis(b.occurredAt) - occurredAtMillis(a.occurredAt))
		.map((entry, index) => toTimelineItem(entry, index));
}

function toTimelineItem(entry: SiteCreationTimelineEntryDTO, index: number): SiteCreationTimelineItem {
	const typeLabel = EVENT_TYPE_LABEL[entry.eventType] ?? humanizeEventType(entry.eventType);
	const actor = entry.actorName?.trim() || 'Unknown';
	const stageLabel = entry.stage?.trim() || null;
	const detail = entry.detail?.trim() || typeLabel;
	return {
		id: `${entry.occurredAt}|${entry.eventType}|${index}`,
		label: `${formatTimestamp(entry.occurredAt)} - ${actor}`,
		subLabel: stageLabel ? `${stageLabel} ( ${typeLabel} )` : typeLabel,
		detail,
	};
}

function humanizeEventType(eventType: string): string {
	if (!eventType) {
		return 'Event';
	}
	return eventType
		.toLowerCase()
		.split('_')
		.filter(Boolean)
		.map(part => part.charAt(0).toUpperCase() + part.slice(1))
		.join(' ');
}

function formatTimestamp(occurredAt: string): string {
	try {
		return formatDate(occurredAt, TIMESTAMP_FORMAT, 'en-US');
	} catch {
		return occurredAt;
	}
}

function occurredAtMillis(occurredAt: string): number {
	const value = Date.parse(occurredAt);
	return Number.isNaN(value) ? 0 : value;
}
