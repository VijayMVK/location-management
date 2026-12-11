import { Component, OnInit, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

@Component({
    selector: 'lock-dialog',
    templateUrl: './lock-dialog.component.html',
    styleUrls: ['../../../location-management.scss'],
    standalone: true,
    imports: [FontAwesomeModule, MatDialogModule, MatButtonModule]
})
export class LockDialog implements OnInit {
    data = inject(MAT_DIALOG_DATA);

    message: string;

    ngOnInit() {
        this.message = this.data.message;
    }
}
