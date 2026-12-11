import { ChangeDetectionStrategy, Component, input, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Alert } from '@avolta-ag/ng-library/components/alert';
import { FormField, MultiSelect } from '@avolta-ag/ng-library/components/form-field';
import { IdCodeDescriptionDto } from '../../../../models';
import { ServerSideSelectBase } from '../server-side-select.base';

/** Selects multiple coded DTOs across server-paged searches. */
@Component({
	selector: 'app-server-side-multi-select',
	standalone: true,
	imports: [ReactiveFormsModule, FormField, MultiSelect, Alert],
	templateUrl: './server-side-multi-select.component.html',
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServerSideMultiSelectComponent extends ServerSideSelectBase {
	readonly control = input.required<FormControl<string[] | null>>();
	readonly savedSelection = input<IdCodeDescriptionDto[]>([]);
	private readonly select = viewChild<MultiSelect>('select');

	protected override selectedCodes(): string[] {
		return this.control().value ?? [];
	}

	protected override savedOptions(): IdCodeDescriptionDto[] {
		return this.savedSelection();
	}

	protected override selectComponent(): MultiSelect | undefined {
		return this.select();
	}
}
