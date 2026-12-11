export interface IHeaderAction {
    action: string,
    status: string
}
export interface IOrganicGrowthPeriod {
    id: number;
    period: number;
    startDate?: string;
    cutOffDate?: string;
    hardCutOffDate?: string;
    status?: string;
}

export interface IOrganicGrowthStatusParameter {
    periodId: number;
    status: string;
}

export interface IOrganicGrowthWarningsParameter {
    periodId: number;
    ids?: number[];
}

export interface IOrganicGrowthSalesVariation {
    locationId: number;
    period: number;
    cmSales: number;
    pmSales: number;
    lySales: number;
    pmVariation: number;
    lyVariation: number;
    cmCurrency: string;
    pmCurrency: string;
    lyCurrency: string;
}

export interface IOrganicGrowthReviewData {
    month: string;
    sale: number;
    currency: string;
    variation: number | string;
}

export interface IOrganicGrowthHistoryData {
    ogId: number;
    selectedField: string;
    label: string;
    history: IOrganicGrowthHistory[];
}

export interface IOrganicGrowthHistoryParameter {
    ogId: number;
    fieldName: string;
}

export interface IOrganicGrowthHistory {
    id: number;
    lastUpdatedBy: string;
    historyField: IOrganicGrowthHistoryField;
    lastUpdatedDate: string;
}

export interface IOrganicGrowthHistoryField {
    type: string;
    history: string;
}
