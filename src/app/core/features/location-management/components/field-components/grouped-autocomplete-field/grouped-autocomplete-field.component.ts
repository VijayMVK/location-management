import { Component } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BaseAutocompleteFieldDirective } from 'app/core/features/location-management/components/field-components/base-autocomplete-field.directive';
import { PreventUnwantedKeysDirective } from 'app/shared/directives/prevent-unwanted-keys.directive';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { IOptionGroup } from 'app/shared/models/option-group.model';
import { PlaceholderPipe } from 'app/shared/pipes/placeholder.pipe';

@Component({
	selector: 'app-grouped-autocomplete-field',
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
	templateUrl: './grouped-autocomplete-field.component.html',
	styleUrl: '../autocomplete-field/autocomplete-field.component.scss',
})
export class GroupedAutocompleteFieldComponent extends BaseAutocompleteFieldDirective {

    override onAutocompleteSearch(field: LocationAddEditFormField, event: any): void {
		if (this.isFieldDisabled(field)) {
			return;
		}

		this.onFEFilteringSearch(field, event);
	}

    private onFEFilteringSearch(field: LocationAddEditFormField, event: any): void {
        const unwantedKeysDirective = new PreventUnwantedKeysDirective();
        if (!!event.key && unwantedKeysDirective.unwantedKeys.includes(event.key.toLowerCase())) {
            return;
        }

        const query = event.target.value;
        
        this.locationManagementFormDataService.autocompleteOptions = this.locationManagementFormDataService[field.options]
            .map((group: IOptionGroup) => {
                const mappedGroup: IOptionGroup = {
                    groupLetter: group.groupLetter,
                    options: group.options.filter(option => {
                        const value = field.labelToDisplay ? option[field.labelToDisplay] : option;
                        return value.toLowerCase().includes(query.toLowerCase());
                    })
                };
                return mappedGroup;
            })
            .filter((group: IOptionGroup) => !!group.options && !!group.options.length);
    }
}
