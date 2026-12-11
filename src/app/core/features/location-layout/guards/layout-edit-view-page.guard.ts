import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { REQUEST_STATUS } from 'app/shared/constants/location-management-general.constants';
import { HelperService } from 'app/core/services/helper.service';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';

export const layoutEditViewPageGuard: CanActivateFn = (next: ActivatedRouteSnapshot) => {
    const locationManagementAddEditService = inject(LocationManagementAddEditService);
    const helperService = inject(HelperService);

    const id: number = next.params.id;

    return firstValueFrom(locationManagementAddEditService.getLocationDetails(id))
        .then(resp => {
            const requestStatus: string = resp.requestStatus;
            const allowAccess: boolean = requestStatus === REQUEST_STATUS.SUBMITTED;
            if (!allowAccess) {
                helperService.triggerSnackBar('This location is not available for layout actions.', 5, 'dismissable');
            }
            return allowAccess;
        })
        .catch(() => {
            helperService.triggerSnackBar('Location does not exist.', 5, 'dismissable');
            return false;
        });
};
