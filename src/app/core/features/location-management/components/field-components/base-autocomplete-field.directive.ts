import { Directive, EventEmitter, inject, Input, input, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import {
	OnAutocompleteSearchCheck,
	OnAutocompleteSearchPayload,
	OnClearFieldPayload,
	OnFieldChangePayload,
} from 'app/core/features/location-management/models/location-management-output-payloads.model';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { LocationFormService } from '../../services/location-form.service';
import { LocationManagementFormDataService } from '../../services/location-management-form-data.service';
import { LocationManagementTrackByService } from '../../services/location-management-track-by.service';

export const AUTOCOMPLETE_DEBOUNCE_TIME = 180;

@Directive()
export abstract class BaseAutocompleteFieldDirective {
	@Input() isFieldDisabled: (field: LocationAddEditFormField) => boolean;

	field = input.required<LocationAddEditFormField>();

	@Output() fieldChange = new EventEmitter<OnFieldChangePayload>();
	@Output() clearField = new EventEmitter<OnClearFieldPayload>();
	@Output() autocompleteSearch = new EventEmitter<OnAutocompleteSearchPayload>();

	get fc(): FormControl {
		return this.field()?.formControl as FormControl;
	}

	readonly locationFormService = inject(LocationFormService);
	readonly locationManagementTrackByService = inject(LocationManagementTrackByService);
	readonly locationManagementFormDataService = inject(LocationManagementFormDataService);

	protected readonly debounceFieldChange = new Subject<OnFieldChangePayload>();
	protected readonly debounceClearField = new Subject<OnClearFieldPayload>();
	private readonly searchWithDelay$ = new Subject<OnAutocompleteSearchCheck>();

	constructor() {
		this.searchWithDelay$
			.pipe(
				debounceTime(AUTOCOMPLETE_DEBOUNCE_TIME),
				distinctUntilChanged((prev, curr) => this.isSearchEqual(prev, curr)),
				takeUntilDestroyed(),
			)
			.subscribe(payload => this.autocompleteSearch.emit(payload));

		this.debounceFieldChange
			.pipe(takeUntilDestroyed(), debounceTime(AUTOCOMPLETE_DEBOUNCE_TIME))
			.subscribe(payload => this.fieldChange.emit(payload));

		this.debounceClearField
			.pipe(takeUntilDestroyed(), debounceTime(AUTOCOMPLETE_DEBOUNCE_TIME))
			.subscribe(payload => this.clearField.emit(payload));
	}

	onAutocompleteSelected(field: LocationAddEditFormField, eventValue: any): void {
		this.debounceFieldChange.next({ field, eventValue });
	}

	onClearField(field: LocationAddEditFormField, event?: any): void {
		this.debounceClearField.next({ field, event });
	}

	onAutocompleteBlur(field: LocationAddEditFormField, event: any, fieldValue: any): void {
		if (event?.relatedTarget?.nodeName === 'MAT-OPTION') {
			return;
		}

		if (
			fieldValue &&
			field.hasStringOptions &&
			!this.locationManagementFormDataService[field.options].includes(fieldValue)
		) {
			this.clearField.emit({ field });
		}

		if (typeof fieldValue === 'string' && !field.hasStringOptions) {
			this.clearField.emit({ field });
		}
	}

	onAutocompleteFocus(field: LocationAddEditFormField, event: any): void {
		if (this.isFieldDisabled(field)) {
			return;
		}
		this.autocompleteSearch.emit({ field, event });
	}

	onAutocompleteSearch(field: LocationAddEditFormField, event: any): void {
		if (this.isFieldDisabled(field)) {
			return;
		}

		const fcValue = this.fc?.value;
		this.searchWithDelay$.next({ field, event, fcValue });
	}

	shouldDisplayClose(field: LocationAddEditFormField): boolean {
		return this.fieldHasValue(field) && !this.isFieldDisabled(field);
	}

	private fieldHasValue(field: LocationAddEditFormField): boolean {
		const value = field.formControl?.value;
		if (!value) {
			return false;
		}
		if (typeof value === 'string') {
			return !!field.hasStringOptions;
		}
		// Lookup-style options may expose id and/or code (e.g. Shop Grade Not Applicable).
		return !!(value.id || value.code || value.label);
	}

	private isSearchEqual(prev: OnAutocompleteSearchCheck, curr: OnAutocompleteSearchCheck): boolean {
		return prev.field?.formControlName === curr.field?.formControlName && prev.fcValue === curr.fcValue;
	}
}
