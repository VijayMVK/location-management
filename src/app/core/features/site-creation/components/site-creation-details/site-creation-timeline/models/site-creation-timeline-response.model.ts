/**
 * One event from `GET /api/sm/site-creation/requests/{requestCode}/timeline`.
 * The endpoint returns a bare JSON array of these objects.
 */
export interface SiteCreationTimelineEntryDTO {
	/** ISO-8601 UTC timestamp. */
	occurredAt: string;
	actorName: string;
	/** Display label from the API (e.g. `"LM Process"`), or null when unset. */
	stage: string | null;
	eventType: string;
	detail: string | null;
}

/** Response body of the timeline endpoint. */
export type SiteCreationTimelineResponseDTO = SiteCreationTimelineEntryDTO[];
