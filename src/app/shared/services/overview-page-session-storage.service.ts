import {Injectable} from '@angular/core';
import {IS_24_HOURS_OPTIONS} from 'app/shared/constants/binary-options.constants';
import {IGridColumn} from 'app/shared/models/grid-column.model';
import {Table} from 'primeng/table';
import {ICompanyOverviewFilters} from 'app/shared/models/company-overview-filters.model';
import {getValuesFromConstant, ILocationOverviewFilters} from 'app/shared/models/location-overview-filters.model';
import {COMPANY_TYPES} from 'app/shared/constants/company-management-form.constants';
import {COMPANY_STATUS} from 'app/shared/constants/company-management-general.constants';
import {LOCATION_STATUS, LOCATION_TYPES} from 'app/shared/constants/location-management-form.constants';
import {ACTIVE_STATUS, REQUEST_STATUS, SHOP_COMPLETE_STATUS} from 'app/shared/constants/location-management-general.constants';
import { TRANSIT_LOCATION_TYPE_OPTIONS } from 'app/shared/constants/transit-location-type-options.constants';

@Injectable({
    providedIn: 'root'
})
export class OverviewPageSessionStorageService {
    objectName: string;

    constructor() { }

    setObjectName(objName: string): void {
        this.objectName = objName;
    }

    isObjectInSessionStorage(): boolean {
        return !!sessionStorage[this.objectName];
    }

    readFromSessionStorage() {
        return JSON.parse(sessionStorage.getItem(this.objectName));
    }

    writeToSessionStorage(objValue: any): void {
        objValue = JSON.stringify(objValue);
        sessionStorage.setItem(this.objectName, objValue);
    }

    updatePaginator(overviewTable: Table, requestParams: any): void {
        if (!overviewTable) {
            return;
        }
        overviewTable.rows = requestParams.size;
        overviewTable.first = requestParams.page * requestParams.size;
    }

    updateSorting(overviewTable: Table, requestParams: any): void {
        if (!overviewTable || !requestParams?.sort?.length) {
            return;
        }
        const appliedSort = requestParams.sort.find((s: string) => s.includes(','));
        const [sortField, sortOrder] = appliedSort.split(',');
        overviewTable.sortField = sortField;
        overviewTable.sortOrder = sortOrder === 'asc' ? 1 : -1;
    }

    updateFilters(
        allColumns: IGridColumn[],
        requestParams: any,
        filters: ILocationOverviewFilters | ICompanyOverviewFilters,
        module: string
    ) {
        const textFilterFields = allColumns.filter(col => col.filterType === 'text').map(col => col.filterField);
        for (const f of textFilterFields) {
            filters[f] = requestParams?.[f];
        }

        const multiselectFilterFields = allColumns.filter(col => col.filterType === 'multiselect').map(col => col.filterField);
        this.updateMultiselectFilters(multiselectFilterFields, requestParams, filters, module);

        const dateRangeFilterFields = allColumns.filter(col => col.filterType === 'dateRange').map(col => col.filterField);
        for (const f of dateRangeFilterFields) {
            if (requestParams?.[f]) {
                filters[f] = requestParams[f].map((date: string) => {
                    const [day, month, year] = date.split('/');
                    const mappedDate = [year, month, day].join('/');
                    return new Date(mappedDate);
                });
            }
        }

        const rangeFilterFields = allColumns?.filter(col => col?.filterType === 'range').map(col => col?.filterField);
        if (Array.isArray(rangeFilterFields)) {
            for (const f of rangeFilterFields) {
                filters[f] = requestParams?.[f];
            }
        }
    }

    private updateMultiselectFilters(
        multiselectFilterFields: string[],
        requestParams: any,
        filters: ILocationOverviewFilters | ICompanyOverviewFilters,
        module: string
    ): void {
        for (const f of multiselectFilterFields) {
            this.updateBasicMultiselectFilter(f, requestParams, filters);
            this.updateRequestStatusFilter(f, requestParams, filters, module);
            this.updateActiveStatusFilter(f, requestParams, filters, module);
            this.updateCompleteStatusFilter(f, requestParams, filters);
            this.updateLocationTypeFilter(f, requestParams, filters);
            this.updateCompanyTypeFilter(f, requestParams, filters);
            this.updateTransitLocationTypeFilter(f, requestParams, filters);
            this.updateIs24HoursFilter(f, requestParams, filters);
            this.updateLocationStatusFilter(f, requestParams, filters);
        }
    }

    private updateBasicMultiselectFilter(
        field: string,
        requestParams: any,
        filters: ILocationOverviewFilters | ICompanyOverviewFilters
    ): void {
        if (requestParams?.[`${field}Ids`]) {
            filters[field] = requestParams[`${field}Ids`]?.map((id: number) => ({ id }));
        }
    }

    private updateRequestStatusFilter(
        field: string,
        requestParams: any,
        filters: ILocationOverviewFilters | ICompanyOverviewFilters,
        module: string
    ): void {
        if (!this.isRequestStatusField(field) || !this.hasRequestStatuses(requestParams)) {
            return;
        }

        const allRequestStatuses = this.getRequestStatuses(module);
        if (!Array.isArray(allRequestStatuses) || allRequestStatuses.length === 0) {
            return;
        }

        const filterKey = module === 'location' ? 'requestStatus' : 'requestStatuses';
        filters[filterKey] = this.mapStatusesToObjects(allRequestStatuses, requestParams.requestStatuses);
    }

    private isRequestStatusField(field: string): boolean {
        return field === 'requestStatus' || field === 'requestStatuses';
    }

    private hasRequestStatuses(requestParams: any): boolean {
        return Object.keys(requestParams).length > 0 && !!requestParams?.requestStatuses;
    }

    private getRequestStatuses(module: string): string[] {
        return module === 'location'
            ? getValuesFromConstant(REQUEST_STATUS)
            : getValuesFromConstant(COMPANY_STATUS);
    }

    private updateActiveStatusFilter(
        field: string,
        requestParams: any,
        filters: ILocationOverviewFilters | ICompanyOverviewFilters,
        module: string
    ): void {
        if (!this.isActiveStatusField(field) || !requestParams.activeStatuses) {
            return;
        }

        const allActiveStatuses = getValuesFromConstant(ACTIVE_STATUS);
        const filterKey = module === 'location' ? 'activeStatus' : 'activeStatuses';
        filters[filterKey] = this.mapStatusesToObjects(allActiveStatuses, requestParams.activeStatuses);
    }

    private isActiveStatusField(field: string): boolean {
        return field === 'activeStatus' || field === 'activeStatuses';
    }

    private updateCompleteStatusFilter(
        field: string,
        requestParams: any,
        filters: ILocationOverviewFilters | ICompanyOverviewFilters
    ): void {
        if (field !== 'completeStatus' || !requestParams.completeStatuses) {
            return;
        }

        const allCompleteStatuses = getValuesFromConstant(SHOP_COMPLETE_STATUS);
        filters['completeStatus'] = this.mapStatusesToObjects(allCompleteStatuses, requestParams.completeStatuses);
    }

    private updateLocationTypeFilter(
        field: string,
        requestParams: any,
        filters: ILocationOverviewFilters | ICompanyOverviewFilters
    ): void {
        if (field !== 'locationType' || !requestParams.locationTypes) {
            return;
        }

        const allLocationTypes = getValuesFromConstant(LOCATION_TYPES);
        filters['locationType'] = this.mapStatusesToObjects(allLocationTypes, requestParams.locationTypes);
    }

    private updateCompanyTypeFilter(
        field: string,
        requestParams: any,
        filters: ILocationOverviewFilters | ICompanyOverviewFilters
    ): void {
        if (field !== 'companyType' || !requestParams.companyTypes) {
            return;
        }

        const allCompanyTypes = getValuesFromConstant(COMPANY_TYPES);
        filters['companyTypes'] = this.mapStatusesToObjects(allCompanyTypes, requestParams.companyTypes);
    }

    private updateTransitLocationTypeFilter(
        field: string,
        requestParams: any,
        filters: ILocationOverviewFilters | ICompanyOverviewFilters
    ): void {
        if (field !== 'type' || !requestParams.types) {
            return;
        }

        filters['type'] = TRANSIT_LOCATION_TYPE_OPTIONS.filter(
            typeObject => requestParams.types.includes(typeObject.name)
        );
    }

    private updateIs24HoursFilter(
        field: string,
        requestParams: any,
        filters: ILocationOverviewFilters | ICompanyOverviewFilters
    ): void {
        if (field !== 'is24HoursValue' || !requestParams.is24HoursValue) {
            return;
        }

        filters['is24HoursValue'] = IS_24_HOURS_OPTIONS.filter(
            binaryOption => requestParams.is24HoursValue.includes(binaryOption.value)
        );
    }

    private updateLocationStatusFilter(
        field: string,
        requestParams: any,
        filters: ILocationOverviewFilters | ICompanyOverviewFilters
    ): void {
        if (field !== 'locationStatus' || !requestParams.locationStatuses) {
            return;
        }

        const locationStatusOptions = Object.keys(LOCATION_STATUS).map(key => LOCATION_STATUS[key]);
        filters['locationStatus'] = this.mapStatusesToObjects(locationStatusOptions, requestParams.locationStatuses);
    }

    private mapStatusesToObjects(statuses: string[], selectedStatuses: string[]): any[] {
        return statuses
            .map((statusLabel: string, index: number) => ({
                id: index,
                label: statusLabel
            }))
            .filter(statusObject => selectedStatuses.includes(statusObject.label));
    }

    updateGlobalSearch(): string {
        const sessionStorageObject = this.readFromSessionStorage();
        return sessionStorageObject?.['query'];
    }

    clearObjectFromSessionStorage() {
        sessionStorage.removeItem(this.objectName);
    }
}
