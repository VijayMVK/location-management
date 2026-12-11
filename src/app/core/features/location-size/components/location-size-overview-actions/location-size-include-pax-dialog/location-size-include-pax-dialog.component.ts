import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

@Component({
    selector: 'jhi-location-size-include-pax-dialog',
    templateUrl: './location-size-include-pax-dialog.component.html',
    styleUrls: ['./../../../location-size.scss'],
    standalone: true,
    imports: [MatButtonModule, MatDialogModule, FontAwesomeModule]
})
export class LocationSizeIncludePaxDialogComponent {
}
