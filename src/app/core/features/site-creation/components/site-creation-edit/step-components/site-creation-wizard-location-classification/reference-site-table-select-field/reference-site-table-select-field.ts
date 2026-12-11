import {
	ChangeDetectionStrategy,
	Component,
	DestroyRef,
	effect,
	inject,
	input,
	output,
	signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Button } from '@avolta-ag/ng-library/components/button';
import { TableSelectFieldComponent } from '../../../table-select-field/table-select-field.component';
import { ReferenceSiteDTO, ReferenceSiteGridComponent } from '../reference-site-grid';
import { LocationClassificationService } from '../site-creation-wizard-location-classification-data.service';

@Component({
	selector: 'app-reference-site-table-select-field',
	standalone: true,
	templateUrl: './reference-site-table-select-field.html',
	styleUrls: ['../../../table-select-field/table-select-field.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
	imports: [Button, ReferenceSiteGridComponent],
})
export class ReferenceSiteTableSelectField extends TableSelectFieldComponent<ReferenceSiteDTO> {
	readonly companyId = input.required<string>();
	readonly savedReferenceSite = input<ReferenceSiteDTO | null>(null);

	readonly referenceSiteSelected = output<ReferenceSiteDTO>();

	private readonly locationClassificationService = inject(LocationClassificationService);
	private readonly destroyRef = inject(DestroyRef);

	readonly referenceSites = signal<ReferenceSiteDTO[]>([]);

	constructor() {
		super();
		effect(
			() => {
				const referenceSite = this.savedReferenceSite();
				this.confirmedValue.set(referenceSite);
				this.selectionState.set('confirmed');
			},
			{ allowSignalWrites: true },
		);
	}

	override cancelCandidateState(): void {
		super.cancelCandidateState();
		this.confirmedValue.set(this.savedReferenceSite());
	}

	override selectValue(): void {
		super.selectValue();

		this.locationClassificationService
			.getReferenceSites(this.companyId())
			.pipe(takeUntilDestroyed(this.destroyRef))
			.subscribe(sites => {
				this.referenceSites.set(sites);
			});
	}

	override onConfirm(): void {
		super.onConfirm();

		this.referenceSiteSelected.emit(this.confirmedValue());
	}
}
