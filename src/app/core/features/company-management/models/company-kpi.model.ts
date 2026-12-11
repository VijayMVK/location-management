export interface ICompanyKPI {
    totalCompanies?: number;
    approvedRequests?: number;
    draftRequests?: number;
    pendingApprovalRequests?: number;
}

export class CompanyKPI implements ICompanyKPI {
    constructor(
        public totalCompanies?: number,
        public approvedRequests?: number,
        public draftRequests?: number,
        public pendingApprovalRequests?: number
    ) {
        this.totalCompanies = totalCompanies || 0;
        this.approvedRequests = approvedRequests || 0;
        this.draftRequests = draftRequests || 0;
        this.pendingApprovalRequests = pendingApprovalRequests || 0;
    }
}
