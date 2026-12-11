import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

@Component({
  selector: 'app-company-open-locations-warning-dialog',
  templateUrl: './company-open-locations-warning-dialog.component.html',
  styleUrls: ['./../../company-management.scss'],
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, FontAwesomeModule]
})
export class CompanyOpenLocationsWarningDialogComponent {
}
