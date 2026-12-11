import { Pipe, PipeTransform } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { IRowError } from 'app/shared/models/row-error.model';

@Pipe({
	name: 'hasLocationCellError',
	pure: true,
	standalone: true,
})
export class HasLocationCellErrorPipe implements PipeTransform {
	transform(
		field: LocationAddEditFormField,
		errors: IRowError[],
		addEditForm: UntypedFormGroup,
		index?: number,
	): boolean {
		return LocationFormService.hasErrorOnCell(field, errors, addEditForm, index);
	}
}
