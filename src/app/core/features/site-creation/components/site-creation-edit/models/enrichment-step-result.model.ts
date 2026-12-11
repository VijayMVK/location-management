import {
	IS_24_HOURS_NO_VALUE,
	Is24HoursValue,
} from 'app/shared/constants/binary-options.constants';
import { findByCode } from '..';
import { IdCodeDescriptionDto, IdCodeDto } from './placeholder.dtos';

export interface LocationWorkingDay {
	workingDay: string;
	/** Empty when a time has not yet been entered in an incomplete draft. */
	openingHour: string;
	/** Empty when a time has not yet been entered in an incomplete draft. */
	closingHour: string;
	open: boolean;
	nextDay: boolean;
}

/** Values held by the Additional LM Enrichment form. */
export interface EnrichmentFormValue {
	localSellingCurrency: string | null;
	numberOfPosDeployed: number | null;
	totalContractualSpace: number | null;
	contractCode: string | null;
	contractDescription: string | null;
	landlordCode: string | null;
	landlordDescription: string | null;
	posTechnology: string | null;
	posTechnologyType: string | null;
	is24HoursValue: Is24HoursValue;
	locationWorkingDays: LocationWorkingDay[];
	gpsLatitude: number | null;
	gpsLongitude: number | null;
	locationBrand: string | null;
	avoltaRetailBrand: string | null;
	avoltaFbBrand: string | null;
	externalRetailMonobrand: string | null;
	externalFbMonobrand: string | null;
	externalRetailMultibrands: string[] | null;
	externalFbMultibrands: string[] | null;
	serviceFormat: string | null;
	kitchenConcept: string | null;
	isMainShopWalkthrough: boolean;
	operationsGrouping: string | null;
}

/** Payload emitted to the parent once Step 6 is completed. Every field is optional (BRD 7.3). */
export interface EnrichmentStepResult
	extends Omit<
		EnrichmentFormValue,
		| 'locationWorkingDays'
		| 'localSellingCurrency'
		| 'avoltaRetailBrand'
		| 'avoltaFbBrand'
		| 'externalRetailMonobrand'
		| 'externalFbMonobrand'
		| 'externalRetailMultibrands'
		| 'externalFbMultibrands'
		| 'serviceFormat'
		| 'kitchenConcept'
		| 'is24HoursValue'
		| 'isMainShopWalkthrough'
		| 'operationsGrouping'
		| 'contractCode'
		| 'contractDescription'
		| 'landlordCode'
		| 'landlordDescription'
	> {
	localSellingCurrency: IdCodeDescriptionDto | null;
	avoltaRetailBrand: IdCodeDto | null;
	avoltaFbBrand: IdCodeDto | null;
	externalRetailMonobrand: IdCodeDescriptionDto | null;
	externalFbMonobrand: IdCodeDto | null;
	externalRetailMultibrands: IdCodeDescriptionDto[] | null;
	externalFbMultibrands: IdCodeDto[] | null;
	serviceFormat: IdCodeDescriptionDto | null;
	kitchenConcept: IdCodeDescriptionDto | null;
	locationWorkingDays?: LocationWorkingDay[] | null;
	is24HoursValue: Is24HoursValue | null;
	isMainShopWalkthrough: boolean | null;
	wsrl1?: string | null;
	wsrl2?: string | null;
	wsrl3?: string | null;
	operationsGrouping?: string | null;
	contractCode?: string | null;
	contractDescription?: string | null;
	landlordCode?: string | null;
	landlordDescription?: string | null;
}

export interface EnrichmentLookupDTOs {
	currencies: IdCodeDescriptionDto[];
	avoltaRetailBrands: IdCodeDto[];
	avoltaFbBrands: IdCodeDto[];
	externalRetailMonobrands: IdCodeDescriptionDto[];
	externalFbMonobrands: IdCodeDto[];
	externalRetailMultibrands: IdCodeDescriptionDto[];
	externalFbMultibrands: IdCodeDto[];
	serviceFormats: IdCodeDescriptionDto[];
	kitchenConcepts: IdCodeDescriptionDto[];
}

/** Converts enrichment form values into DTO payloads for saves, including incomplete drafts. */
export function toEnrichmentStepResult(
	raw: EnrichmentFormValue,
	lookupDTOs: EnrichmentLookupDTOs,
	saved?: EnrichmentStepResult | null,
): EnrichmentStepResult {
	return {
		...raw,
		...(saved && {
			wsrl1: saved.wsrl1,
			wsrl2: saved.wsrl2,
			wsrl3: saved.wsrl3,
		}),
		operationsGrouping: raw.operationsGrouping?.trim() || null,
		localSellingCurrency: findByCode(lookupDTOs.currencies, raw.localSellingCurrency),
		avoltaRetailBrand: findConfiguredBrandDto(lookupDTOs.avoltaRetailBrands, raw.avoltaRetailBrand),
		avoltaFbBrand: findConfiguredBrandDto(lookupDTOs.avoltaFbBrands, raw.avoltaFbBrand),
		externalRetailMonobrand: findByCode(lookupDTOs.externalRetailMonobrands, raw.externalRetailMonobrand),
		externalFbMonobrand: findConfiguredBrandDto(lookupDTOs.externalFbMonobrands, raw.externalFbMonobrand),
		externalRetailMultibrands: raw.externalRetailMultibrands
			? lookupDTOs.externalRetailMultibrands.filter(
					brand => raw.externalRetailMultibrands?.includes(brand.code),
				)
			: null,
		serviceFormat: findByCode(lookupDTOs.serviceFormats, raw.serviceFormat),
		externalFbMultibrands: raw.externalFbMultibrands
			? lookupDTOs.externalFbMultibrands
					.filter(brand => raw.externalFbMultibrands?.includes(brand.code))
					.map(brand => findConfiguredBrandDto([brand], brand.code)!)
			: null,
		kitchenConcept: findByCode(lookupDTOs.kitchenConcepts, raw.kitchenConcept),
		locationWorkingDays: raw.locationWorkingDays,
	};
}

function findConfiguredBrandDto(options: IdCodeDto[], code: string | null): IdCodeDto | null {
	const selected = findByCode(options, code);
	if (!selected) {
		return null;
	}

	return {
		id: selected.id,
		code: selected.code,
		...(selected.displayBrand ? { displayBrand: selected.displayBrand } : {}),
		...(selected.brandRegion ? { brandRegion: selected.brandRegion } : {}),
	};
}

/** Restores the Additional LM Enrichment form value from a saved result. */
export function toEnrichmentFormValue(result: EnrichmentStepResult): EnrichmentFormValue {
	return {
		localSellingCurrency: result.localSellingCurrency?.code ?? null,
		numberOfPosDeployed: result.numberOfPosDeployed ?? null,
		totalContractualSpace: result.totalContractualSpace ?? null,
		contractCode: result.contractCode ?? null,
		contractDescription: result.contractDescription ?? null,
		landlordCode: result.landlordCode ?? null,
		landlordDescription: result.landlordDescription ?? null,
		posTechnology: result.posTechnology,
		posTechnologyType: result.posTechnologyType,
		is24HoursValue: result.is24HoursValue ?? IS_24_HOURS_NO_VALUE,
		gpsLatitude: result.gpsLatitude,
		gpsLongitude: result.gpsLongitude,
		locationBrand: result.locationBrand,
		avoltaRetailBrand: result.avoltaRetailBrand?.code ?? null,
		avoltaFbBrand: result.avoltaFbBrand?.code ?? null,
		externalRetailMonobrand: result.externalRetailMonobrand?.code ?? null,
		externalFbMonobrand: result.externalFbMonobrand?.code ?? null,
		externalRetailMultibrands: result.externalRetailMultibrands?.map(brand => brand.code) ?? null,
		externalFbMultibrands: result.externalFbMultibrands?.map(brand => brand.code) ?? null,
		serviceFormat: result.serviceFormat?.code ?? null,
		kitchenConcept: result.kitchenConcept?.code ?? null,
		locationWorkingDays: result.locationWorkingDays ?? [],
		isMainShopWalkthrough: result.isMainShopWalkthrough ?? false,
		operationsGrouping: result.operationsGrouping ?? null,
	};
}
