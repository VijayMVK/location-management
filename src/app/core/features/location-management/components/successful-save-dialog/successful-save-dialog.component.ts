import { Component, OnInit, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose } from '@angular/material/dialog';
import { ISuccessFullSaveDialogData } from './successful-save-dialog.data';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { UserOptions } from 'app/shared/models/user-selection.model';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';

@Component({
    selector: 'jhi-successful-save-dialog',
    templateUrl: './successful-save-dialog.component.html',
    styleUrls: ['../../../../../location-management.scss'],
    standalone: true,
    imports: [MatDialogTitle, CdkScrollable, MatDialogContent, MatDialogActions, MatButton, MatDialogClose, FaIconComponent]
})
export class SuccessfulSaveDialogComponent implements OnInit {
    private readonly locationManagementPermissionsService = inject(LocationManagementPermissionsService);
    data = inject<ISuccessFullSaveDialogData>(MAT_DIALOG_DATA);

    isFormValid: boolean;
    action: string;
    readonly APPROVE_ACTION: string = 'Approve';
    readonly SUBMIT_FOR_APPROVAL_ACTION: string = 'Submit For Approval';


    constructor() {
        const data = this.data;

        this.isFormValid = data.isFormValid;
    }

    ngOnInit() {
        this.setAction();
    }

    private setAction(): void {
        if (this.isFormValid) {
            const mostPermissiveRoleAvailable: UserOptions = this.locationManagementPermissionsService.getMostPermissiveRoleAvailable();
            if ([USER_ROLE_TYPES.LOCATION_MANAGER, USER_ROLE_TYPES.LOCATION_SUPERVISOR].includes(mostPermissiveRoleAvailable?.value)) {
                this.action = this.APPROVE_ACTION;
            } else {
                this.action = this.SUBMIT_FOR_APPROVAL_ACTION;
            }
        }
    }
}
