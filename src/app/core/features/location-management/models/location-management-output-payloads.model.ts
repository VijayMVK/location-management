import { AbstractControl } from '@angular/forms';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';

/** Emitted when a field's value changes (standard inputs: text, dropdown, autocomplete, date, radio, phone). */
export type OnFieldChangePayload = {
	field: LocationAddEditFormField;
	eventValue: any;
	index?: number;
};

/** Emitted when a composite sub-field's value changes (shop-size, GPS, WSRL3 fields). */
export type OnSubFieldChangePayload = {
	event: any;
	subfield?: LocationAddEditFormField;
};

/** Emitted when a field loses focus. */
export type OnFieldBlurPayload = {
	event: any;
	field: LocationAddEditFormField;
};

/** Emitted when content is pasted into a field. */
export type OnFieldPastePayload = {
	event: any;
	subfield?: LocationAddEditFormField;
	fieldValue?: any;
	field?: LocationAddEditFormField;
};

/** Emitted when a field is cleared. */
export type OnClearFieldPayload = {
	field: LocationAddEditFormField;
	event?: any;
};

/** Emitted when a numeric input should remove a leading zero. */
export type OnRemoveZeroPayload = {
	event: any;
	subfield?: LocationAddEditFormField;
	field?: LocationAddEditFormField;
};

/** Emitted when an autocomplete triggers a search. */
export type OnAutocompleteSearchPayload = {
	field: LocationAddEditFormField;
	event: any;
};
export type OnAutocompleteSearchCheck = {
	field: LocationAddEditFormField;
	event: any;
	fcValue: any;
};

/** Emitted when a field's history pop-up is opened. Payload is the field definition. */
export type OnOpenHistoryPopUpPayload = LocationAddEditFormField;

/** Emitted when a keypress would exceed the field's maximum character size. */
export type OnPreventTypingOverMaxSizePayload = KeyboardEvent;
