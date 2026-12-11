import { TestBed } from '@angular/core/testing';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { MODAL_DATA, ModalRef, ModalSlots } from '@avolta-ag/ng-library/components/modal';
import { SiteCreationEnterCodeDialogComponent } from './site-creation-enter-code-dialog.component';

describe('SiteCreationEnterCodeDialogComponent', () => {
	const modalRef = { close: jest.fn() };

	beforeEach(async () => {
		modalRef.close.mockClear();
		await TestBed.configureTestingModule({
			imports: [SiteCreationEnterCodeDialogComponent],
			providers: [
				provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
				{
					provide: MODAL_DATA,
					useValue: {
						requestCode: 'SCR-00143',
						stageLabel: 'Profit / Cost Centre',
						codeLabel: 'CFIN Site Code',
						codePlaceholder: 'Enter CFIN Code',
					},
				},
				{ provide: ModalRef, useValue: modalRef },
				{ provide: ModalSlots, useValue: new ModalSlots() },
			],
		}).compileComponents();
	});

	function createComponent(): SiteCreationEnterCodeDialogComponent {
		return TestBed.createComponent(SiteCreationEnterCodeDialogComponent).componentInstance;
	}

	it('should create', () => {
		expect(createComponent()).toBeTruthy();
	});

	it('should show today as a disabled entry date', () => {
		const component = createComponent();
		const entryDate = component.form.controls.entryDate;
		expect(entryDate.disabled).toBe(true);
		expect(entryDate.value).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
	});

	it('should block a blank code', () => {
		const component = createComponent();
		component.form.controls.code.setValue('   ');
		component.confirm();
		expect(modalRef.close).not.toHaveBeenCalled();
	});

	it('should trim and close with a generic { code } result on confirm', () => {
		const component = createComponent();
		component.form.controls.code.setValue('  CFIN-7788  ');
		component.confirm();
		expect(modalRef.close).toHaveBeenCalledWith({ code: 'CFIN-7788' });
	});

	it('should close with null on cancel', () => {
		const component = createComponent();
		component.cancel();
		expect(modalRef.close).toHaveBeenCalledWith(null);
	});
});
