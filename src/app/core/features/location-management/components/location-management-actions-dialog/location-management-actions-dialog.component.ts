import { Component, OnInit, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose } from '@angular/material/dialog';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { MatFormField } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { CdkTextareaAutosize } from '@angular/cdk/text-field';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { TitleCasePipe } from '@angular/common';
import { LocationActionNamePipe } from 'app/shared/pipes/location-action-name.pipe';

@Component({
    selector: 'jhi-location-management-actions-dialog',
    templateUrl: './location-management-actions-dialog.component.html',
    styleUrls: [],
    standalone: true,
    imports: [MatDialogTitle, CdkScrollable, MatDialogContent, MatFormField, MatInput, CdkTextareaAutosize, FormsModule, MatDialogActions, MatButton, MatDialogClose, FaIconComponent, TitleCasePipe, LocationActionNamePipe]
})
export class LocationManagementActionsDialogComponent implements OnInit {
    data = inject(MAT_DIALOG_DATA);

    actionType: string;
    reason: string;

    ngOnInit() {
        this.actionType = this.data.actionType;
    }

    isSubmitDisabled(): boolean {
        return !this.reason?.trim();
    }
}
