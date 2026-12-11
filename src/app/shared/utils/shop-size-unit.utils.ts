import { SQFT_VALUE, SQM_VALUE } from 'app/shared/constants/units-of-measure.constants';

export type ShopSizeMeasureUnit = typeof SQM_VALUE | typeof SQFT_VALUE;
export type ShopSizeEditedIn = ShopSizeMeasureUnit | null;

/** Picks the BE-provided value for the active UI unit. No conversion. */
export function pickShopSizeDisplayValue(
	sqm: number | null | undefined,
	sqf: number | null | undefined,
	unitOfMeasure: string,
): number | null {
	if (unitOfMeasure === SQFT_VALUE) {
		return sqf === null || sqf === undefined ? null : Number(sqf);
	}
	return sqm === null || sqm === undefined ? null : Number(sqm);
}

/**
 * Builds the SQM/SQF pair for save per BE rules:
 * - edited → send only the edited unit field; the other is null
 * - not edited → send the loaded pair unchanged
 */
export function buildShopSizeSavePair(options: {
	editedIn: ShopSizeEditedIn;
	unitOfMeasure: string;
	displayValue: number | null | undefined;
	loadedSqm: number | null | undefined;
	loadedSqf: number | null | undefined;
}): { sqm: number | null; sqf: number | null } {
	const { editedIn, displayValue, loadedSqm, loadedSqf } = options;

	if (!editedIn) {
		return {
			sqm: loadedSqm === null || loadedSqm === undefined ? null : Number(loadedSqm),
			sqf: loadedSqf === null || loadedSqf === undefined ? null : Number(loadedSqf),
		};
	}

	const value =
		displayValue === null || displayValue === undefined ? null : Number(displayValue);

	if (editedIn === SQFT_VALUE) {
		return { sqm: null, sqf: value };
	}
	return { sqm: value, sqf: null };
}

export function shopSizeHistoryFieldName(field: string, unitOfMeasure: string): string {
	if (unitOfMeasure !== SQFT_VALUE) {
		return field;
	}
	if (field === 'totalCommercialSpace' || field === 'totalContractualSpace') {
		return `${field}Sqf`;
	}
	return field;
}

export function formatShopSizeDisplay(
	value: number | null | undefined,
	digits = 2,
): string {
	if (value === null || value === undefined || !Number.isFinite(Number(value))) {
		return Number(0).toFixed(digits);
	}
	return Number(value).toFixed(digits);
}
