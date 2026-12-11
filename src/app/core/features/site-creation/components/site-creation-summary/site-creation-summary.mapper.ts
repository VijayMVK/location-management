import { PhysicalLocationStepResult, SiteCreationRequest } from '../site-creation-edit/models';
import { formatConfiguredBrandDisplayLabel } from 'app/shared/utils/brand-region-display.util';
import { formatSummaryValue } from './constants';
import { SummaryRow } from './models';

type SummaryFields<T> = {
	[Key in keyof T]-?: {
		label: string;
		read: (result: T) => unknown;
	};
};

function codedName(value: { code: string; name: string } | undefined): string | undefined {
	return value ? [value.code, value.name].filter(Boolean).join(' - ') : undefined;
}

function toRows<T>(result: T | undefined, fields: SummaryFields<T>): SummaryRow[] {
	if (!result) {
		return [];
	}
	const rows: SummaryRow[] = [];
	for (const key in fields) {
		const field = fields[key];
		rows.push({ label: field.label, value: formatSummaryValue(field.read(result)) });
	}
	return rows;
}

function transitLocationTypeValue(
	transitType: PhysicalLocationStepResult['transitLocation']['type'],
): string | null | undefined {
	return transitType?.name;
}

function toPhysicalLocationRows(result: PhysicalLocationStepResult | undefined): SummaryRow[] {
	if (!result) {
		return [];
	}
	return [
		{ label: 'City', value: formatSummaryValue(result.city?.name) },
		{
			label: 'Transit Location Type',
			value: formatSummaryValue(transitLocationTypeValue(result.transitLocation?.type)),
		},
		{ label: 'Transit Location', value: formatSummaryValue(result.transitLocation?.name) },
		{ label: 'Terminal', value: formatSummaryValue(result.terminal?.name) },
		{ label: 'Terminal Passenger Type', value: formatSummaryValue(result.terminalPassengerType) },
		{ label: 'Gate', value: formatSummaryValue(result.gate) },
		{ label: 'Address', value: formatSummaryValue(result.address) },
		{ label: 'Post Code / Zip Code', value: formatSummaryValue(result.postCode) },
		{ label: 'Security Zone', value: formatSummaryValue(result.securityZone) },
		{ label: 'Concourse', value: formatSummaryValue(result.concourse) },
		{ label: 'Schengen / Non-Schengen', value: formatSummaryValue(result.schengenStatus?.code) },
	];
}

/** Maps every saved wizard field to display rows, without lookups or generated business values. */
export function toSiteCreationSummaryRows(request: SiteCreationRequest) {
	const company = request.companySelection?.company;
	const companySelection = toRows(request.companySelection, {
		company: { label: 'Company', read: value => codedName(value.company) },
		country: { label: 'Country', read: value => value.country?.name },
		operation: { label: 'Operation', read: value => value.operation?.name },
		branch: { label: 'Branch', read: value => value.branch?.name },
		backOffice: { label: 'Back-Office', read: value => value.backOffice?.name },
	});
	if (request.companySelection) {
		companySelection.push(
			{ label: 'Company Country', value: formatSummaryValue(codedName(company?.country)) },
			{ label: 'Region', value: formatSummaryValue(codedName(company?.region)) },
			{ label: 'Subregion', value: formatSummaryValue(codedName(company?.subregion)) },
			{ label: 'Business Unit', value: formatSummaryValue(codedName(company?.businessUnit)) },
			{ label: 'Group', value: formatSummaryValue(company?.group) },
			{ label: 'Company CFIN Code', value: formatSummaryValue(company?.cfinCode) },
		);
	}

	return {
		companySelection,
		locationClassification: toRows(request.locationClassification, {
			siteType: { label: 'Site type', read: value => value.siteType },
			siteType2: { label: 'Site type Level 2', read: value => value.siteType2 },
			businessType: { label: 'Business Type', read: value => value.businessType },
			businessTypeLevel2: {
				label: 'Business Type Level 2',
				read: value => value.businessTypeLevel2?.code,
			},
			salesType: { label: 'Sales Type', read: value => value.salesType },
			globalName: { label: 'Global Name', read: value => value.globalName },
			hybridFlag: { label: 'Hybrid Flag', read: value => value.hybridFlag },
			hybridType: { label: 'Hybrid Type', read: value => value.hybridType },
			isFranchise: { label: 'Franchise', read: value => value.isFranchise },
			subcontractorEquity: { label: 'Sub Contractor Equity', read: value => value.subcontractorEquity },
			profitCenterLayer: { label: 'Profit Center Layer', read: value => value.profitCenterLayer },
			costCenterCategory: { label: 'Cost Center Category', read: value => value.costCenterCategory },
			referenceSite: {
				label: 'Reference Site',
				read: value =>
					value.referenceSite
						? [value.referenceSite.globalShopCode, value.referenceSite.globalShopName]
								.filter(Boolean)
								.join(' - ')
						: null,
			},
			channel: { label: 'Channel', read: value => value.channel?.code },
			taxationType: { label: 'Taxation Type', read: value => value.taxationType },
			shopType: { label: 'Shop Type', read: value => value.shopType?.code },
			supplyChainRegion: { label: 'Supply Chain Region', read: value => value.supplyChainRegion },
			shopGrade: { label: 'Shop Grade', read: value => value.shopGrade?.code },
		}),
		locationIdentity: toRows(request.locationIdentity, {
			localName: { label: 'Local Name', read: value => value.localName },
			erpsDestination: { label: 'ERPs Destination', read: value => value.erpsDestination },
		}),
		physicalLocation: toPhysicalLocationRows(request.physicalLocation),
		operationalScheduleDetails: toRows(request.operationalScheduleDetails, {
			reportingCurrency: { label: 'Reporting Currency', read: value => value.reportingCurrency?.code },
			totalOperationalSpace: {
				label: 'Total Operational Space',
				read: value => value.totalOperationalSpace,
			},
			pex: { label: 'PEX', read: value => value.pex },
			locationStatus: {
				label: 'Site Status',
				read: value => value.locationStatus?.description ?? value.locationStatus?.code,
			},
			openingDate: { label: 'Opening Date', read: value => value.openingDate },
			projectedOpeningDate: {
				label: 'Projected Opening Date',
				read: value => value.projectedOpeningDate,
			},
			reportingActiveStatus: {
				label: 'Reporting Active Status',
				read: value => value.reportingActiveStatus,
			},
		}),
		enrichment: toRows(request.enrichment, {
			localSellingCurrency: {
				label: 'Local Selling Currency',
				read: value => value.localSellingCurrency?.code,
			},
			posTechnology: { label: 'POS Technology', read: value => value.posTechnology },
			posTechnologyType: { label: 'POS Technology Type', read: value => value.posTechnologyType },
			numberOfPosDeployed: {
				label: 'Number of POS deployed',
				read: value => value.numberOfPosDeployed,
			},
			is24HoursValue: { label: 'Open 24/7', read: value => value.is24HoursValue },
			locationWorkingDays: {
				label: 'Weekly Working Hours',
				read: value =>
					value.locationWorkingDays?.map(day => {
						if (!day.open) {
							return `${day.workingDay}: Closed`;
						}
						const nextDay = day.nextDay ? ' (next day)' : '';
						return `${day.workingDay}: ${formatSummaryValue(day.openingHour)} - ${formatSummaryValue(
							day.closingHour,
						)}${nextDay}`;
					}),
			},
			totalContractualSpace: {
				label: 'Total Contractual Space',
				read: value => value.totalContractualSpace,
			},
			gpsLatitude: { label: 'GPS Latitude', read: value => value.gpsLatitude },
			gpsLongitude: { label: 'GPS Longitude', read: value => value.gpsLongitude },
			locationBrand: { label: 'Location Brand', read: value => value.locationBrand },
			avoltaRetailBrand: {
				label: 'Avolta Retail Brand',
				read: value =>
					formatConfiguredBrandDisplayLabel(value.avoltaRetailBrand, value.avoltaRetailBrand?.code),
			},
			avoltaFbBrand: {
				label: 'Avolta F&B Brand',
				read: value => formatConfiguredBrandDisplayLabel(value.avoltaFbBrand, value.avoltaFbBrand?.code),
			},
			externalRetailMonobrand: {
				label: 'External Retail Monobrand',
				read: value =>
					value.externalRetailMonobrand?.description ?? value.externalRetailMonobrand?.code,
			},
			externalFbMonobrand: {
				label: 'External F&B Monobrand',
				read: value =>
					formatConfiguredBrandDisplayLabel(value.externalFbMonobrand, value.externalFbMonobrand?.code),
			},
			externalRetailMultibrands: {
				label: 'External Retail Multibrand',
				read: value =>
					value.externalRetailMultibrands?.map(brand =>
						formatConfiguredBrandDisplayLabel(brand, brand.description || brand.code),
					),
			},
			externalFbMultibrands: {
				label: 'External F&B Multibrand',
				read: value =>
					value.externalFbMultibrands?.map(brand =>
						formatConfiguredBrandDisplayLabel(brand, brand.code),
					),
			},
			serviceFormat: {
				label: 'Service Format',
				read: value => value.serviceFormat?.description ?? value.serviceFormat?.code,
			},
			kitchenConcept: {
				label: 'Kitchen Concept',
				read: value => value.kitchenConcept?.description ?? value.kitchenConcept?.code,
			},
			isMainShopWalkthrough: {
				label: 'Main Shop Is Walkthrough',
				read: value => value.isMainShopWalkthrough,
			},
			wsrl1: { label: 'WSRL 1', read: value => value.wsrl1 },
			wsrl2: { label: 'WSRL 2', read: value => value.wsrl2 },
			wsrl3: { label: 'WSRL 3', read: value => value.wsrl3 },
			operationsGrouping: { label: 'Operations Grouping', read: value => value.operationsGrouping },
			contractCode: { label: 'Contract Code', read: value => value.contractCode },
			contractDescription: { label: 'Contract Description', read: value => value.contractDescription },
			landlordCode: { label: 'Landlord Code', read: value => value.landlordCode },
			landlordDescription: { label: 'Landlord Description', read: value => value.landlordDescription },
		}),
	};
}
