import { Component } from '@angular/core';
import { MatDialogTitle, MatDialogClose, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { MatButton } from '@angular/material/button';

@Component({
    selector: 'jhi-company-status-warning-dialog',
    templateUrl: './company-status-warning-dialog.component.html',
    styleUrls: ['../../../../../location-management.scss'],
    standalone: true,
    imports: [MatDialogTitle, FaIconComponent, MatDialogClose, CdkScrollable, MatDialogContent, MatDialogActions, MatButton]
})
export class CompanyStatusWarningDialogComponent {
}
