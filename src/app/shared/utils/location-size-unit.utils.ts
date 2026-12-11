import {
	buildShopSizeSavePair,
	pickShopSizeDisplayValue,
	ShopSizeEditedIn,
} from 'app/shared/utils/shop-size-unit.utils';

/**
 * Overview /sizes/filtered SQM field → companion SQF field.
 * Note: total location size uses `totalSqf` (not `totalSqmSqf`).
 */
export const LOCATION_SIZE_OVERVIEW_SQF_FIELDS: Readonly<Record<string, string>> = {
	totalCommercialSpace: 'totalCommercialSpaceSqf',
	totalSqm: 'totalSqf',
	totalFrontOfHouseSqm: 'totalFrontOfHouseSqf',
	totalBackOfHouseSqm: 'totalBackOfHouseSqf',
	unmappedSpace: 'unmappedSpaceSqf',
};

/** Picks the BE-stored value for the active UI unit. No conversion. */
export function pickLocationSizeOverviewDisplayValue(
	row: Record<string, unknown> | null | undefined,
	sqmField: string,
	unitOfMeasure: string,
): number | null {
	if (!row) return null;
	const sqfField = LOCATION_SIZE_OVERVIEW_SQF_FIELDS[sqmField];
	return pickShopSizeDisplayValue(
		row[sqmField] as number | null | undefined,
		sqfField ? (row[sqfField] as number | null | undefined) : null,
		unitOfMeasure,
	);
}

/** Builds dual SQM/SQF for a size line or total on save. */
export function buildLocationSizeSavePair(
	editedIn: ShopSizeEditedIn,
	unitOfMeasure: string,
	displayValue: number | null | undefined,
	loadedSqm: number | null | undefined,
	loadedSqf: number | null | undefined,
): { sqm: number | null; sqf: number | null } {
	return buildShopSizeSavePair({
		editedIn,
		unitOfMeasure,
		displayValue,
		loadedSqm,
		loadedSqf,
	});
}
