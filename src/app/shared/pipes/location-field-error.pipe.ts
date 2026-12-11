import { Pipe, PipeTransform, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';

@Pipe({
	name: 'locationFieldError',
	pure: false,
	standalone: true,
})
export class LocationFieldErrorPipe implements PipeTransform {
	private readonly locationFormService = inject(LocationFormService);

	transform(
		field: LocationAddEditFormField,
		errors: unknown,
		isEntityExistent: boolean,
		addEditForm: UntypedFormGroup,
		index?: number,
	): string | null {
		return this.locationFormService.getFieldError(field, errors, isEntityExistent, addEditForm, index);
	}
}
