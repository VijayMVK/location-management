import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

@Component({
  selector: 'app-transit-locations-edit-description-dialog',
  standalone: true,
  imports: [FontAwesomeModule, MatDialogModule, MatButtonModule],
  templateUrl: './transit-locations-edit-description-dialog.component.html',
  styleUrls: ['./transit-locations-edit-description-dialog.component.scss']
})
export class TransitLocationsEditDescriptionDialogComponent {

}
