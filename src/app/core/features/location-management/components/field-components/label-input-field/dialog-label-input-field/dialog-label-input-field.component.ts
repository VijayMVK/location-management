import { Component, EventEmitter, Input, Output } from '@angular/core';
import { LabelInputFieldComponent } from '../label-input-field.component';
import { NgClass } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PlaceholderPipe } from 'app/shared/pipes/placeholder.pipe';
import { UnitSymbolPipe } from 'app/shared/pipes/unit-symbol.pipe';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { LocationHistoryClassPipe } from "../../../../../../../shared/pipes/location-history-class.pipe";
import { FieldLabelWithMandatoryStarPipe } from "../../../../../../../shared/pipes/field-label-with-mandatory-star.pipe";

@Component({
	selector: 'app-dialog-label-input-field',
	standalone: true,
	imports: [
    NgClass,
    MatFormFieldModule,
    MatButtonModule,
    MatInputModule,
    MatIconModule,
    MatTooltipModule,
    ReactiveFormsModule,
    //
    UnitSymbolPipe,
    PlaceholderPipe,
    LocationHistoryClassPipe,
    FieldLabelWithMandatoryStarPipe
],
	templateUrl: './dialog-label-input-field.component.html',
	styleUrl: './dialog-label-input-field.component.scss',
})
export class DialogLabelInputFieldComponent extends LabelInputFieldComponent {
	@Input() disableTotalOperationalSpace = false;

	@Output() openTotalOperationDialog = new EventEmitter<LocationAddEditFormField>();
}
