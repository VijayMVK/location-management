import { formatDate } from '@angular/common';

/** Exact `yyyy-MM-dd` / `yyyy.MM.dd`, or the same prefix on an ISO datetime (`…T…`). */
const SUMMARY_DATE_PATTERN = /^(\d{4})[-.](\d{2})[-.](\d{2})(?:[Tt].*)?$/;

/** Display calendar dates as month/day/year (matches Enter Code dialog). */
export function formatSummaryDate(value: string | Date | null | undefined): string {
	if (value == null || (typeof value === 'string' && !value.trim())) {
		return 'Not provided';
	}
	if (value instanceof Date) {
		return Number.isNaN(value.getTime())
			? 'Not provided'
			: formatDate(value, 'MM/dd/yyyy', 'en-US');
	}
	const trimmed = value.trim();
	const dateOnly = SUMMARY_DATE_PATTERN.exec(trimmed);
	if (dateOnly) {
		return `${dateOnly[2]}/${dateOnly[3]}/${dateOnly[1]}`;
	}
	return trimmed;
}

/** True only for exact date-only strings — not identifiers that merely start with a date. */
function looksLikeIsoDate(value: string): boolean {
	return /^\d{4}[-.]\d{2}[-.]\d{2}$/.test(value.trim());
}

/** Formats captured values for read-only summary display. */
export function formatSummaryValue(value: unknown): string {
	if (value === null || value === undefined || value === '') {
		return 'Not provided';
	}
	if (typeof value === 'boolean') {
		return value ? 'Yes' : 'No';
	}
	if (value instanceof Date) {
		return formatSummaryDate(value);
	}
	if (Array.isArray(value)) {
		return value.length > 0 ? value.join(', ') : 'None';
	}
	if (typeof value === 'string') {
		return looksLikeIsoDate(value) ? formatSummaryDate(value) : value;
	}
	if (typeof value === 'number' || typeof value === 'bigint') {
		return String(value);
	}
	throw new TypeError('Unsupported summary value');
}
