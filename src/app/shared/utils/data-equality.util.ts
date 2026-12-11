
const isNullOrUndefined = (value: unknown): boolean => value === null || value === undefined;
const isDate = (value: unknown): value is Date => value instanceof Date;

/**
 * Deep equality check: compares objects by reference first, then recursively by property values.
 * Returns true if objects are considered equal (no emission needed).
 * Handles nested objects and arrays correctly.
 */
export const isDataEqual = (prev: any, curr: any): boolean => {
	if (prev === curr) return true;
	if (isNullOrUndefined(prev) || isNullOrUndefined(curr)) return false;

	const prevKeys = Object.keys(prev);
	const currKeys = Object.keys(curr);
	if (prevKeys.length !== currKeys.length) return false;

	return prevKeys.every(key => {
		const prevVal = (prev as any)[key];
		const currVal = (curr as any)[key];

		if (prevVal === currVal) return true;

		if (isNullOrUndefined(prevVal) || isNullOrUndefined(currVal)) return false;

		if (isDate(prevVal) && isDate(currVal)) {
			return prevVal.getTime() === currVal.getTime();
		}

		// If both are objects, do recursive deep equality
		if (typeof prevVal === 'object' && typeof currVal === 'object') {
			return isDeepEqual(prevVal, currVal);
		}

		// Primitive comparison
		return prevVal === currVal;
	});
};

/**
 * Recursive deep equality check for nested objects and arrays.
 */
const isDeepEqual = (a: any, b: any): boolean => {
	if (a === b) return true;
	if (isNullOrUndefined(a) || isNullOrUndefined(b)) return false;
	if (isDate(a) && isDate(b)) return a.getTime() === b.getTime();
	if (typeof a !== 'object' || typeof b !== 'object') return false;

	const aKeys = Object.keys(a);
	const bKeys = Object.keys(b);

	if (aKeys.length !== bKeys.length) return false;

	return aKeys.every(key => {
		const aVal = a[key];
		const bVal = b[key];

		if (aVal === bVal) return true;
		if (isNullOrUndefined(aVal) || isNullOrUndefined(bVal)) return false;
		if (isDate(aVal) && isDate(bVal)) return aVal.getTime() === bVal.getTime();
		if (typeof aVal !== typeof bVal) return false;

		if (typeof aVal === 'object') {
			return isDeepEqual(aVal, bVal);
		}

		return aVal === bVal;
	});
};
