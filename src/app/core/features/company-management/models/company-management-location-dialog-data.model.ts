import { ILocationGeneralInfo } from "app/shared/models/location-general-info.model";
import { ICompanyOverviewTableRow } from "app/core/features/company-management/models/company-general-info.model";

export interface ICompanyManagementLocationsDialogData {
    company: ICompanyOverviewTableRow,
    locations: ILocationGeneralInfo[]
}
