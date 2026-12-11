/** Display-ready values for one read-only timeline step. */
export interface SiteCreationTimelineItem {
	id: string;
	/** Time and actor, shown as the step label. */
	label: string;
	/** Stage with event type in parentheses, e.g. `LM Process (Wizard saved)`. */
	subLabel: string;
	/** Detail text, or the event-type label when detail is empty. */
	detail: string;
}
