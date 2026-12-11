import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { RESERVED_FIELD_KEY_PREFIX } from '../constants/site-creation-admin.constants';

function isEmpty(value: unknown): boolean {
	return value === null || value === undefined || (typeof value === 'string' && value.trim() === '');
}

/** Rejects values made of whitespace only, which `Validators.required` accepts. */
export const notBlankValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
	typeof control.value === 'string' && control.value.length > 0 && control.value.trim() === ''
		? { required: true }
		: null;

export const reservedPrefixValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
	typeof control.value === 'string' && control.value.trim().startsWith(RESERVED_FIELD_KEY_PREFIX)
		? { reservedPrefix: true }
		: null;

export function maxItemsValidator(max: number): ValidatorFn {
	return (control: AbstractControl): ValidationErrors | null =>
		Array.isArray(control.value) && control.value.length > max ? { maxItems: { max } } : null;
}

/** Valid when this control and the sibling are both set or both empty. */
export function requiredWithSiblingValidator(siblingName: string): ValidatorFn {
	return (control: AbstractControl): ValidationErrors | null => {
		const sibling = control.parent?.get(siblingName);
		if (!sibling) {
			return null;
		}
		return isEmpty(control.value) && !isEmpty(sibling.value) ? { requiredWithSibling: true } : null;
	};
}

/** Valid when this control is not greater than the sibling holding the upper bound. */
export function notGreaterThanSiblingValidator(siblingName: string): ValidatorFn {
	return (control: AbstractControl): ValidationErrors | null => {
		const upper = control.parent?.get(siblingName)?.value;
		const value = control.value;
		if (isEmpty(value) || isEmpty(upper)) {
			return null;
		}
		return Number(value) > Number(upper) ? { greaterThanSibling: true } : null;
	};
}
