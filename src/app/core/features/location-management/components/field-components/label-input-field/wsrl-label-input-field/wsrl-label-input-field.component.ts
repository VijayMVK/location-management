import { NgClass } from '@angular/common';
import { Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PlaceholderPipe } from 'app/shared/pipes/placeholder.pipe';
import { LabelInputFieldComponent } from '../label-input-field.component';
import { FieldLabelWithMandatoryStarPipe } from "../../../../../../../shared/pipes/field-label-with-mandatory-star.pipe";

@Component({
	selector: 'app-wsrl-label-input-field',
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
    PlaceholderPipe,
    FieldLabelWithMandatoryStarPipe
],
	templateUrl: './wsrl-label-input-field.component.html',
	styleUrl: './wsrl-label-input-field.component.scss',
})
export class WsrlLabelInputFieldComponent extends LabelInputFieldComponent {}
