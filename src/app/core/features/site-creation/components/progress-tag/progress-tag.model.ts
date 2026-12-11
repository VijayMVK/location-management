/** Shared progress states used by wizard and process steps. */
export enum ProgressStatus {
	COMPLETED = 'completed',
	IN_PROGRESS = 'in-progress',
	NOT_STARTED = 'not-started',
	SKIPPED = 'skipped',
}

/** Presentation data for a progress tag; dashboard tags extend its severity type. */
export interface ProgressTagModel<TStatus extends string = ProgressStatus> {
	label: string;
	severity: TStatus;
	icon?: string;
}

/** Default icons for the shared progress states. */
export const PROGRESS_STATUS_ICON: Record<ProgressStatus, string> = {
	[ProgressStatus.COMPLETED]: 'check_circle',
	[ProgressStatus.IN_PROGRESS]: 'autorenew',
	[ProgressStatus.NOT_STARTED]: 'radio_button_unchecked',
	[ProgressStatus.SKIPPED]: 'remove_circle_outline',
};

/** Display labels for the shared progress states. */
export const PROGRESS_STATUS_LABEL: Record<ProgressStatus, string> = {
	[ProgressStatus.COMPLETED]: 'Completed',
	[ProgressStatus.IN_PROGRESS]: 'In Progress',
	[ProgressStatus.NOT_STARTED]: 'Not Started',
	[ProgressStatus.SKIPPED]: 'Skipped',
};