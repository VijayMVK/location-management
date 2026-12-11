import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import {
    MAT_DIALOG_DATA,
    MatDialogClose,
    MatDialogContent,
    MatDialogRef,
    MatDialogTitle,
} from '@angular/material/dialog';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { FeatureFlagUpdate } from '../models/feature-flag-update';

@Component({
	selector: 'jhi-save-feature-flag-dialog',
	templateUrl: './save-feature-flag-dialog.component.html',
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [
		FormsModule,
		MatDialogTitle,
		MatDialogContent,
		MatDialogClose,
		MatButton,
		MatFormField,
		MatLabel,
		MatInput,
	],
})
export class SaveFeatureFlagDialogComponent {
	readonly data = inject<FeatureFlagUpdate>(MAT_DIALOG_DATA);
	private readonly dialogRef = inject(MatDialogRef<SaveFeatureFlagDialogComponent>);

	reason = signal('');

	onConfirm(): void {
		this.dialogRef.close({
			name: this.data.name,
			enabled: this.data.enabled,
			reason: this.reason().trim(),
		} as FeatureFlagUpdate);
	}
}
