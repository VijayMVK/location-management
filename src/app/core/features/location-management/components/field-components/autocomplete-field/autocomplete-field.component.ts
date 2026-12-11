import { Component, Input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
	AUTOCOMPLETE_DEBOUNCE_TIME,
	BaseAutocompleteFieldDirective,
} from 'app/core/features/location-management/components/field-components/base-autocomplete-field.directive';
import { PreventUnwantedKeysDirective } from 'app/shared/directives/prevent-unwanted-keys.directive';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { DropdownOption } from 'app/shared/models/lookup.model';
import { PlaceholderPipe } from 'app/shared/pipes/placeholder.pipe';
import { debounceTime, Subject } from 'rxjs';

export type ChangeVariableInputFieldPayload = {
	fieldName: string;
	newVariableInputType: string;
};

@Component({
	selector: 'app-autocomplete-field',
	standalone: true,
	imports: [
		PlaceholderPipe,
		PreventUnwantedKeysDirective,
		//
		MatFormFieldModule,
		MatInputModule,
		MatAutocompleteModule,
		ReactiveFormsModule,
		//
		MatButtonModule,
		MatTooltipModule,
		MatIconModule,
	],
	templateUrl: './autocomplete-field.component.html',
	styleUrl: './autocomplete-field.component.scss',
})
export class AutocompleteFieldComponent extends BaseAutocompleteFieldDirective {
	@Input() options: DropdownOption[] = [];

	private readonly blurAfterSelect$ = new Subject<HTMLInputElement>();

	constructor() {
		super();
		this.blurAfterSelect$
			.pipe(debounceTime(AUTOCOMPLETE_DEBOUNCE_TIME), takeUntilDestroyed())
			.subscribe(autocompleteInputRef => autocompleteInputRef?.blur?.());
	}

	override onAutocompleteSelected(
		field: LocationAddEditFormField,
		autocompleteInputRef: HTMLInputElement,
		eventValue?: any,
	): void {
		if (field.updateOnBlur) this.blurAfterSelect$.next(autocompleteInputRef);

		this.debounceFieldChange.next({ field, eventValue });
	}
}
