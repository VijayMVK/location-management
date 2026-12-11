import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

@Component({
    selector: 'jhi-save-confirmation-dialog',
    templateUrl: './save-confirmation-dialog.component.html',
    styleUrls: ['./../../../location-size.scss'],
    standalone: true,
    imports: [FontAwesomeModule, MatDialogModule, MatButtonModule]
})
export class SaveConfirmationDialogComponent {}
