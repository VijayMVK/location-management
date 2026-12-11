import { ComponentType } from '@angular/cdk/portal';
import { inject, Injectable } from '@angular/core';
import {
	DEFAULT_MODAL_CONFIG,
	IModalConfig,
	Modal,
	RIGHT_MODAL_CONFIG,
} from '@avolta-ag/ng-library/components/modal';
import { AVOLTA_THEME_CONFIG } from '@avolta-ag/ng-library/tokens';
import { map, Observable } from 'rxjs';
import { CONFIRM_DIALOG_WIDTH, DRAWER_PANEL_CLASS } from '../constants/site-creation-admin.constants';
import { ConfirmDialogData } from '../models/site-creation-admin.model';
import { ConfirmDialogComponent } from '../components/confirm-dialog/confirm-dialog.component';

export type SiteCreationAdminDialogOptions = Pick<IModalConfig, 'fullscreenable' | 'height' | 'panelClass'>;

@Injectable({ providedIn: 'root' })
export class SiteCreationAdminDialogService {
	private readonly modal = inject(Modal);
	/** The modal falls back to the purple theme unless one is passed. */
	private readonly theme = inject(AVOLTA_THEME_CONFIG, { optional: true })?.theme;

	/** Centred modal; emits the result, or null when closed without one. */
	openDialog<D, R>(
		component: ComponentType<unknown>,
		title: string,
		width: string,
		data: D,
		options?: SiteCreationAdminDialogOptions,
	): Observable<R | null> {
		return this.modal.open<D, R>(component, {
			...DEFAULT_MODAL_CONFIG,
			title,
			width,
			data,
			theme: this.theme,
			...options,
		}).afterClosed;
	}

	/** Right-side drawer; emits the result, or null when closed without one. */
	openDrawer<D, R>(component: ComponentType<unknown>, title: string, width: string, data: D): Observable<R | null> {
		return this.modal.open<D, R>(component, {
			...RIGHT_MODAL_CONFIG,
			title,
			width,
			data,
			theme: this.theme,
			panelClass: DRAWER_PANEL_CLASS,
		}).afterClosed;
	}

	confirm(title: string, message: string, confirmLabel = 'Delete'): Observable<boolean> {
		return this.openDialog<ConfirmDialogData, boolean>(ConfirmDialogComponent, title, CONFIRM_DIALOG_WIDTH, {
			message,
			confirmLabel,
		}).pipe(map(result => result === true));
	}
}
