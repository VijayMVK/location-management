import { NgClass } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
	OnFieldBlurPayload,
	OnFieldPastePayload,
	OnOpenHistoryPopUpPayload,
	OnRemoveZeroPayload,
	OnSubFieldChangePayload,
} from 'app/core/features/location-management/models/location-management-output-payloads.model';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { HasLocationCellErrorPipe } from '../../../../../../shared/pipes/has-location-cell-error.pipe';
import { LocationFieldTooltipPipe } from '../../../../../../shared/pipes/location-field-tooltip.pipe';
import { LocationFormService } from '../../../services/location-form.service';
import { LocationManagementTrackByService } from '../../../services/location-management-track-by.service';
import { LocationManagementAddEditStoreService } from '../../location-management-add-edit/location-management-add-edit.store.service';
import { FieldErrorMessageComponent } from '../field-error-message/field-error-message.component';
import { LabelInputFieldComponent } from '../label-input-field/label-input-field.component';

@Component({
	selector: 'app-gps-information-field',
	standalone: true,
	imports: [
		NgClass,
		MatTooltipModule,
		//
		LabelInputFieldComponent,
		FieldErrorMessageComponent,
		HasLocationCellErrorPipe,
		LocationFieldTooltipPipe,
	],
	templateUrl: './gps-information-field.component.html',
	styleUrl: './gps-information-field.component.scss',
})
export class GpsInformationFieldComponent {
	@Input() field: LocationAddEditFormField;
	@Input() unitOfMeasure: string;
	@Input() addEditForm: UntypedFormGroup;

	@Input() isFieldDisabled: (field: LocationAddEditFormField) => boolean;

	@Output() openHistoryPopUp = new EventEmitter<OnOpenHistoryPopUpPayload>();

	@Output() removeZero = new EventEmitter<OnRemoveZeroPayload>();
	@Output() fieldBlur = new EventEmitter<OnFieldBlurPayload>();
	@Output() fieldChange = new EventEmitter<OnSubFieldChangePayload>();
	@Output() fieldPaste = new EventEmitter<OnFieldPastePayload>();

	readonly store = inject(LocationManagementAddEditStoreService);
	readonly locationFormService = inject(LocationFormService);
	readonly locationManagementTrackByService = inject(LocationManagementTrackByService);
}
