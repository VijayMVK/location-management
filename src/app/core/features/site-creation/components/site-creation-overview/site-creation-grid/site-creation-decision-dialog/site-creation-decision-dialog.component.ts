import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Button } from '@avolta-ag/ng-library/components/button';
import { FormField, TextareaDirective } from '@avolta-ag/ng-library/components/form-field';
import {
	ModalContent,
	ModalFooter,
	ModalRef,
	MODAL_DATA,
} from '@avolta-ag/ng-library/components/modal';
import { ErrorMessage } from '@avolta-ag/ng-library/components/error-message';

export type SiteCreationDecisionMode = 'REJECT' | 'RETURN';

export interface SiteCreationDecisionDialogData {
	mode: SiteCreationDecisionMode;
	requestCode: string;
}

export interface SiteCreationDecisionDialogResult {
	reason: string;
}

@Component({
	selector: 'app-site-creation-decision-dialog',
	standalone: true,
	imports: [
		ReactiveFormsModule,
		Button,
		FormField,
		TextareaDirective,
		ErrorMessage,
		ModalContent,
		ModalFooter,
	],
	templateUrl: './site-creation-decision-dialog.component.html',
	styleUrl: './site-creation-decision-dialog.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteCreationDecisionDialogComponent {
	private readonly fb = inject(FormBuilder);
	private readonly modalRef = inject(ModalRef<SiteCreationDecisionDialogResult | null>);
	readonly data = inject<SiteCreationDecisionDialogData>(MODAL_DATA);

	readonly isReturn = this.data.mode === 'RETURN';
	readonly confirmLabel = this.isReturn ? 'Return' : 'Reject';

	readonly form = this.fb.nonNullable.group({
		reason: [
			'',
			this.isReturn
				? [Validators.required, Validators.pattern(/\S/), Validators.maxLength(1000)]
				: [Validators.maxLength(1000)],
		],
	});

	cancel(): void {
		this.modalRef.close(null);
	}

	confirm(): void {
		if (this.form.invalid) {
			this.form.markAllAsTouched();
			return;
		}
		const { reason } = this.form.getRawValue();
		this.modalRef.close({
			reason: reason.trim(),
		});
	}
}
