import {
	IGridFilterCondition,
	IGridFilterOption,
	IGridFilterOptionsMap,
	IGridLazyLoadEvent,
} from '@avolta-ag/ng-library/components/grid';
import { selectedFilterValues, toSortParams } from 'app/core/features/site-creation/utils/grid-query.utils';
import { CompanyRow } from '.';
import { IdCodeNameDto, SCCompany } from '../../../models';
import { sortByText } from 'app/core/features/site-creation/components/site-creation-edit';
import {
	CompaniesFilterCondition,
	CompaniesFilterOptionsDTO,
	CompaniesFilters,
	CompaniesQuery,
} from './models';

/** Backend sort property for each sortable grid column. */
const SORT_FIELD: Record<keyof CompanyRow, string> = {
	id: 'id',
	company: 'code',
	subregionName: 'subregion.code',
	countryName: 'country.code',
};

const DEFAULT_SORT = ['subregion.code,asc', 'country.code,asc', 'code,asc'];

/** Converts the grid's lazy-load event into the query sent to the companies endpoint. */
export function toCompaniesQuery(event: IGridLazyLoadEvent<CompanyRow>): CompaniesQuery {
	return {
		page: event.pageIndex,
		size: event.pageSize,
		sort: event.sorting
			? toSortParams(event.sorting, field => SORT_FIELD[field as keyof CompanyRow])
			: [...DEFAULT_SORT],
		...toCompaniesFilters(event.filters),
	};
}

/** Maps the backend's remaining filter values to the grid's multi-select options, keyed by column field. */
export function toGridFilterOptions(filters: CompaniesFilterOptionsDTO): IGridFilterOptionsMap {
	return {
		subregionName: toFilterOptions(filters.subregions),
		countryName: toFilterOptions(filters.countries),
	};
}

/** Builds grid labels without changing the underlying company used for selection. */
export function toCompanyRow(company: SCCompany): CompanyRow {
	return {
		id: company.id,
		company: formatCodeAndName(company),
		subregionName: company.subregion ? formatCodeAndName(company.subregion) : '',
		countryName: formatCodeAndName(company.country),
	};
}

function formatCodeAndName({ code, name }: Pick<SCCompany, 'code' | 'name'>): string {
	return `${code} - ${name}`;
}

function toCompaniesFilters(
	conditions: readonly IGridFilterCondition<CompanyRow>[],
): Pick<CompaniesQuery, 'filters' | 'filterConditions'> {
	const filters: CompaniesFilters = {};
	const filterConditions: CompaniesFilterCondition[] = [];
	for (const condition of conditions) {
		switch (condition.field) {
			case 'company':
				if (typeof condition.value === 'string' && condition.value) {
					setFilterMetadata(filterConditions, 'query', condition);
					filters.query = condition.value;
				}
				break;
			case 'subregionName':
			case 'countryName': {
				const key = condition.field === 'subregionName' ? 'subregionIds' : 'countryIds';
				const values = selectedFilterValues(condition).map(Number);
				if (values.length) {
					setFilterMetadata(filterConditions, key, condition);
					filters[key] = [...(filters[key] ?? []), ...values];
				}
				break;
			}
		}
	}
	return { filters, filterConditions };
}

function setFilterMetadata(
	filterConditions: CompaniesFilterCondition[],
	key: keyof CompaniesFilters,
	condition: IGridFilterCondition<CompanyRow>,
): void {
	const existing = filterConditions.find(metadata => metadata.field === key);
	const operator = condition.operator ?? 'or';
	if (existing && (existing.condition !== condition.condition || existing.operator !== operator)) {
		throw new Error(`Company filter ${key} cannot combine different conditions or operators.`);
	}
	if (!existing) {
		filterConditions.push({ field: key, condition: condition.condition, operator });
	}
}

/** Labels options exactly like the grid cells, while keeping the id as the key sent back to the backend. */
function toFilterOptions(options: IdCodeNameDto[]): IGridFilterOption[] {
	const filterOptions = options.map(option => ({ key: option.id, label: formatCodeAndName(option) }));
	return sortByText(filterOptions, option => option.label);
}
