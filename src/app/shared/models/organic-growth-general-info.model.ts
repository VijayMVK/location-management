import { ITableRow } from 'app/shared/models/generic-table-row.model';
import { ReasonDirection } from 'app/shared/enums/organic-growth-reason-direction.enum';

export interface IOrganicGrowthGeneralInfo extends ITableRow {
    locationId?: number;
    organicGrowthId?: number;
    startDate?: Date;
    endDate?: Date;
    createdDate?: Date;
    createdBy?: string;
    updatedDate?: Date;
    updatedBy?: string;
    globalName?: string;
    locationType?: string;
    globalCode?: string;
    ogStatus?: string;
    hfmCode?: string;
    adjustmentReasonCode?: string;
    adjustmentReasonDescription?: string;
    ogComments?: string;
    localShopCode?: string;
    company?: string;
    cluster?: string;
    country?: string;
    lastModifiedDate?: Date;
    lastModifiedBy?: string;
    completion?: number;
    activeStatus?: string;
    localStoreName?: string;
    operation?: string;
    airport?: string;
    terminal?: string;
    period?: IPeriod;
    location?: ILocation;
    isInScope?: boolean;
    reason?: IReason;
    comments?: string;
    ogDiscrepancies?: IOgDiscrepancy[];
    userUpdated?: boolean;
    isIncluded?: boolean;
}

export interface IPeriod {
    id: number;
    period: number;
    startDate: string;
    cutOffDate: string;
    hardCutOffDate: string;
    status: string;
}

export interface ILocation {
    locationId: number;
    globalShopCode?: string;
    globalShopName?: string;
    localShopCode?: string;
    hfmCode?: string;
    locationStatus?: string;
    cluster?: string;
    country?: string;
    company?: string;
    airport?: string;
    operation?: string;
    terminal?: string;
}

export interface IReason {
    id: number;
    adjustmentReasonCode: string;
    adjustmentReasonDescription: string;
    direction: ReasonDirection;
    definition?: string;
}

export interface IPanel {
    id: number;
    mode: string;
}

export interface IRequestParameter {
    exportParams: IRequestParameter;
    gridHasRows?: boolean;
    period?: string;
    size?: number;
    filterType?: number;
    warnings?: boolean;
    showDiscrepancies?: boolean;
}

export interface IPopulationType {
    organicGrowths: IOrganicGrowths;
    dropdowns: IDropdowns;
}

export interface IOrganicGrowths {
    content: IOrganicGrowthGeneralInfo[];
    pageable: IPageable;
    totalElements: number;
    totalPages: number;
    last: boolean;
    size: number;
    number: number;
    first: boolean;
    sort: ISort;
    numberOfElements: number;
}

export interface IPageable {
    sort: ISort;
    offset: number;
    pageSize: number;
    pageNumber: number;
    paged: boolean;
    unpaged: boolean;
}

export interface ISort {
    sorted: boolean;
    unsorted: boolean;
}

export interface IDropdowns {
    ogScopes: string[];
    exclusionOptions: boolean[];
    adjustmentReasonCodes: string[];
    adjustmentReasonDescriptions: string[];
    locationStatuses: string[];
    ogStatuses: string[];
}

export interface IOgDiscrepancy {
    id: number;
    reason: IDiscrepancyReason;
    ogId: number;
}

export interface IDiscrepancyReason {
    id: number;
    message: string;
}
export interface IRequestID {
    id: number;
}
export interface ILocationIdParam {
    locationId: number;
}

export interface IPeriodIdParam {
    periodId: number;
}
export interface IRequestOrganicGrowth {
    id: number;
    isInScope: boolean;
    comments: string;
    reasonId: number;
    impactedLocationIds?: number[];
}

export interface IOrganicGrowthImpactedLocation {
    locationId: number;
    current: boolean;
    globalStoreCode: string;
    localStoreCode: string;
    locationDescription: string;
    terminal?: string;
    group?: string;
    company?: string;
    ogScope: boolean;
    adjustmentReason?: string;
    newOgScope: boolean;
    newAdjustmentReason: string;
}

export interface IOrganicGrowthImpactedLocationRow extends IOrganicGrowthImpactedLocation {
    included: boolean;
}

export interface IOrganicGrowthInclusionChange {
    locationId: number;
    included: boolean;
}

export interface IOrganicGrowthImpactedLocationsResponse {
    needsConfirmation: boolean;
    locations: IOrganicGrowthImpactedLocation[];
}

export interface IOrganicGrowthImpactedLocationsRequest {
    id: number;
    newAdjustmentReason?: number | '';
    newScope: boolean;
}

export interface OrganicGrowthPreSaveDialogData {
    locations: IOrganicGrowthImpactedLocation[];
}

export interface OrganicGrowthPreSaveDialogResult {
    action: 'confirm';
    impactedLocationIds: number[];
}

export interface OperationDialogData {
    row: IOrganicGrowthGeneralInfo;
    isIncludeAction: boolean;
}