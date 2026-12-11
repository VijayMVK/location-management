import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { OnFieldChangePayload } from 'app/core/features/location-management/models/location-management-output-payloads.model';
import { NgxMatIntlTelInputComponent } from 'ngx-mat-intl-tel-input';
import { LocationCharacteristicsAddEditFormField } from '../../../costants/location-management-form-sections/location-characteristics-section';

@Component({
	selector: 'app-phone-input-field',
	standalone: true,
	imports: [MatFormFieldModule, NgxMatIntlTelInputComponent, ReactiveFormsModule],
	templateUrl: './phone-input-field.component.html',
	styleUrl: './phone-input-field.component.scss',
})
export class PhoneInputFieldComponent {
	@ViewChild('phoneNumberInput') public phoneNumberInput: NgxMatIntlTelInputComponent;

	@Input() field: LocationCharacteristicsAddEditFormField;
	@Input() countryISO: string;

	@Output() fieldChange = new EventEmitter<OnFieldChangePayload>();

	get fc(): FormControl {
		return this.field?.formControl as FormControl;
	}

	getSelectedCountry(): any {
		let defaultCountry = {
			name: 'Switzerland (Schweiz)',
			iso2: 'ch',
			dialCode: '41',
			priority: 0,
			flagClass: 'CH',
		};

		if (!this.phoneNumberInput) {
			return;
		}
		const selectedCountry = this.phoneNumberInput.allCountries.find(country => {
			return country.iso2 === this.countryISO;
		});
		this.phoneNumberInput.selectedCountry = selectedCountry ?? defaultCountry;
	}
}
