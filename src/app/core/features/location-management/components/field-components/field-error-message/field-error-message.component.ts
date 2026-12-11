import { Component, inject, Input } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { IRowError } from 'app/shared/models/row-error.model';

import { LocationFieldErrorPipe } from '../../../../../../shared/pipes/location-field-error.pipe';
import { LocationManagementAddEditStoreService } from '../../location-management-add-edit/location-management-add-edit.store.service';
@Component({
	selector: 'app-field-error-message',
	standalone: true,
	templateUrl: './field-error-message.component.html',
	imports: [LocationFieldErrorPipe],
})
export class FieldErrorMessageComponent {
	@Input({ required: true }) field: LocationAddEditFormField;
	@Input({ required: true }) addEditForm: UntypedFormGroup;

	readonly store = inject(LocationManagementAddEditStoreService);

	// This is used by 'multiple-lines'
	@Input() index: number | undefined = undefined;
}
