import { ChangeDetectionStrategy, Component, inject, ViewEncapsulation } from '@angular/core';
import { Button } from '@avolta-ag/ng-library/components/button';
import { MODAL_DATA, ModalContent, ModalFooter, ModalRef } from '@avolta-ag/ng-library/components/modal';
import { ConfirmDialogData } from '../../models/site-creation-admin.model';

@Component({
	selector: 'app-site-creation-admin-confirm-dialog',
	standalone: true,
	imports: [ModalContent, ModalFooter, Button],
	template: `
		<av-modal-content>
			<p class="site-creation-admin-dialog__message">{{ data.message }}</p>
		</av-modal-content>
		<av-modal-footer>
			<div class="site-creation-admin-dialog__actions">
				<av-button
					typeSeverity="secondary"
					label="Cancel"
					(click)="close(false)"
				></av-button>
				<av-button
					[label]="data.confirmLabel"
					[negative]="true"
					(click)="close(true)"
				></av-button>
			</div>
		</av-modal-footer>
	`,
	styleUrl: '../site-creation-admin-common.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class ConfirmDialogComponent {
	readonly data = inject<ConfirmDialogData>(MODAL_DATA);
	private readonly modalRef = inject<ModalRef<boolean>>(ModalRef);

	close(result: boolean): void {
		this.modalRef.close(result);
	}
}
