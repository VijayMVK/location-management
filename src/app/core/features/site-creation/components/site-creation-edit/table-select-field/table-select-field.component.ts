import {
    afterNextRender,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    inject,
    Injector,
    signal,
    viewChild,
} from '@angular/core';

@Component({
	selector: 'app-table-select-field',
	standalone: true,
	template: '',
	styleUrls: ['./table-select-field.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableSelectFieldComponent<T> {
	private readonly confirmCompanyButton = viewChild('confirmButton', {
		read: ElementRef<HTMLElement>,
	});

	readonly selectionState = signal<'confirmed' | 'candidate'>('confirmed');
	readonly confirmedValue = signal<T | null>(null);
	readonly candidateValue = signal<T | null>(null);

	private readonly injector = inject(Injector);

	changeValue(): void {
		this.candidateValue.set(null);
		this.confirmedValue.set(null);
		this.selectValue();
	}

	selectValue(): void {
		this.selectionState.set('candidate');
	}

	onSelected(value: T): void {
		this.candidateValue.set(value);

		this.confirmCompanyButton()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
		afterNextRender(
			() => {
				const confirmButton = this.confirmCompanyButton()?.nativeElement;
				(confirmButton?.querySelector('button') ?? confirmButton)?.focus();
			},
			{ injector: this.injector },
		);
	}

	cancelCandidateState(): void {
		this.candidateValue.set(null);
		this.selectionState.set('confirmed');
	}

	onConfirm(): void {
		this.confirmedValue.set(this.candidateValue());
		this.selectionState.set('confirmed');
	}
}
