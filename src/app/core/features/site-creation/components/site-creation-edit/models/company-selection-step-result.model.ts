import { CountryDTO, IdNameDto, SCCompany } from '.';

export interface DerivedCompanyFields {
	region: string;
	subregion: string;
	businessUnit: string;
	group: string;
}

/** Values held by the Company Selection form. */
export interface CompanySelectionFormValue {
	company: string | null;
	country: number | null;
	operation: number | null;
	branch: number | null;
	backOffice: number | null;
}

/** Payload saved once Step 1 is completed and the user selects Next. */
export interface CompanySelectionStepResult {
	company: SCCompany;
	country: CountryDTO;
	operation: IdNameDto;
	branch: IdNameDto | null;
	backOffice: IdNameDto | null;
}

/** Reference data the form's ids are resolved against when building the result. */
export interface CompanySelectionLookupDTOs {
	/** Companies are paginated, so only the confirmed one is available rather than the full list. */
	confirmedCompany: SCCompany | null;
	countries: CountryDTO[];
	operations: IdNameDto[];
	branches: IdNameDto[];
	backOffices: IdNameDto[];
}

/** Converts a valid Company Selection form value into its submission payload. */
export function toCompanySelectionStepResult(
	raw: CompanySelectionFormValue,
	lookupDTOs: CompanySelectionLookupDTOs,
): CompanySelectionStepResult | null {
	const company = lookupDTOs.confirmedCompany?.id === raw.company ? lookupDTOs.confirmedCompany : null;
	const country = lookupDTOs.countries.find(option => option.id === raw.country);
	const operation = lookupDTOs.operations.find(option => option.id === raw.operation);
	const branch =
		raw.branch === null ? null : lookupDTOs.branches.find(option => option.id === raw.branch) ?? null;
	const backOffice =
		raw.backOffice === null
			? null
			: lookupDTOs.backOffices.find(option => option.id === raw.backOffice) ?? null;
	if (
		!company ||
		!country ||
		!operation ||
		(raw.branch !== null && !branch) ||
		(raw.backOffice !== null && !backOffice) ||
		(company.group === 'Dufry' && (!branch || !backOffice))
	) {
		return null;
	}
	return { company, country, operation, branch, backOffice };
}

/** Restores the Company Selection form value from a saved result. */
export function toCompanySelectionFormValue(result: CompanySelectionStepResult): CompanySelectionFormValue {
	return {
		company: result.company.id,
		country: result.country?.id ?? result.company.country.id,
		operation: result.operation?.id ?? null,
		branch: result.branch?.id ?? null,
		backOffice: result.backOffice?.id ?? null,
	};
}
