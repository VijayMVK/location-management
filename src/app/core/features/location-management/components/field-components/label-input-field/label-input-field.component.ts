import { NgClass } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { PlaceholderPipe } from 'app/shared/pipes/placeholder.pipe';
import { UnitSymbolPipe } from 'app/shared/pipes/unit-symbol.pipe';
import { FieldLabelWithMandatoryStarPipe } from '../../../../../../shared/pipes/field-label-with-mandatory-star.pipe';
import { LocationHistoryClassPipe } from '../../../../../../shared/pipes/location-history-class.pipe';
import { BaseMatInputFieldDirective } from '../base-mat-input-field.directive';

@Component({
	selector: 'app-label-input-field',
	standalone: true,
	imports: [
		NgClass,
		MatFormFieldModule,
		MatInputModule,
		MatIconModule,
		MatTooltipModule,
		ReactiveFormsModule,
		//
		UnitSymbolPipe,
		PlaceholderPipe,
		LocationHistoryClassPipe,
		FieldLabelWithMandatoryStarPipe,
	],
	templateUrl: './label-input-field.component.html',
	styleUrl: './label-input-field.component.scss',
})
export class LabelInputFieldComponent extends BaseMatInputFieldDirective implements OnInit {
	@Input() unitOfMeasure: string;

	@Input() isHistoryVisible: boolean;
	@Input() isMandatory: boolean;

	@Output() openHistoryPopUp = new EventEmitter<LocationAddEditFormField>();

	step!: string;

	ngOnInit(): void {
		if (this.field.numberOfDigits) this.step = (1 / Math.pow(10, this.field.numberOfDigits)).toString();
	}

	onFieldChange(event: Event): void {
		this.fieldChange.emit(event as KeyboardEvent);
	}
}
