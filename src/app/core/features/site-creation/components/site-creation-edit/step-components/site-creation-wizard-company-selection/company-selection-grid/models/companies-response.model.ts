import { Page } from 'app/shared/models/page.model';
import { IdCodeNameDto, SCCompany } from '../../../../models';

/** Values still available to each multi-select filter, given every *other* active filter. */
export interface CompaniesFilterOptionsDTO {
	subregions: IdCodeNameDto[];
	countries: IdCodeNameDto[];
}

/** Spring `Page` of the user's assigned companies plus the multi-select filter options for the same query. */
export interface CompaniesResponseDTO extends Page<SCCompany> {
	filters: CompaniesFilterOptionsDTO;
}
