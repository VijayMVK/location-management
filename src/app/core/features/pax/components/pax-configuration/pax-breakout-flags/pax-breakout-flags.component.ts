import { ChangeDetectionStrategy, Component, effect, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BINARY_OPTIONS } from 'app/shared/constants/binary-options.constants';
import {
	PAX_BREAKOUT_FLAGS_PRISTINE_TOOLTIP,
	PAX_BREAKOUT_FLAGS_REQUIRED_TOOLTIP,
	PaxBreakoutFlags,
	PaxBreakoutFlagsForm,
} from './pax-breakout-flags.constants';

@Component({
	selector: 'app-pax-breakout-flags',
	standalone: true,
	imports: [ReactiveFormsModule, MatRadioModule, MatButtonModule, MatTooltipModule, MatProgressSpinner],
	templateUrl: './pax-breakout-flags.component.html',
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaxBreakoutFlagsComponent {
	paxBreakoutFlags = input.required<PaxBreakoutFlags | undefined>();
	saveConfiguration = output<PaxBreakoutFlags>();

	isFormValid = signal<boolean>(false);
	saveButtonTooltip = signal<string>(PAX_BREAKOUT_FLAGS_PRISTINE_TOOLTIP);

	private readonly formBuilder = inject(FormBuilder);
	readonly yesNoOptions = BINARY_OPTIONS;
	readonly breakoutFlagsForm: FormGroup<PaxBreakoutFlagsForm> =
		this.formBuilder.group<PaxBreakoutFlagsForm>({
			byTerminalStore: this.formBuilder.nonNullable.control({ value: true, disabled: true }),
			byDestination: this.formBuilder.control<boolean | null>(null, {
				validators: [Validators.required],
			}),
			byDestinationByTerminal: this.formBuilder.control<boolean | null>(null, {
				validators: [Validators.required],
			}),
		});

	constructor() {
		this.breakoutFlagsForm.statusChanges
			.pipe(takeUntilDestroyed())
			.subscribe(status => this.onFormStatusChange(this.breakoutFlagsForm.pristine, status));

		this.breakoutFlagsForm.controls.byDestination.valueChanges
			.pipe(takeUntilDestroyed())
			.subscribe(byDestination => this.onByDestinationChange(byDestination));

		this.breakoutFlagsForm.controls.byDestinationByTerminal.valueChanges
			.pipe(takeUntilDestroyed())
			.subscribe(byDestinationByTerminal => this.onByDestinationByTerminalChange(byDestinationByTerminal));

		effect(() => {
			const flags = this.paxBreakoutFlags();
			if (flags) {
				this.breakoutFlagsForm.patchValue(this.normalizeFlags(flags), { emitEvent: false });
			}
		});
	}

	onSaveConfiguration(): void {
		if (this.breakoutFlagsForm.invalid) {
			this.breakoutFlagsForm.markAllAsTouched();
			return;
		}

		const breakoutFlags: PaxBreakoutFlags = this.breakoutFlagsForm.getRawValue();
		this.saveConfiguration.emit(breakoutFlags);
	}

	private onByDestinationChange(byDestination: boolean | null): void {
		if (byDestination === false && this.breakoutFlagsForm.controls.byDestinationByTerminal.value !== false) {
			this.breakoutFlagsForm.controls.byDestinationByTerminal.setValue(false, { emitEvent: false });
		}
	}

	private onByDestinationByTerminalChange(byDestinationByTerminal: boolean | null): void {
		if (byDestinationByTerminal === true && this.breakoutFlagsForm.controls.byDestination.value !== true) {
			this.breakoutFlagsForm.controls.byDestination.setValue(true, { emitEvent: false });
		}
	}

	private normalizeFlags(flags: PaxBreakoutFlags): PaxBreakoutFlags {
		if (flags.byDestination === false && flags.byDestinationByTerminal === true) {
			return { ...flags, byDestinationByTerminal: false };
		}
		return flags;
	}

	private onFormStatusChange(pristine: boolean, status: string): void {
		const isFormValid = !pristine && status === 'VALID';

		if (isFormValid) {
			this.saveButtonTooltip.set('');
		} else if (pristine) {
			this.saveButtonTooltip.set(PAX_BREAKOUT_FLAGS_PRISTINE_TOOLTIP);
		} else if (status !== 'VALID') {
			this.saveButtonTooltip.set(PAX_BREAKOUT_FLAGS_REQUIRED_TOOLTIP);
		}

		this.isFormValid.set(isFormValid);
	}
}
