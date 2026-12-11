import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { MODAL_DATA, ModalRef, ModalSlots } from '@avolta-ag/ng-library/components/modal';
import {
	SiteCreationDecisionDialogComponent,
	SiteCreationDecisionDialogData,
} from './site-creation-decision-dialog.component';

describe('SiteCreationDecisionDialogComponent', () => {
	let fixture: ComponentFixture<SiteCreationDecisionDialogComponent>;
	let component: SiteCreationDecisionDialogComponent;
	let modalRef: { close: jest.Mock };

	async function setup(data: SiteCreationDecisionDialogData): Promise<void> {
		modalRef = { close: jest.fn() };
		await TestBed.configureTestingModule({
			errorOnUnknownProperties: true,
			imports: [SiteCreationDecisionDialogComponent],
			providers: [
				provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
				{ provide: MODAL_DATA, useValue: data },
				{ provide: ModalRef, useValue: modalRef },
				{ provide: ModalSlots, useValue: new ModalSlots() },
			],
		}).compileComponents();

		fixture = TestBed.createComponent(SiteCreationDecisionDialogComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	}

	afterEach(() => TestBed.resetTestingModule());

	it('requires a non-whitespace reason for return and trims on confirm', async () => {
		await setup({ mode: 'RETURN', requestCode: 'REQ-1' });

		expect(component.isReturn).toBe(true);
		expect(component.confirmLabel).toBe('Return');

		component.confirm();
		expect(modalRef.close).not.toHaveBeenCalled();
		expect(component.form.controls.reason.touched).toBe(true);

		component.form.controls.reason.setValue('   ');
		component.confirm();
		expect(modalRef.close).not.toHaveBeenCalled();

		component.form.controls.reason.setValue('  Needs company update  ');
		component.confirm();
		expect(modalRef.close).toHaveBeenCalledWith({ reason: 'Needs company update' });
	});

	it('allows optional reason for reject and closes with null on cancel', async () => {
		await setup({ mode: 'REJECT', requestCode: 'REQ-2' });

		expect(component.isReturn).toBe(false);
		expect(component.confirmLabel).toBe('Reject');

		component.confirm();
		expect(modalRef.close).toHaveBeenCalledWith({ reason: '' });

		component.cancel();
		expect(modalRef.close).toHaveBeenCalledWith(null);
	});
});
