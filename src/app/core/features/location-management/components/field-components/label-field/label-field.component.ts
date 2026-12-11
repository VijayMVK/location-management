import { DecimalPipe, NgTemplateOutlet } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CHANGED_FROM_SIZE_MODULE } from 'app/shared/constants/location-management-messages.constants';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { UnitSymbolPipe } from 'app/shared/pipes/unit-symbol.pipe';
import { FieldLabelWithMandatoryStarPipe } from '../../../../../../shared/pipes/field-label-with-mandatory-star.pipe';

@Component({
	selector: 'app-label-field',
	standalone: true,
	imports: [
		NgTemplateOutlet,
		UnitSymbolPipe,
		MatIconModule,
		MatTooltipModule,
		DecimalPipe,
		MatButtonModule,
		FieldLabelWithMandatoryStarPipe,
	],
	templateUrl: './label-field.component.html',
	styleUrl: './label-field.component.scss',
})
export class LabelFieldComponent {
	CHANGED_FROM_SIZE_MODULE = CHANGED_FROM_SIZE_MODULE;

	@Input() field: LocationAddEditFormField;
	@Input() fc: AbstractControl;
	@Input() unitOfMeasure: string;

	@Input() isMandatory: boolean;
	@Input() isOpenLocationSizeDisabled: boolean;

	@Output() openLocationSizeDataDialog = new EventEmitter<void>();
}
