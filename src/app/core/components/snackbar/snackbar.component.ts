import { Component, inject } from '@angular/core';
import { MatSnackBarRef, MAT_SNACK_BAR_DATA } from '@angular/material/snack-bar';
import { SnackbarService } from 'app/core/services/snackbar.service';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatButton } from '@angular/material/button';


@Component({
    selector: 'jhi-snackbar.messages',
    templateUrl: './snackbar.component.html',
    standalone: true,
    imports: [FaIconComponent, MatButton]
})
export class SnackbarMessagesComponent {
    _snackbarService = inject(SnackbarService);
    private readonly _snackRef = inject<MatSnackBarRef<SnackbarMessagesComponent>>(MatSnackBarRef);
    data = inject(MAT_SNACK_BAR_DATA);

    messageType: string;

    constructor() {
        this.messageType = this.data.type;
    }

    close(): void {
        this._snackRef.dismiss();
    }
}
