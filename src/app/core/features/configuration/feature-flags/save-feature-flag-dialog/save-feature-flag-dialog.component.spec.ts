import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { SaveFeatureFlagDialogComponent } from './save-feature-flag-dialog.component';

describe('SaveFeatureFlagDialogComponent', () => {
	it('closes with the feature flag update and a trimmed reason when confirmed', async () => {
		const dialogRef = { close: jest.fn() };

		await TestBed.configureTestingModule({
			imports: [SaveFeatureFlagDialogComponent],
			providers: [
				{ provide: MAT_DIALOG_DATA, useValue: { name: 'NEW_CHECKOUT', enabled: true } },
				{ provide: MatDialogRef, useValue: dialogRef },
			],
		}).compileComponents();

		const component = TestBed.createComponent(SaveFeatureFlagDialogComponent).componentInstance;
		component.reason.set('  Business approved  ');

		component.onConfirm();

		expect(dialogRef.close).toHaveBeenCalledWith({
			name: 'NEW_CHECKOUT',
			enabled: true,
			reason: 'Business approved',
		});
	});
});
