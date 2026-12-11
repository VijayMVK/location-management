import { Component, OnInit, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogTitle, MatDialogClose, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';

@Component({
    selector: 'jhi-location-management-reasons-dialog',
    templateUrl: './location-management-reasons-dialog.component.html',
    styleUrls: ['../../../../../location-management.scss'],
    standalone: true,
    imports: [MatDialogTitle, MatDialogClose, CdkScrollable, MatDialogContent, MatDialogActions, MatButton, FaIconComponent]
})
export class LocationManagementReasonsDialogComponent implements OnInit {
    data = inject(MAT_DIALOG_DATA);

    reasonsList: any[];

    ngOnInit() {
        this.reasonsList = this.data.reasonsList;
    }
}
