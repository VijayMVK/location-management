import { ICompany } from 'app/shared/models/company.model';
import { IManagementCountry } from 'app/shared/models/country.model';
import { ReportStatus } from 'app/core/features/self-service-reporting/enums/report-status.enum';

export interface IDownloadableReportsRow {
    id?: number;
    code?: string;
    name?: string;
    country?: IManagementCountry;
    companies?: ICompany[];
    type?: any;
    status?: ReportStatus;
}
