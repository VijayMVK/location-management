import { IGridFilterCondition } from '@avolta-ag/ng-library/components/grid';

/** Flat filter parameters bound separately from Spring's Pageable. */
export interface CompaniesFilters {
	query?: string;
	subregionIds?: number[];
	countryIds?: number[];
}

/** Predicate metadata for all values of one company filter field. */
export interface CompaniesFilterCondition {
	field: keyof CompaniesFilters;
	condition: IGridFilterCondition['condition'];
	operator: NonNullable<IGridFilterCondition['operator']>;
}

/** Spring-compatible pagination and sorting with application-specific company filters. */
export interface CompaniesQuery {
	page: number;
	size: number;
	sort: string[];
	filters: CompaniesFilters;
	filterConditions?: CompaniesFilterCondition[];
}
