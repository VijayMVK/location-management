import { ChangeDetectionStrategy, Component, input, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Alert } from '@avolta-ag/ng-library/components/alert';
import { FormField, SingleSelect } from '@avolta-ag/ng-library/components/form-field';
import { IdCodeDescriptionDto } from '../../../../models';
import { ServerSideSelectBase } from '../server-side-select.base';

/** Selects one coded DTO from a server-paged catalog. */
@Component({
	selector: 'app-server-side-single-select',
	standalone: true,
	imports: [ReactiveFormsModule, FormField, SingleSelect, Alert],
	templateUrl: './server-side-single-select.component.html',
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServerSideSingleSelectComponent extends ServerSideSelectBase {
	readonly control = input.required<FormControl<string | null>>();
	readonly savedOption = input<IdCodeDescriptionDto | null>(null);
	private readonly select = viewChild<SingleSelect>('select');

	protected override selectedCodes(): string[] {
		const value = this.control().value;
		return value === null ? [] : [value];
	}

	protected override savedOptions(): IdCodeDescriptionDto[] {
		const option = this.savedOption();
		return option ? [option] : [];
	}

	protected override selectComponent(): SingleSelect | undefined {
		return this.select();
	}
}
