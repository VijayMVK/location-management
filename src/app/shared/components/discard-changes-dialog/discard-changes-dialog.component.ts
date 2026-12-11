import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

@Component({
    selector: 'jhi-discard-changes-dialog',
    templateUrl: './discard-changes-dialog.component.html',
    styles: [],
    standalone: true,
    imports: [MatDialogModule, MatButtonModule, FontAwesomeModule]
})
export class DiscardChangesDialogComponent {
}
