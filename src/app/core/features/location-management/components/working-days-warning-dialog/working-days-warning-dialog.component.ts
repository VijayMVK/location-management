import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

@Component({
  selector: 'app-working-days-warning-dialog',
  standalone: true,
  imports: [FontAwesomeModule, MatDialogModule, MatButtonModule],
  templateUrl: './working-days-warning-dialog.component.html',
  styleUrl: './working-days-warning-dialog.component.scss'
})
export class WorkingDaysWarningDialogComponent {
  message = 'The Location status is now Opened, please review the working schedule.';
}
