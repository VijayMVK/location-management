import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { LocationSizeOverviewComponent } from 'app/core/features/location-size/components/location-size-overview.component';
import { DiscardChangesDialogComponent } from 'app/shared/components/discard-changes-dialog/discard-changes-dialog.component';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { blurActiveElement } from 'app/shared/utils/focus.util';

@Injectable({
    providedIn: 'root'
})
export class LocationSizeOverviewPageGuard  {
    canDeactivate(
        component: LocationSizeOverviewComponent,
        currentRoute: ActivatedRouteSnapshot,
        currentState: RouterStateSnapshot,
        nextState?: RouterStateSnapshot
    ): Promise<boolean> | boolean {
        if (
            !component.location ||
            component.openingMode !== RIGHT_PANEL_OPENING_MODS.EDIT ||
            !component.period ||
            nextState.url === '/login'
        ) {
            return true;
        }

        blurActiveElement();
        const canLeavePage: Observable<boolean> = component.dialog
            .open(DiscardChangesDialogComponent, {
                width: component.dialogWidth,
                autoFocus: false,
                restoreFocus: false
            })
            .afterClosed();

        return new Promise(resolve => {
            canLeavePage.pipe().subscribe((confirmLeavingPage: boolean) => {
                if (confirmLeavingPage) {
                    component.deactivateLock();
                }
                resolve(confirmLeavingPage);
            });
        });
    }
}
