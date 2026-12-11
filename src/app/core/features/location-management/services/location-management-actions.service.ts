import { Injectable, inject } from '@angular/core';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { REQUEST_STATUS } from 'app/shared/constants/location-management-general.constants';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import {
    REQUEST_STATUSES_APPROVE_VISIBLE,
    REQUEST_STATUSES_OTHER_ACTIONS_VISIBLE,
    REQUEST_STATUSES_SAVE_VISIBLE,
    REQUEST_STATUSES_SUBMIT_FOR_APPROVAL_VISIBLE
} from 'app/shared/constants/location-management-actions.constants';

@Injectable()
export class LocationManagementActionsService {
    private readonly locationManagementPermissionsService = inject(LocationManagementPermissionsService);


    isSaveVisible(requestData: ILocationDetails): boolean {
        return this.isRequestStatusEmpty(requestData) || REQUEST_STATUSES_SAVE_VISIBLE.includes(requestData.requestStatus);
    }

    isSubmitForApprovalVisible(requestData: ILocationDetails): boolean {
        const isContributorAtMost = this.locationManagementPermissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.LOCATION_CONTRIBUTOR;
        return (
            (this.isRequestStatusEmpty(requestData) || REQUEST_STATUSES_SUBMIT_FOR_APPROVAL_VISIBLE.includes(requestData.requestStatus)) &&
            isContributorAtMost
        );
    }

    isApproveVisible(requestData: ILocationDetails): boolean {
        const isManagerAtMost = this.locationManagementPermissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.LOCATION_MANAGER;
        const isSupervisorAtMost = this.locationManagementPermissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.LOCATION_SUPERVISOR;
        return (
            (this.isRequestStatusEmpty(requestData) || REQUEST_STATUSES_APPROVE_VISIBLE.includes(requestData.requestStatus)) &&
            (isManagerAtMost || isSupervisorAtMost)
        );
    }

    isOtherActionsVisible(requestData: ILocationDetails): boolean {
        return REQUEST_STATUSES_OTHER_ACTIONS_VISIBLE.includes(requestData.requestStatus);
    }

    shouldLeavePageAfterSave(requestData: ILocationDetails): boolean {
        return (
            requestData.requestStatus === REQUEST_STATUS.SUBMITTED ||
            this.locationManagementPermissionsService.isContributorOnNewPendingApproval(requestData.requestStatus)
        );
    }

    isRequestStatusEmpty(requestData: ILocationDetails): boolean {
        return !requestData.requestStatus;
    }
}
