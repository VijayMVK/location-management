import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Button } from '@avolta-ag/ng-library/components/button';
import { ModalContent, ModalFooter, ModalRef } from '@avolta-ag/ng-library/components/modal';

/** Lets the user choose whether to keep editing a saved site creation draft. */
@Component({
	selector: 'app-site-creation-draft-confirmation',
	standalone: true,
	imports: [Button, ModalContent, ModalFooter],
	template: `
		<av-modal-content>
			<p>Do you want to continue editing this request?</p>
		</av-modal-content>
		<av-modal-footer>
			<av-button label="No, close editor" typeSeverity="secondary" (click)="choose(false)" />
			<av-button label="Yes, continue editing" (click)="choose(true)" />
		</av-modal-footer>
	`,
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteCreationDraftConfirmationComponent {
	private readonly modalRef = inject(ModalRef<boolean>);

	protected choose(continueEditing: boolean): void {
		this.modalRef.close(continueEditing);
	}
}
