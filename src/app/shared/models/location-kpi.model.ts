export interface ILocationKPI {
    totalLocations?: number;
    submittedRequests?: number;
    draftRequests?: number;
    pendingApproval?: number;
    expiredRequests?: number;
    locationsWithSizeWarnings?: number;
}

export class LocationKPI implements ILocationKPI {
    constructor(
        public totalLocations?: number,
        public submittedRequests?: number,
        public draftRequests?: number,
        public pendingApproval?: number,
        public expiredRequests?: number,
        public locationsWithSizeWarnings?: number
    ) {
        this.totalLocations = totalLocations || 0;
        this.submittedRequests = submittedRequests || 0;
        this.draftRequests = draftRequests || 0;
        this.pendingApproval = pendingApproval || 0;
        this.expiredRequests = expiredRequests || 0;
        this.locationsWithSizeWarnings = locationsWithSizeWarnings || 0;
    }
}
