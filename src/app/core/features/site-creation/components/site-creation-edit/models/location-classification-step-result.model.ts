import { findByCode } from '..';
import { ReferenceSiteDTO } from '../step-components/site-creation-wizard-location-classification/reference-site-grid';
import { IdCodeDescriptionDto, IdCodeDto } from './placeholder.dtos';

/** Values held by the Location Classification form before and after completion. */
export interface LocationClassificationFormValue {
	siteType: string | null;
	siteTypeLevel2: string | null;
	businessType: string | null;
	businessTypeLevel2: string | null;
	salesType: string | null;
	globalName: string;
	hybridFlag: boolean;
	isFranchise: boolean;
	subcontractorEquity: boolean;
	profitCenterLayer: string | null;
	costCenterCategory: string | null;
	referenceSite: ReferenceSiteDTO | null;
	hybridType: string | null;
	channel: string | null;
	taxationType: string | null;
	shopType: string | null;
	supplyChainRegion: string | null;
	shopGrade: string | null;
}

/** Completed Step 2 payload, with required selections present. */
export interface LocationClassificationStepResult
	extends Omit<
		LocationClassificationFormValue,
		| 'siteType'
		| 'siteTypeLevel2'
		| 'businessType'
		| 'businessTypeLevel2'
		| 'channel'
		| 'shopType'
		| 'shopGrade'
	> {
	siteType: string;
	siteType2: string;
	businessType: string;
	businessTypeLevel2: IdCodeDto | null;
	channel: IdCodeDescriptionDto | null;
	shopType: IdCodeDto | null;
	shopGrade: IdCodeDto | null;
}

/** Draft payload with the same field names and lookup DTOs as a completed result, but nullable required fields. */
export interface LocationClassificationDraftResult
	extends Omit<
		LocationClassificationFormValue,
		'siteTypeLevel2' | 'businessTypeLevel2' | 'channel' | 'shopType' | 'shopGrade'
	> {
	siteType2: string | null;
	businessTypeLevel2: IdCodeDto | null;
	channel: IdCodeDescriptionDto | null;
	shopType: IdCodeDto | null;
	shopGrade: IdCodeDto | null;
}

export interface LocationClassificationLookupDTOs {
	businessTypeLevel2: IdCodeDto[];
	channel: IdCodeDescriptionDto[];
	shopType: IdCodeDto[];
	shopGrade: IdCodeDto[];
}

/** Converts raw form values to the location-classification API shape without enforcing completion rules. */
export function toLocationClassificationDraftResult(
	raw: LocationClassificationFormValue,
	lookupDTOs: LocationClassificationLookupDTOs,
): LocationClassificationDraftResult {
	return {
		siteType: raw.siteType,
		siteType2: raw.siteTypeLevel2,
		businessType: raw.businessType,
		businessTypeLevel2: findByCode(lookupDTOs.businessTypeLevel2, raw.businessTypeLevel2),
		salesType: raw.salesType,
		globalName: raw.globalName.trim(),
		hybridFlag: raw.hybridFlag,
		isFranchise: raw.isFranchise,
		subcontractorEquity: raw.subcontractorEquity,
		profitCenterLayer: raw.profitCenterLayer,
		costCenterCategory: raw.costCenterCategory,
		referenceSite: raw.referenceSite,
		hybridType: raw.hybridType,
		channel: findByCode(lookupDTOs.channel, raw.channel),
		taxationType: raw.taxationType,
		shopType: findByCode(lookupDTOs.shopType, raw.shopType),
		supplyChainRegion: raw.supplyChainRegion,
		shopGrade: findByCode(lookupDTOs.shopGrade, raw.shopGrade),
	};
}

/** Converts a valid Location Classification form value into its submission payload. */
export function toLocationClassificationStepResult(
	raw: LocationClassificationFormValue,
	lookupDTOs: LocationClassificationLookupDTOs,
): LocationClassificationStepResult | null {
	if (!raw.siteType || !raw.siteTypeLevel2 || !raw.businessType || !raw.globalName.trim()) {
		return null;
	}
	return {
		...toLocationClassificationDraftResult(raw, lookupDTOs),
		siteType: raw.siteType,
		siteType2: raw.siteTypeLevel2,
		businessType: raw.businessType,
	};
}

/** Restores the Location Classification form value from a saved result. */
export function toLocationClassificationFormValue(
	result: LocationClassificationStepResult,
): LocationClassificationFormValue {
	return {
		siteType: result.siteType,
		siteTypeLevel2: result.siteType2,
		businessType: result.businessType,
		businessTypeLevel2: readCode(result.businessTypeLevel2),
		salesType: result.salesType,
		globalName: result.globalName,
		hybridFlag: result.hybridFlag,
		isFranchise: result.isFranchise ?? false,
		subcontractorEquity: result.subcontractorEquity ?? false,
		profitCenterLayer: result.profitCenterLayer ?? null,
		costCenterCategory: result.costCenterCategory ?? null,
		referenceSite: result.referenceSite ?? null,
		hybridType: result.hybridType,
		channel: readCode(result.channel),
		taxationType: result.taxationType,
		shopType: readCode(result.shopType),
		supplyChainRegion: result.supplyChainRegion,
		shopGrade: readCode(result.shopGrade),
	};
}

function readCode(value: { code: string } | string | null | undefined): string | null {
	if (typeof value === 'string') {
		return value;
	}
	return value?.code ?? null;
}
