/** Values held by the Location Identity form. */
export interface LocationIdentityFormValue {
	localName: string;
	erpsDestination: string | null;
}

/** Payload emitted to the parent once Step 3 is completed and the user selects Next. */
export interface LocationIdentityStepResult {
	localName: string | null;
	erpsDestination: string | null;
}

/** Converts a valid Location Identity form value into its submission payload. */
export function toLocationIdentityStepResult(raw: LocationIdentityFormValue): LocationIdentityStepResult {
	return {
		localName: raw.localName.trim() || null,
		erpsDestination: raw.erpsDestination,
	};
}

/** Restores the Location Identity form value from a saved result. */
export function toLocationIdentityFormValue(result: LocationIdentityStepResult): LocationIdentityFormValue {
	return {
		localName: result.localName ?? '',
		erpsDestination: result.erpsDestination,
	};
}
