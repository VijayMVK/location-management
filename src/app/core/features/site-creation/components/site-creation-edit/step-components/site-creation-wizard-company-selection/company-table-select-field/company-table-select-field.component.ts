import { ChangeDetectionStrategy, Component, effect, inject, input, output, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Alert } from '@avolta-ag/ng-library/components/alert';
import { Button } from '@avolta-ag/ng-library/components/button';
import { Fieldset } from '@avolta-ag/ng-library/components/fieldset';
import { Icon } from '@avolta-ag/ng-library/components/icon';
import { distinctUntilChanged, filter, finalize, switchMap } from 'rxjs';
import { SCCompany } from '../../../models';
import { TableSelectFieldComponent } from '../../../table-select-field/table-select-field.component';
import { CompanySelectionGridComponent } from '../company-selection-grid/company-selection-grid.component';
import { CompaniesQuery } from '../company-selection-grid/models';
import { COMPANY_NOT_FOUND_INFO_MESSAGE } from '../constants';
import { SiteCreationWizardCompanySelectionDataService } from '../site-creation-wizard-company-selection-data.service';

@Component({
	selector: 'app-company-table-select-field',
	standalone: true,
	imports: [Alert, Button, Fieldset, Icon, CompanySelectionGridComponent],
	templateUrl: './company-table-select-field.component.html',
	styleUrls: ['../../../table-select-field/table-select-field.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanyTableSelectFieldComponent extends TableSelectFieldComponent<SCCompany> {
	readonly confirmedCompany = input<SCCompany | null>(null);
	readonly confirmedCompanyChange = output<SCCompany | null>();
	readonly infoMessage = COMPANY_NOT_FOUND_INFO_MESSAGE;
	private readonly companySelectionDataService = inject(SiteCreationWizardCompanySelectionDataService);
	private readonly companiesQuery = signal<CompaniesQuery | null>(null);
	readonly loading = signal(true);
	readonly companiesPage = toSignal(
		toObservable(this.companiesQuery).pipe(
			filter((query): query is CompaniesQuery => query !== null),
			distinctUntilChanged((previous, current) => JSON.stringify(previous) === JSON.stringify(current)),
			switchMap(query => {
				this.loading.set(true);
				return this.companySelectionDataService
					.getCompanies(query)
					.pipe(finalize(() => this.loading.set(false)));
			}),
		),
		{ initialValue: null },
	);

	constructor() {
		super();
		this.selectionState.set('candidate');
		effect(
			() => {
				const company = this.confirmedCompany();
				this.confirmedValue.set(company);
				this.selectionState.set(company ? 'confirmed' : 'candidate');
			},
			{ allowSignalWrites: true },
		);
	}

	onQueryChange(query: CompaniesQuery): void {
		this.companiesQuery.set(query);
	}

	override changeValue(): void {
		super.changeValue();
		this.confirmedCompanyChange.emit(null);
	}

	override onConfirm(): void {
		const candidate = this.candidateValue();
		if (!candidate) {
			return;
		}
		super.onConfirm();
		this.confirmedCompanyChange.emit(candidate);
	}
}
