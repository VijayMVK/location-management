import {
	ChangeDetectionStrategy,
	Component,
	DestroyRef,
	effect,
	HostBinding,
	inject,
	input,
	output,
	signal,
	untracked,
	ViewEncapsulation,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { map, merge, startWith } from 'rxjs';
import { Button } from '@avolta-ag/ng-library/components/button';
import { Checkbox } from '@avolta-ag/ng-library/components/checkbox';
import { ErrorMessage } from '@avolta-ag/ng-library/components/error-message';
import { FormField, InputDirective } from '@avolta-ag/ng-library/components/form-field';

export interface SiteCreationReviewApproveFormValue {
	operationsGrouping: string;
	wsrl1: string;
	wsrl2: string;
	wsrl3: string;
}

interface Wsrl3Parts {
	hasWsrl3: boolean;
	wsrl3Part1: string;
	wsrl3Part2: string;
	wsrl3Part3: string;
}

function parseWsrl3(wsrl3: string | null | undefined): Wsrl3Parts {
	const raw = (wsrl3 ?? '').trim();
	if (!raw || raw === ';;') {
		return { hasWsrl3: false, wsrl3Part1: '', wsrl3Part2: '', wsrl3Part3: '' };
	}
	const [wsrl3Part1 = '', wsrl3Part2 = '', wsrl3Part3 = ''] = raw.split(';');
	return {
		hasWsrl3: true,
		wsrl3Part1,
		wsrl3Part2,
		wsrl3Part3,
	};
}

/** Same as LM: always join three parts with `;` (empty parts → `;;`). */
function joinWsrl3(part1: string, part2: string, part3: string): string {
	return [part1 ?? '', part2 ?? '', part3 ?? ''].join(';');
}

@Component({
	selector: 'app-site-creation-review-approve-form',
	standalone: true,
	imports: [ReactiveFormsModule, Button, Checkbox, FormField, InputDirective, ErrorMessage],
	templateUrl: './site-creation-review-approve-form.component.html',
	styleUrl: './site-creation-review-approve-form.component.scss',
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationReviewApproveFormComponent {
	@HostBinding('class') readonly hostClass = 'site-creation-review-approve-form';

	readonly initialValues = input<Partial<SiteCreationReviewApproveFormValue> | null>(null);
	readonly submitInFlight = input(false);

	readonly approved = output<SiteCreationReviewApproveFormValue>();
	readonly cancelled = output<void>();

	private readonly fb = inject(FormBuilder);
	private readonly destroyRef = inject(DestroyRef);

	readonly form = this.fb.nonNullable.group({
		wsrl1: ['', [Validators.maxLength(100)]],
		wsrl2: ['', [Validators.maxLength(100)]],
		hasWsrl3: [false],
		operationsGrouping: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]],
		wsrl3: [{ value: ';;', disabled: true }],
		wsrl3Part1: ['', [Validators.maxLength(100)]],
		wsrl3Part2: ['', [Validators.maxLength(100)]],
		wsrl3Part3: ['', [Validators.maxLength(100)]],
	});

	readonly wsrl3FieldsVisible = signal(false);
	readonly formValid = toSignal(
		this.form.statusChanges.pipe(
			startWith(this.form.status),
			map(() => this.form.valid),
		),
		{ initialValue: this.form.valid },
	);

	constructor() {
		this.listenToWsrl3PartChanges();
		this.listenToHasWsrl3Changes();

		effect(() => {
			const values = this.initialValues();
			untracked(() => {
				const parts = parseWsrl3(values?.wsrl3);
				this.form.reset({
					wsrl1: values?.wsrl1?.trim() ?? '',
					wsrl2: values?.wsrl2?.trim() ?? '',
					hasWsrl3: parts.hasWsrl3,
					operationsGrouping: values?.operationsGrouping?.trim() ?? '',
					wsrl3: joinWsrl3(parts.wsrl3Part1, parts.wsrl3Part2, parts.wsrl3Part3),
					wsrl3Part1: parts.wsrl3Part1,
					wsrl3Part2: parts.wsrl3Part2,
					wsrl3Part3: parts.wsrl3Part3,
				});
				this.wsrl3FieldsVisible.set(parts.hasWsrl3);
				this.syncWsrl3Part1Validators(parts.hasWsrl3);
			});
		});
	}

	cancel(): void {
		this.cancelled.emit();
	}

	approve(): void {
		if (this.form.invalid || this.submitInFlight()) {
			this.form.markAllAsTouched();
			return;
		}
		const raw = this.form.getRawValue();
		this.approved.emit({
			operationsGrouping: raw.operationsGrouping.trim(),
			wsrl1: raw.wsrl1.trim(),
			wsrl2: raw.wsrl2.trim(),
			wsrl3: raw.hasWsrl3
				? joinWsrl3(raw.wsrl3Part1.trim(), raw.wsrl3Part2.trim(), raw.wsrl3Part3.trim())
				: ';;',
		});
	}

	private listenToWsrl3PartChanges(): void {
		merge(
			this.form.controls.wsrl3Part1.valueChanges,
			this.form.controls.wsrl3Part2.valueChanges,
			this.form.controls.wsrl3Part3.valueChanges,
		)
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(() => this.updateWsrl3MainField());
	}

	private listenToHasWsrl3Changes(): void {
		this.form.controls.hasWsrl3.valueChanges
			.pipe(startWith(this.form.controls.hasWsrl3.value), takeUntilDestroyed(this.destroyRef))
			.subscribe(hasWsrl3 => {
				const visible = !!hasWsrl3;
				this.wsrl3FieldsVisible.set(visible);
				if (!visible) {
					this.form.patchValue(
						{ wsrl3Part1: '', wsrl3Part2: '', wsrl3Part3: '', wsrl3: ';;' },
						{ emitEvent: false },
					);
				} else {
					this.updateWsrl3MainField();
				}
				this.syncWsrl3Part1Validators(visible);
			});
	}

	private syncWsrl3Part1Validators(hasWsrl3: boolean): void {
		const control = this.form.controls.wsrl3Part1;
		control.setValidators(
			hasWsrl3
				? [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)]
				: [Validators.maxLength(100)],
		);
		control.updateValueAndValidity();
	}

	private updateWsrl3MainField(): void {
		const { wsrl3Part1, wsrl3Part2, wsrl3Part3 } = this.form.getRawValue();
		this.form.controls.wsrl3.setValue(
			joinWsrl3(wsrl3Part1 ?? '', wsrl3Part2 ?? '', wsrl3Part3 ?? ''),
			{ emitEvent: false },
		);
	}
}
