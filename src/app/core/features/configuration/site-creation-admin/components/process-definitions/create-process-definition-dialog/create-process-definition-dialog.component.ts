import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal, ViewEncapsulation } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alert } from '@avolta-ag/ng-library/components/alert';
import { Button } from '@avolta-ag/ng-library/components/button';
import { ErrorMessage } from '@avolta-ag/ng-library/components/error-message';
import { FormField, InputDirective, InputNumberDirective } from '@avolta-ag/ng-library/components/form-field';
import { HintMessage } from '@avolta-ag/ng-library/components/hint';
import { ModalContent, ModalFooter, ModalRef } from '@avolta-ag/ng-library/components/modal';
import { finalize } from 'rxjs';
import { PROCESS_NAME_MAX_LENGTH } from '../../../constants/site-creation-admin.constants';
import { ProcessDefinitionSummary } from '../../../models/site-creation-admin.model';
import { SiteCreationAdminApiService } from '../../../services/site-creation-admin-api.service';
import {
	apiErrorMessage,
	apiErrorStatus,
	applyServerError,
	controlErrorMessage,
	SERVER_ERROR_KEY,
} from '../../../utils/server-error.utils';
import { notBlankValidator } from '../../../utils/site-creation-admin-validators';

@Component({
	selector: 'app-create-process-definition-dialog',
	standalone: true,
	imports: [
		ReactiveFormsModule,
		ModalContent,
		ModalFooter,
		FormField,
		InputDirective,
		InputNumberDirective,
		ErrorMessage,
		HintMessage,
		Alert,
		Button,
	],
	templateUrl: './create-process-definition-dialog.component.html',
	styleUrl: '../../site-creation-admin-common.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class CreateProcessDefinitionDialogComponent {
	private readonly api = inject(SiteCreationAdminApiService);
	private readonly modalRef = inject<ModalRef<ProcessDefinitionSummary>>(ModalRef);
	private readonly destroyRef = inject(DestroyRef);

	readonly nameMaxLength = PROCESS_NAME_MAX_LENGTH;

	readonly form = inject(FormBuilder).nonNullable.group({
		name: ['', [Validators.required, notBlankValidator, Validators.maxLength(PROCESS_NAME_MAX_LENGTH)]],
		version: [1 as number | null, [Validators.required, Validators.min(1)]],
	});

	readonly saving = signal(false);
	readonly saveError = signal<string | null>(null);

	nameError(): string {
		return controlErrorMessage(this.form.controls.name, {
			required: 'Name is required.',
			maxlength: `Name must be at most ${PROCESS_NAME_MAX_LENGTH} characters.`,
		});
	}

	versionError(): string {
		return controlErrorMessage(this.form.controls.version, {
			required: 'Version is required.',
			min: 'Version must be 1 or higher.',
		});
	}

	submit(): void {
		this.saveError.set(null);
		if (this.form.invalid) {
			this.form.markAllAsTouched();
			return;
		}
		const { name, version } = this.form.getRawValue();
		this.saving.set(true);
		this.api
			.createProcessDefinition({ name: name.trim(), version: Number(version) })
			.pipe(
				finalize(() => this.saving.set(false)),
				takeUntilDestroyed(this.destroyRef),
			)
			.subscribe({
				next: created => this.modalRef.close(created),
				error: error => {
					if (apiErrorStatus(error) === 409) {
						this.form.controls.name.setErrors({ [SERVER_ERROR_KEY]: apiErrorMessage(error) });
						this.form.controls.name.markAsTouched();
						return;
					}
					if (!applyServerError(this.form, error)) {
						this.saveError.set(apiErrorMessage(error));
					}
				},
			});
	}

	cancel(): void {
		this.modalRef.close(null);
	}
}
