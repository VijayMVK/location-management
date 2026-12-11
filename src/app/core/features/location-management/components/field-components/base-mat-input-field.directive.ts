import { Directive, EventEmitter, Input, Output } from '@angular/core';
import { FormControl } from '@angular/forms';
import { HelperService } from 'app/core/services/helper.service';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';

/**
 * Base directive that owns the shared input/output contract and helper
 * references common to all MatInput-based field components.
 *
 * Extend this directive instead of duplicating `field`, `fc`,
 * `HelperService`, and the four core output emitters in every field component.
 */
@Directive()
export abstract class BaseMatInputFieldDirective {
	HelperService = HelperService;

	@Input() field: LocationAddEditFormField;

	@Output() removeZero = new EventEmitter<FocusEvent>();
	@Output() fieldBlur = new EventEmitter<FocusEvent>();
	@Output() fieldChange = new EventEmitter<KeyboardEvent>();
	@Output() fieldPaste = new EventEmitter<ClipboardEvent>();

	get fc(): FormControl {
		return this.field?.formControl as FormControl;
	}
}
