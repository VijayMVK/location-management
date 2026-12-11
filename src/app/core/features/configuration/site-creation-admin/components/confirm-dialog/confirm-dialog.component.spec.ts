import { TestBed } from '@angular/core/testing';
import { MODAL_DATA, ModalRef } from '@avolta-ag/ng-library/components/modal';
import { ConfirmDialogData } from '../../models/site-creation-admin.model';
import { ConfirmDialogComponent } from './confirm-dialog.component';

describe('ConfirmDialogComponent', () => {
	let component: ConfirmDialogComponent;
	let modalRef: { close: jest.Mock };

	const data: ConfirmDialogData = {
		message: 'Delete this item?',
		confirmLabel: 'Delete',
	};

	beforeEach(async () => {
		modalRef = { close: jest.fn() };
		await TestBed.configureTestingModule({
			imports: [ConfirmDialogComponent],
			providers: [
				{ provide: MODAL_DATA, useValue: data },
				{ provide: ModalRef, useValue: modalRef },
			],
		})
			.overrideComponent(ConfirmDialogComponent, { set: { template: '', imports: [] } })
			.compileComponents();

		component = TestBed.createComponent(ConfirmDialogComponent).componentInstance;
	});

	it('should expose the injected dialog data', () => {
		expect(component.data).toEqual(data);
	});

	it('should close the modal with true when confirmed', () => {
		component.close(true);
		expect(modalRef.close).toHaveBeenCalledWith(true);
	});

	it('should close the modal with false when cancelled', () => {
		component.close(false);
		expect(modalRef.close).toHaveBeenCalledWith(false);
	});
});
