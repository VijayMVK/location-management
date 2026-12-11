import { Component, EventEmitter, Input, input, Output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import {
	OnClearFieldPayload,
	OnFieldChangePayload,
} from 'app/core/features/location-management/models/location-management-output-payloads.model';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';

@Component({
	selector: 'app-date-field',
	standalone: true,
	imports: [
		MatInputModule,
		MatButtonModule,
		MatFormFieldModule,
		MatDatepickerModule,
		ReactiveFormsModule,
		MatIconModule,
	],
	templateUrl: './date-field.component.html',
	styleUrl: './date-field.component.scss',
})
export class DateFieldComponent {
	field = input<LocationAddEditFormField>();
	isDisabled = input<boolean>(false);

	@Input() matDatepickerFilter: (date: Date | null) => boolean;

	@Output() fieldChange = new EventEmitter<OnFieldChangePayload>();
	@Output() clearField = new EventEmitter<OnClearFieldPayload>();

	get fc(): FormControl {
		return this.field()?.formControl as FormControl;
	}

	onDateChange(field, eventValue): void {
		this.fieldChange.emit({ field, eventValue });
	}

	onClearField(field): void {
		this.clearField.emit({ field });
	}
}
