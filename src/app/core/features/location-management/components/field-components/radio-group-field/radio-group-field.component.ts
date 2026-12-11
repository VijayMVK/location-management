import { Component, EventEmitter, inject, input, Output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatRadioModule } from '@angular/material/radio';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { OnFieldChangePayload } from 'app/core/features/location-management/models/location-management-output-payloads.model';
import { LocationManagementTrackByService } from '../../../services/location-management-track-by.service';

@Component({
	selector: 'app-radio-group-field',
	standalone: true,
	imports: [MatRadioModule, ReactiveFormsModule],
	templateUrl: './radio-group-field.component.html',
	styleUrl: './radio-group-field.component.scss',
})
export class RadioGroupFieldComponent {
	field = input<LocationAddEditFormField>();
	options = input<any[]>();

	@Output() fieldChange = new EventEmitter<OnFieldChangePayload>();

	locationManagementTrackByService = inject(LocationManagementTrackByService);

	get fc(): FormControl {
		return this.field()?.formControl as FormControl;
	}

	onRadioChange(field, eventValue): void {
		this.fieldChange.emit({ field, eventValue });
	}
}
