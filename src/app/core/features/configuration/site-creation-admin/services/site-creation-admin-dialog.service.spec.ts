import { TestBed } from '@angular/core/testing';
import { DEFAULT_MODAL_CONFIG, Modal, RIGHT_MODAL_CONFIG } from '@avolta-ag/ng-library/components/modal';
import { AVOLTA_THEME_CONFIG } from '@avolta-ag/ng-library/tokens';
import { firstValueFrom, of } from 'rxjs';
import { ConfirmDialogComponent } from '../components/confirm-dialog/confirm-dialog.component';
import { CONFIRM_DIALOG_WIDTH, DRAWER_PANEL_CLASS } from '../constants/site-creation-admin.constants';
import { SiteCreationAdminDialogService } from './site-creation-admin-dialog.service';

describe('SiteCreationAdminDialogService', () => {
	let service: SiteCreationAdminDialogService;
	let modal: { open: jest.Mock };

	beforeEach(() => {
		modal = {
			open: jest.fn().mockReturnValue({ afterClosed: of(true) }),
		};
		TestBed.configureTestingModule({
			providers: [
				SiteCreationAdminDialogService,
				{ provide: Modal, useValue: modal },
				{ provide: AVOLTA_THEME_CONFIG, useValue: { theme: 'blue' } },
			],
		});
		service = TestBed.inject(SiteCreationAdminDialogService);
	});

	it('should open a centred dialog with the theme and emit afterClosed', async () => {
		const result = await firstValueFrom(service.openDialog(ConfirmDialogComponent, 'Title', '480px', { a: 1 }));

		expect(modal.open).toHaveBeenCalledWith(ConfirmDialogComponent, {
			...DEFAULT_MODAL_CONFIG,
			title: 'Title',
			width: '480px',
			data: { a: 1 },
			theme: 'blue',
		});
		expect(result).toBe(true);
	});

	it('should pass fullscreenable through to the modal config', async () => {
		await firstValueFrom(
			service.openDialog(ConfirmDialogComponent, 'Field', '720px', null, { fullscreenable: true }),
		);

		expect(modal.open).toHaveBeenCalledWith(ConfirmDialogComponent, {
			...DEFAULT_MODAL_CONFIG,
			title: 'Field',
			width: '720px',
			data: null,
			theme: 'blue',
			fullscreenable: true,
		});
	});

	it('should open a right-side drawer with the drawer panel class', async () => {
		modal.open.mockReturnValue({ afterClosed: of({ id: 9 }) });

		const result = await firstValueFrom(service.openDrawer(ConfirmDialogComponent, 'Drawer', '560px', null));

		expect(modal.open).toHaveBeenCalledWith(ConfirmDialogComponent, {
			...RIGHT_MODAL_CONFIG,
			title: 'Drawer',
			width: '560px',
			data: null,
			theme: 'blue',
			panelClass: DRAWER_PANEL_CLASS,
		});
		expect(result).toEqual({ id: 9 });
	});

	it('should map confirm afterClosed true to true', async () => {
		modal.open.mockReturnValue({ afterClosed: of(true) });

		const result = await firstValueFrom(service.confirm('Confirm', 'Are you sure?', 'Remove'));

		expect(modal.open).toHaveBeenCalledWith(ConfirmDialogComponent, {
			...DEFAULT_MODAL_CONFIG,
			title: 'Confirm',
			width: CONFIRM_DIALOG_WIDTH,
			data: { message: 'Are you sure?', confirmLabel: 'Remove' },
			theme: 'blue',
		});
		expect(result).toBe(true);
	});

	it('should map confirm afterClosed null to false', async () => {
		modal.open.mockReturnValue({ afterClosed: of(null) });

		const result = await firstValueFrom(service.confirm('Confirm', 'Are you sure?'));

		expect(result).toBe(false);
	});
});
