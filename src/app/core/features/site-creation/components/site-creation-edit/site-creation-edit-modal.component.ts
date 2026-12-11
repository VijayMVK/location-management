import {
	ChangeDetectionStrategy,
	Component,
	DestroyRef,
	EnvironmentInjector,
	inject,
	OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Modal, ModalRef } from '@avolta-ag/ng-library/components/modal';
import { SiteCreationEditComponent } from './site-creation-edit.component';
import { SiteCreationEditService } from './site-creation-edit.service';

/** Hosts a routed editor in an overlay while its parent overview remains visible. */
@Component({
	selector: 'app-site-creation-edit-modal',
	standalone: true,
	template: '',
	providers: [
		Modal,
		{
			provide: SiteCreationEditService,
			useFactory: () => inject(EnvironmentInjector).get(SiteCreationEditService),
		},
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteCreationEditModalComponent implements OnInit {
	private readonly modal = inject(Modal);
	private readonly editor = inject(SiteCreationEditService);
	private readonly router = inject(Router);
	private readonly destroyRef = inject(DestroyRef);
	private modalRef?: ModalRef;
	private destroyed = false;

	constructor() {
		this.destroyRef.onDestroy(() => {
			this.destroyed = true;
			this.modalRef?.close();
			this.editor.reset();
		});
	}

	/** Keeps route navigation from destroying an editor with queued or in-flight persistence. */
	canDeactivate(): boolean {
		return this.editor.canClose() || this.editor.allowStepDeactivationDuringSave();
	}

	/** Opens the editor after the route host has been initialized. */
	ngOnInit(): void {
		this.modalRef = this.modal.open(SiteCreationEditComponent, {
			title: 'Edit Site Creation Request',
			width: 'min(1440px, 94vw)',
			height: '90dvh',
			panelClass: 'site-creation-edit-modal',
			fullscreenable: true,
			disposeOnNavigation: false,
			closable: true,
			canClose: this.editor.canClose,
		});
		this.modalRef.afterClosed.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
			if (!this.destroyed) {
				void this.router.navigate(['/locations/site-creation/overview']);
			}
		});
	}
}
