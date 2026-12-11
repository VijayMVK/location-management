import { Injectable, inject } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import { HelperService } from 'app/core/services/helper.service';

export interface BuildRequestParamsArgs {
    event?: LazyLoadEvent;
    lazyLoadEvent?: LazyLoadEvent;
    currentSearch?: string;
    isSearchFilter?: boolean;
    defaultSortField?: string;
    defaultEventSortOrder?: number;
    defaultLazySortOrder?: number;
    noEventSortOrderOverride?: number;
}

export interface SsrRequestParams {
    size: number;
    page?: number;
    sort?: string | string[];
    query?: string;
}

export type RequestParams = SsrRequestParams & Record<string, unknown>;

@Injectable()
export class SsrRequestParamsService {
    private readonly helperService = inject(HelperService);

    buildRequestParams(args: BuildRequestParamsArgs): RequestParams {
        const {
            event,
            lazyLoadEvent,
            currentSearch,
            isSearchFilter,
            defaultSortField,
            defaultEventSortOrder,
            defaultLazySortOrder,
            noEventSortOrderOverride
        } = args;

        const base: RequestParams = {
            size: event ? (event.rows || lazyLoadEvent.rows) : lazyLoadEvent.rows,
            sort: '',
            ...(currentSearch ? { query: currentSearch } : {})
        };

        if (event) {
            const page = isSearchFilter ? 0 : ((event.first || 0) / (event.rows || lazyLoadEvent.rows));
            base.page = page;
            if (!event.sortField) {
                event.sortOrder = defaultEventSortOrder;
            }
            base.sort = this.helperService.sort(event.sortField, event.sortOrder, defaultSortField);
        } else {
            if (!lazyLoadEvent.sortField) {
                lazyLoadEvent.sortOrder = defaultLazySortOrder;
            }
            const sortOrderToUse =
                typeof noEventSortOrderOverride === 'number' ? noEventSortOrderOverride : lazyLoadEvent.sortOrder;
            base.sort = this.helperService.sort(lazyLoadEvent.sortField, sortOrderToUse, defaultSortField);
        }

        return base;
    }
}