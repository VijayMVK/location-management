import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { OperationDialogData } from 'app/shared/models/organic-growth-general-info.model';

@Component({
    selector: 'jhi-operation-confirmation-dialog',
    templateUrl: './operation-confirmation-dialog.component.html',
    styleUrls: ['../../organic-growth.scss'],
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatCheckboxModule,
        MatButtonModule,
        FontAwesomeModule
    ]
})
export class OperationConfirmationDialogComponent {
    private readonly fb = inject(FormBuilder);
    data = inject<OperationDialogData>(MAT_DIALOG_DATA);

    form: FormGroup;

    constructor() {
        this.form = this.fb.group({
            confirm: [false, Validators.requiredTrue]
        });
    }
}