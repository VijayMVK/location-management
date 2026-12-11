import { formatDate } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Button } from '@avolta-ag/ng-library/components/button';
import { FormField, InputDirective } from '@avolta-ag/ng-library/components/form-field';
import {
	ModalContent,
	ModalFooter,
	ModalRef,
	MODAL_DATA,
} from '@avolta-ag/ng-library/components/modal';
import { ErrorMessage } from '@avolta-ag/ng-library/components/error-message';

/**
 * IMPORTANT — shared MANUAL_CODE_ENTRY dialog for Site Creation downstream stages.
 *
 * Shared Enter Code UI for MANUAL_CODE_ENTRY stages (Profit / Cost Centre, SAP, Gamma).
 * Keep labels/config-driven via {@link SiteCreationEnterCodeDialogData}; do not hard-code
 * stage field names or API payloads here. Callers map {@link SiteCreationEnterCodeDialogResult}
 * to the stage-specific POST body.
 */
export interface SiteCreationEnterCodeDialogData {
	requestCode: string;
	/** Business stage name, e.g. "Profit / Cost Centre", "SAP Site", "Gamma Site". */
	stageLabel: string;
	/** Returned-code label, e.g. "CFIN Site Code", "SAP Site Code", "Gamma Site Code". */
	codeLabel: string;	/** Optional input placeholder; defaults to a generic example. */
	codePlaceholder?: string;
}

/** Generic dialog close value — stage services map `code` to their API field. */
export interface SiteCreationEnterCodeDialogResult {
	code: string;
}

@Component({
	selector: 'app-site-creation-enter-code-dialog',
	standalone: true,
	imports: [
		ReactiveFormsModule,
		Button,
		FormField,
		InputDirective,
		ErrorMessage,
		ModalContent,
		ModalFooter,
	],
	templateUrl: './site-creation-enter-code-dialog.component.html',
	styleUrl: './site-creation-enter-code-dialog.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteCreationEnterCodeDialogComponent {
	private readonly fb = inject(FormBuilder);
	private readonly modalRef = inject(ModalRef<SiteCreationEnterCodeDialogResult | null>);
	readonly data = inject<SiteCreationEnterCodeDialogData>(MODAL_DATA);

	readonly form = this.fb.nonNullable.group({
		code: ['', [Validators.required, Validators.maxLength(100)]],
		entryDate: [{ value: formatDate(new Date(), 'MM/dd/yyyy', 'en-US'), disabled: true }],
	});

	cancel(): void {
		this.modalRef.close(null);
	}

	confirm(): void {
		const trimmed = this.form.controls.code.value.trim();
		if (!trimmed || this.form.invalid) {
			this.form.controls.code.setValue(trimmed);
			this.form.markAllAsTouched();
			return;
		}
		this.modalRef.close({ code: trimmed });
	}
}
