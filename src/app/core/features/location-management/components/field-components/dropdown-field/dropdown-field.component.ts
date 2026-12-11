import { Component, EventEmitter, inject, Input, input, Output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
	OnClearFieldPayload,
	OnFieldBlurPayload,
	OnFieldChangePayload,
} from 'app/core/features/location-management/models/location-management-output-payloads.model';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { VariableInputTooltipPipe } from '../../../../../../shared/pipes/variable-input-tooltip.pipe';
import { LocationFormService } from '../../../services/location-form.service';
import { LocationManagementFormDataService } from '../../../services/location-management-form-data.service';
import { LocationManagementOptionsEditabilityService } from '../../../services/location-management-options-editability.service';

@Component({
	selector: 'app-dropdown-field',
	standalone: true,
	imports: [
		ReactiveFormsModule,
		MatFormFieldModule,
		MatSelectModule,
		MatButtonModule,
		MatIconModule,
		MatTooltipModule,
		VariableInputTooltipPipe,
	],
	templateUrl: './dropdown-field.component.html',
	styleUrl: './dropdown-field.component.scss',
})
export class DropdownFieldComponent {
	@Input() canSwitchInputType = false;
	@Input() isFieldDisabled: boolean;

	field = input.required<LocationAddEditFormField>();

	@Output() fieldChange = new EventEmitter<OnFieldChangePayload>();
	@Output() fieldBlur = new EventEmitter<OnFieldBlurPayload>();
	@Output() clearField = new EventEmitter<OnClearFieldPayload>();
	@Output() switchInputType = new EventEmitter();

	locationFormService = inject(LocationFormService);
	locationManagementFormDataService = inject(LocationManagementFormDataService);
	locationManagementOptionsEditabilityService = inject(LocationManagementOptionsEditabilityService);

	get fc(): FormControl {
		return this.field().formControl as FormControl;
	}

	isDropdownCloseButtonDisplayed(field: LocationAddEditFormField): boolean {
		const hasValue = !!field.formControl?.value;
		const isDisabled = this.isFieldDisabled;
		return hasValue && !isDisabled;
	}

	onSelectionChange(field: LocationAddEditFormField, eventValue: any): void {
		this.fieldChange.emit({ field, eventValue });
	}

	onOpenedChange(field: LocationAddEditFormField, isOpen: boolean): void {
		if (!isOpen) {
			this.fieldBlur.emit({ field, event: isOpen });
		}
	}

	onClearField(field: LocationAddEditFormField, event: MouseEvent): void {
		event.stopPropagation();
		this.clearField.emit({ field });
	}

	onSwitchField(event: MouseEvent): void {
		event.stopPropagation();
		this.switchInputType.emit();
	}
}
