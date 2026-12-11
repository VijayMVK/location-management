import { ChangeDetectionStrategy, Component, HostBinding, inject, ViewEncapsulation } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ErrorMessage } from '@avolta-ag/ng-library/components/error-message';
import { Fieldset } from '@avolta-ag/ng-library/components/fieldset';
import { FormField, InputDirective, SingleSelect } from '@avolta-ag/ng-library/components/form-field';
import { Tooltip } from '@avolta-ag/ng-library/components/tooltip';
import {
	LocationIdentityFormValue,
	toLocationIdentityFormValue,
	toLocationIdentityStepResult,
} from '../../models';
import { SiteCreationEditService } from '../../site-creation-edit.service';
import { formValidity, stepResult } from '../../wizard-state.utils';
import { SiteCreationWizardLocationIdentityDataService } from './site-creation-wizard-location-identity-data.service';

const LOCAL_NAME_MAX_LENGTH = 100;

@Component({
	selector: 'app-site-creation-wizard-location-identity',
	standalone: true,
	imports: [ReactiveFormsModule, Fieldset, FormField, InputDirective, SingleSelect, ErrorMessage, Tooltip],
	templateUrl: './site-creation-wizard-location-identity.component.html',
	styleUrls: ['../../wizard-form-common.scss', './site-creation-wizard-location-identity.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationWizardLocationIdentityComponent {
	@HostBinding('class') readonly hostClass =
		'site-creation-wizard-step site-creation-wizard-location-identity';

	private readonly siteCreationEditService = inject(SiteCreationEditService);
	private readonly locationIdentityDataService = inject(SiteCreationWizardLocationIdentityDataService);
	private readonly formBuilder = inject(FormBuilder).nonNullable;

	readonly identityForm: FormGroup<{
		[Key in keyof LocationIdentityFormValue]: FormControl<LocationIdentityFormValue[Key]>;
	}> = this.formBuilder.group({
		localName: this.formBuilder.control('', [
			Validators.required,
			Validators.pattern(/\S/),
			Validators.maxLength(LOCAL_NAME_MAX_LENGTH),
		]),
		erpsDestination: this.formBuilder.control<string | null>(null, Validators.required),
	});

	readonly erpTypeOptions = toSignal(this.locationIdentityDataService.getErpTypes(), { initialValue: [] });

	readonly companyContextTooltip =
		'Context from Step 1; the confirmed Company identifies the location’s legal entity.';
	readonly localNameTooltip = 'Enter the local ERP, receipt, invoice, and signage name.';
	readonly erpTypeTooltip =
		'Select the ERP backend responsible for inventory, procurement, cash reconciliation, and accounting.';

	onLocalNameBlur(): void {
		const control = this.identityForm.controls.localName;
		const trimmedValue = control.value.trim();
		if (trimmedValue !== control.value) {
			control.setValue(trimmedValue);
		}
	}

	constructor() {
		const saved = this.siteCreationEditService.savedLocationIdentity();
		if (saved) {
			this.identityForm.reset(toLocationIdentityFormValue(saved));
		}
		if (!this.identityForm.controls.localName.value) {
			const globalName = this.siteCreationEditService.savedLocationClassification()?.globalName;
			if (globalName) {
				this.identityForm.controls.localName.setValue(globalName.slice(0, LOCAL_NAME_MAX_LENGTH));
			}
		}
		const isValid = formValidity(this.identityForm);
		this.siteCreationEditService.registerActiveStep({
			isValid,
			result: stepResult(isValid, this.identityForm, value => toLocationIdentityStepResult(value)),
			getDraftResult: () => this.identityForm.getRawValue(),
		});
	}
}
