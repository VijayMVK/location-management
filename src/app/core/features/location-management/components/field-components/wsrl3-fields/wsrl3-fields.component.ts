import { NgClass } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
	OnFieldBlurPayload,
	OnFieldPastePayload,
	OnSubFieldChangePayload,
} from 'app/core/features/location-management/models/location-management-output-payloads.model';
import { DisplayWsrl3FieldsPipe } from 'app/shared/pipes/display-wsrl3-fields.pipe';
import { HasLocationCellErrorPipe } from '../../../../../../shared/pipes/has-location-cell-error.pipe';
import { LocationFieldTooltipPipe } from '../../../../../../shared/pipes/location-field-tooltip.pipe';
import { LocationReportingAttributesAddEditFormField } from '../../../costants/location-management-form-sections/location-reporting-attributes-section';
import { LocationFormService } from '../../../services/location-form.service';
import { LocationManagementTrackByService } from '../../../services/location-management-track-by.service';
import { LocationManagementVisibilityService } from '../../../services/location-management-visibility.service';
import { LocationManagementAddEditStoreService } from '../../location-management-add-edit/location-management-add-edit.store.service';
import { FieldErrorMessageComponent } from '../field-error-message/field-error-message.component';
import { WsrlLabelInputFieldComponent } from '../label-input-field/wsrl-label-input-field/wsrl-label-input-field.component';

@Component({
	selector: 'app-wsrl3-fields',
	standalone: true,
	imports: [
		NgClass,
		MatTooltipModule,
		//
		WsrlLabelInputFieldComponent,
		DisplayWsrl3FieldsPipe,
		FieldErrorMessageComponent,
		HasLocationCellErrorPipe,
		LocationFieldTooltipPipe,
	],
	templateUrl: './wsrl3-fields.component.html',
	styleUrl: './wsrl3-fields.component.scss',
})
export class Wsrl3FieldsComponent {
	@Input() field: LocationReportingAttributesAddEditFormField;
	@Input() unitOfMeasure: string;
	@Input() addEditForm: UntypedFormGroup;

	@Input() isFieldDisabled: (field) => boolean;

	@Output() subFieldChange = new EventEmitter<OnSubFieldChangePayload>();
	@Output() fieldChange = new EventEmitter<OnSubFieldChangePayload>();
	@Output() fieldBlur = new EventEmitter<OnFieldBlurPayload>();
	@Output() fieldPaste = new EventEmitter<OnFieldPastePayload>();

	readonly store = inject(LocationManagementAddEditStoreService);
	readonly locationFormService = inject(LocationFormService);
	readonly locationManagementTrackByService = inject(LocationManagementTrackByService);
	readonly locationManagementVisibilityService = inject(LocationManagementVisibilityService);

	removeZero($event: any, field: LocationReportingAttributesAddEditFormField, subfield): void {
		if (field?.readonly || subfield?.readonly) {
			return;
		}
		LocationFormService.filterZeros($event, this.addEditForm, field, subfield);
	}
}
