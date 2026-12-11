import { Signal } from '@angular/core';
import { ContextSummaryItem } from '../context-summary';

/** What the wizard shell needs from whichever step is currently rendered; only that step owns a form. */
export interface WizardStepState<TResult = unknown> {
	isValid: Signal<boolean>;
	/** Context composed by the step and displayed by the wizard shell. */
	contextSummaryItems?: Signal<ContextSummaryItem[]>;
	/** The step's result, or `null` while the step is incomplete. */
	result: Signal<TResult | null>;
	/** Whether the current lookup data can safely serialize a draft, independently of form validity. */
	isReadyForDraft?: Signal<boolean>;
	/** Builds the draft payload, including incomplete form values. */
	getDraftResult?: () => unknown;
	/** Only the optional Enrichment step provides this, so the shell can tell that the user skipped it. */
	isUntouched?: () => boolean;
}
