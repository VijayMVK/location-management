import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup } from '@angular/forms';
import { GENERIC_SAVE_ERROR } from '../constants/site-creation-admin.constants';
import {
	apiErrorMessage,
	apiErrorStatus,
	applyServerError,
	controlErrorMessage,
	SERVER_ERROR_KEY,
} from './server-error.utils';

function apiError(status: number, message: string, fieldKey = ''): HttpErrorResponse {
	return new HttpErrorResponse({ status, error: { timestamp: '', status, message, fieldKey } });
}

describe('server-error utils', () => {
	it('should read the message and status of an API error', () => {
		const error = apiError(409, 'Duplicate name');

		expect(apiErrorMessage(error)).toBe('Duplicate name');
		expect(apiErrorStatus(error)).toBe(409);
	});

	it('should fall back to a generic message when the body has none', () => {
		expect(apiErrorMessage(new HttpErrorResponse({ status: 500 }))).toBe(GENERIC_SAVE_ERROR);
		expect(apiErrorMessage(new HttpErrorResponse({ status: 500, error: { status: 500 } }))).toBe(
			GENERIC_SAVE_ERROR,
		);
		expect(apiErrorMessage(new Error('boom'), 'fallback')).toBe('fallback');
		expect(apiErrorStatus(new Error('boom'))).toBeNull();
	});

	it('should return an empty string for unknown validator keys or a null control', () => {
		const control = new FormControl('');
		control.setErrors({ other: true });
		expect(controlErrorMessage(control, { required: 'Required.' })).toBe('');
		expect(controlErrorMessage(null, { required: 'Required.' })).toBe('');
	});

	it('should put the server message on the matching control, ignoring an index suffix', () => {
		const form = new FormGroup({ lookupFilterFieldKeys: new FormControl<string[]>([]) });

		const applied = applyServerError(form, apiError(400, 'Unknown key', 'lookupFilterFieldKeys[0]'));

		expect(applied).toBe(true);
		expect(form.controls.lookupFilterFieldKeys.errors).toEqual({ [SERVER_ERROR_KEY]: 'Unknown key' });
		expect(form.controls.lookupFilterFieldKeys.touched).toBe(true);
	});

	it('should map a server key to another control through an alias', () => {
		const form = new FormGroup({ subProcessName: new FormControl('') });

		expect(applyServerError(form, apiError(400, 'Unknown process', 'config'), { config: 'subProcessName' })).toBe(
			true,
		);
		expect(form.controls.subProcessName.errors?.[SERVER_ERROR_KEY]).toBe('Unknown process');
	});

	it('should return false when no control matches or the control is disabled', () => {
		const form = new FormGroup({ stepKey: new FormControl({ value: 'A', disabled: true }) });

		expect(applyServerError(form, apiError(400, 'Bad', ''))).toBe(false);
		expect(applyServerError(form, apiError(400, 'Bad', 'unknown'))).toBe(false);
		expect(applyServerError(form, apiError(409, 'Locked', 'stepKey'))).toBe(false);
	});

	it('should prefer the server message over validator messages', () => {
		const control = new FormControl('');
		control.setErrors({ required: true, [SERVER_ERROR_KEY]: 'Server says no' });

		expect(controlErrorMessage(control, { required: 'Required.' })).toBe('Server says no');

		control.setErrors({ required: true });
		expect(controlErrorMessage(control, { required: 'Required.' })).toBe('Required.');

		control.setErrors(null);
		expect(controlErrorMessage(control, { required: 'Required.' })).toBe('');
	});
});
