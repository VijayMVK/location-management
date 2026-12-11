import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { HelperService } from 'app/core/services/helper.service';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { SOMETHING_WENT_WRONG_MESSAGE } from 'app/shared/constants/location-management-messages.constants';

@Injectable({
    providedIn: 'root'
})
export class LocationViewEditPageGuard {
    private readonly helperService = inject(HelperService);
    private readonly locationManagementPermissionsService = inject(LocationManagementPermissionsService);
    private readonly locationManagementAddEditService = inject(LocationManagementAddEditService);


    canActivate(next: ActivatedRouteSnapshot): Observable<boolean> {
        const id: number = next.params.id;
        const isEdit: boolean = next?.routeConfig?.path?.includes(RIGHT_PANEL_OPENING_MODS?.EDIT);

        const allowAccessObservable: Observable<boolean> = this.locationManagementAddEditService.getLocationDetails(id).pipe(
            map(resp => {
                const requestStatus: string = resp.requestStatus;
                const allowAccess: boolean = !this.locationManagementPermissionsService.isEditDisabled(requestStatus);
                return !isEdit || allowAccess;
            }), catchError(error => {
                this.helperService.triggerSnackBar(error?.error?.message ?? SOMETHING_WENT_WRONG_MESSAGE, 10, 'dismissable');
                return of(false);
            })
        );
        return allowAccessObservable;
    }
}
