import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormGroup } from '@angular/forms';
import { GENERIC_SAVE_ERROR } from '../constants/site-creation-admin.constants';
import { SiteCreationAdminApiError } from '../models/site-creation-admin.model';

export const SERVER_ERROR_KEY = 'server';

export function apiErrorBody(error: unknown): SiteCreationAdminApiError | null {
	if (!(error instanceof HttpErrorResponse)) {
		return null;
	}
	const body = error.error as Partial<SiteCreationAdminApiError> | null;
	return body && typeof body === 'object' && typeof body.message === 'string'
		? (body as SiteCreationAdminApiError)
		: null;
}

export function apiErrorStatus(error: unknown): number | null {
	return error instanceof HttpErrorResponse ? error.status : null;
}

export function apiErrorMessage(error: unknown, fallback = GENERIC_SAVE_ERROR): string {
	return apiErrorBody(error)?.message || fallback;
}

/**
 * Puts the server message on the control named by the error's `fieldKey` (indexes such as `[0]` are ignored).
 * Returns false when no control matches, so the caller can show the message elsewhere.
 */
export function applyServerError(
	form: FormGroup,
	error: unknown,
	controlAliases: Record<string, string> = {},
): boolean {
	const body = apiErrorBody(error);
	const fieldKey = body?.fieldKey?.replace(/\[\d+\]$/, '');
	if (!body || !fieldKey) {
		return false;
	}
	const control = form.get(controlAliases[fieldKey] ?? fieldKey);
	if (!control || control.disabled) {
		return false;
	}
	control.setErrors({ ...control.errors, [SERVER_ERROR_KEY]: body.message });
	control.markAsTouched();
	return true;
}

/** The server message when present, otherwise the message of the first failing validator. */
export function controlErrorMessage(
	control: AbstractControl | null,
	messages: Record<string, string>,
): string {
	const errors = control?.errors;
	if (!errors) {
		return '';
	}
	if (typeof errors[SERVER_ERROR_KEY] === 'string') {
		return errors[SERVER_ERROR_KEY];
	}
	const key = Object.keys(errors).find(errorKey => messages[errorKey]);
	return key ? messages[key] : '';
}
