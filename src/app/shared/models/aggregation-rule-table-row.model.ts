export interface IAggregationRuleTableRow {
    id?: number;
    operation?: string;
    terminalDescription?: string;
    terminalSalesType?: string;
    terminalPassengerType?: string;
    taxationType?: string;
    mainGlobalShop?: string;
    mainLocalShop?: string;
    includeInAggregation?: boolean;
}
