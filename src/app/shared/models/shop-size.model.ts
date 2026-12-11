import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { IRowError } from 'app/shared/models/row-error.model';
import { ILocationDetails } from "./location-details.model";
import { UntypedFormGroup } from "@angular/forms";

export interface IShopSize {
    totalCommercialSpace?: number;
    totalCommercialSpaceSqf?: number;
    totalContractualSpace?: number;
    totalContractualSpaceSqf?: number;
    totalSqm?: number;
    totalSqmSqf?: number;
    /** Which unit was edited for commercial/operational space; null = unchanged pair. */
    totalCommercialSpaceEditedIn?: 'SQM' | 'SQF' | null;
    /** Which unit was edited for contractual space; null = unchanged pair. */
    totalContractualSpaceEditedIn?: 'SQM' | 'SQF' | null;
}

export interface ILocationOperationalSize {
    locationId?: number;
    totalOperationalSpace?: number;
    totalOperationalSpaceSqf?: number;
    effectiveDate?: string | Date;
    effectiveMonth?: string | Date;
    lastModifiedBy?: string;
    lastModifiedDate?: string | Date;
}

export interface ITotalOperationDialog {
    field?: LocationAddEditFormField,
    requestData?: ILocationDetails,
    addEditForm?: UntypedFormGroup,
    formErrors?: IRowError[],
    unitOfMeasure?: string,
    isLocationExistent?: boolean
}

export interface ITotalOperationDialogClosePayload {
    hasOperationalDataChanged: boolean;
    response: ILocationDetails;
    /** Active-unit display value from the dialog; parent applies the unit-aware dual write. */
    displayValue?: number;
}
