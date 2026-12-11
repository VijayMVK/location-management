import { IGridFilterCondition, IGridLazyLoadEvent } from '@avolta-ag/ng-library/components/grid';

/** Values chosen in a multi-select filter; the grid may send one condition with `values` or one per value. */
export function selectedFilterValues<T>(condition: IGridFilterCondition<T>): unknown[] {
	return condition.values ?? (condition.value === null ? [] : [condition.value]);
}

/** Converts the grid's sorting into Spring `sort` params, optionally renaming the column to its backend property. */
export function toSortParams<T>(
	sorting: IGridLazyLoadEvent<T>['sorting'],
	toSortField: (field: string) => string = field => field,
): string[] {
	return sorting ? [`${toSortField(String(sorting.field))},${sorting.order}`] : [];
}
