import {
	ChangeDetectionStrategy,
	Component,
	computed,
	effect,
	HostBinding,
	inject,
	signal,
	ViewEncapsulation,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ErrorMessage } from '@avolta-ag/ng-library/components/error-message';
import { Fieldset } from '@avolta-ag/ng-library/components/fieldset';
import { FormField, SingleSelect } from '@avolta-ag/ng-library/components/form-field';
import { Tooltip } from '@avolta-ag/ng-library/components/tooltip';
import { IDropdownOption } from '@avolta-ag/ng-library/types';
import { distinctUntilChanged } from 'rxjs';
import {
	dependentOptions,
	formRawValue,
	formValidity,
	optionsForLookup,
	preselectSingleOption,
	sameLookupFields,
	setRequired,
	stepResult,
} from '../..';
import {
	CompanySelectionFormValue,
	CompanySelectionLookupDTOs,
	IdCodeNameDto,
	SCCompany,
	toCompanySelectionFormValue,
	toCompanySelectionStepResult,
} from '../../models';
import { SiteCreationEditService } from '../../site-creation-edit.service';
import { CompanyTableSelectFieldComponent } from './company-table-select-field';
import { SiteCreationWizardCompanySelectionDataService } from './site-creation-wizard-company-selection-data.service';

interface BranchLookup {
	companyCode: string;
	countryId: number;
}

interface BackOfficeLookup {
	companyCode: string;
	branchId: number;
}

const sameBranchLookup = sameLookupFields<BranchLookup>('companyCode', 'countryId');
const sameBackOfficeLookup = sameLookupFields<BackOfficeLookup>('companyCode', 'branchId');

@Component({
	selector: 'app-site-creation-wizard-company-selection',
	standalone: true,
	imports: [
		ReactiveFormsModule,
		Fieldset,
		FormField,
		SingleSelect,
		ErrorMessage,
		Tooltip,
		CompanyTableSelectFieldComponent,
	],
	templateUrl: './site-creation-wizard-company-selection.component.html',
	styleUrls: ['../../wizard-form-common.scss', './site-creation-wizard-company-selection.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationWizardCompanySelectionComponent {
	@HostBinding('class') readonly hostClass =
		'site-creation-wizard-step site-creation-wizard-company-selection';

	private readonly siteCreationEditService = inject(SiteCreationEditService);
	private readonly companySelectionDataService = inject(SiteCreationWizardCompanySelectionDataService);
	private readonly formBuilder = inject(FormBuilder).nonNullable;

	/** The confirmed Company, location Country, and the Branch and Back-Office serving it. */
	readonly selectionForm: FormGroup<{
		[Key in keyof CompanySelectionFormValue]: FormControl<CompanySelectionFormValue[Key]>;
	}> = this.formBuilder.group({
		company: this.formBuilder.control<string | null>(null, Validators.required),
		country: this.formBuilder.control<number | null>(null, Validators.required),
		operation: this.formBuilder.control<number | null>(null, Validators.required),
		branch: this.formBuilder.control<number | null>(null),
		backOffice: this.formBuilder.control<number | null>(null),
	});

	private readonly formValue = formRawValue(this.selectionForm);

	/** Kept apart from the form's company id because the confirmed Company may not be on the current page. */
	readonly confirmedCompany = signal<SCCompany | null>(null);
	readonly isDufryCompany = computed(() => this.confirmedCompany()?.group === 'Dufry');

	private readonly clusterIdLookup = computed(() => this.confirmedCompany()?.cluster?.id ?? null);
	private readonly clusterCountriesResponse = dependentOptions(this.clusterIdLookup, clusterId =>
		this.companySelectionDataService.getCountriesByCluster(clusterId, this.confirmedCompany()?.id),
	);
	private readonly clusterCountries = computed(() =>
		optionsForLookup(this.clusterCountriesResponse(), this.clusterIdLookup()),
	);

	/** The operations and branches endpoints are keyed by a Country of the confirmed Company's cluster. */
	private readonly selectedCountryId = computed(
		() => this.clusterCountries().find(country => country.id === this.formValue().country)?.id ?? null,
	);
	private readonly countryOperationsResponse = dependentOptions(this.selectedCountryId, countryId =>
		this.companySelectionDataService.getOperationsByCountry(countryId),
	);
	private readonly countryOperations = computed(() =>
		optionsForLookup(this.countryOperationsResponse(), this.selectedCountryId()),
	);

	private readonly branchLookup = computed<BranchLookup | null>(() => {
		if (!this.isDufryCompany()) {
			return null;
		}
		const companyCode = this.confirmedCompany()?.code;
		const countryId = this.selectedCountryId();
		return companyCode && countryId ? { companyCode, countryId } : null;
	});
	private readonly companyBranchesResponse = dependentOptions(
		this.branchLookup,
		lookup =>
			this.companySelectionDataService.getBranchesByCompanyAndCountry(
				lookup.companyCode,
				lookup.countryId,
			),
		sameBranchLookup,
	);
	private readonly companyBranches = computed(() =>
		optionsForLookup(this.companyBranchesResponse(), this.branchLookup(), sameBranchLookup),
	);

	private readonly backOfficeLookup = computed<BackOfficeLookup | null>(() => {
		if (!this.isDufryCompany()) {
			return null;
		}
		const companyCode = this.confirmedCompany()?.code;
		const branchId = this.formValue().branch;
		return companyCode && branchId ? { companyCode, branchId } : null;
	});
	private readonly companyBackOfficesResponse = dependentOptions(
		this.backOfficeLookup,
		lookup =>
			this.companySelectionDataService.getBackOfficesByCompanyAndBranch(
				lookup.companyCode,
				lookup.branchId,
			),
		sameBackOfficeLookup,
	);
	private readonly companyBackOffices = computed(() =>
		optionsForLookup(this.companyBackOfficesResponse(), this.backOfficeLookup(), sameBackOfficeLookup),
	);

	private readonly hasCompleteDerivedFields = computed(() => {
		const company = this.confirmedCompany();
		return (
			company !== null &&
			[company.region?.name, company.subregion?.name, company.businessUnit?.name].every(
				value => !!value?.trim().length,
			)
		);
	});

	/** Countries of the confirmed company's cluster; the location may sit outside the company's registered country. */
	readonly locationCountryOptions = computed<IDropdownOption[]>(() =>
		toSelectionOptions(this.clusterCountries()),
	);
	readonly operationOptions = computed<IDropdownOption[]>(() =>
		toSelectionOptions(this.countryOperations()),
	);
	readonly branchOptions = computed<IDropdownOption[]>(() => toSelectionOptions(this.companyBranches()));
	readonly backOfficeOptions = computed<IDropdownOption[]>(() =>
		toSelectionOptions(this.companyBackOffices()),
	);

	readonly locationCountryTooltip =
		"Select the country where the site is physically situated. It defaults to the company's registered country but can be overridden for cross-border operating companies; options are limited to the company's cluster.";
	readonly operationTooltip =
		'Select the operation that serves this location in the selected country. The Transit Location options depend on this selection.';
	readonly branchTooltip =
		'Select the operational branch responsible for day-to-day management, local procurement, and regional logistics. Options follow the confirmed company and the selected country, and are preselected when only one exists; Branch contributes to the Global Shop Code for Dufry-group locations.';
	readonly backOfficeTooltip =
		'Select the back-office (shared services hub) that handles invoicing, payroll, and stock replenishment for the location. Options follow the confirmed company and are preselected when only one exists; Back-Office contributes to the Global Shop Code for Dufry-group locations.';

	constructor() {
		const saved = this.siteCreationEditService.savedCompanySelection();
		if (saved) {
			this.confirmedCompany.set(saved.company);
			this.selectionForm.reset(toCompanySelectionFormValue(saved));
		}

		const isFormValid = formValidity(this.selectionForm);
		const hasValidForm = computed(() => isFormValid() && this.hasCompleteDerivedFields());
		const result = stepResult(hasValidForm, this.selectionForm, value =>
			toCompanySelectionStepResult(value, this.companySelectionLookupDTOs()),
		);
		this.siteCreationEditService.registerActiveStep({
			isValid: computed(() => hasValidForm() && result() !== null),
			result,
		});
		effect(
			() => {
				const required = this.isDufryCompany();
				const branch = this.selectionForm.controls.branch;
				const backOffice = this.selectionForm.controls.backOffice;
				setRequired(branch, required);
				setRequired(backOffice, required);

				if (required) {
					branch.enable();
					backOffice.enable();
				} else {
					branch.setValue(null, { emitEvent: false });
					backOffice.setValue(null, { emitEvent: false });
					branch.disable();
					backOffice.disable();
				}
			},
			{ allowSignalWrites: true },
		);

		// Operation and Branch depend on the location country.
		this.selectionForm.controls.country.valueChanges
			.pipe(distinctUntilChanged(), takeUntilDestroyed())
			.subscribe(() => this.selectionForm.patchValue({ operation: null, branch: null }));

		// Back-Office options follow the selected Branch.
		this.selectionForm.controls.branch.valueChanges
			.pipe(distinctUntilChanged(), takeUntilDestroyed())
			.subscribe(() => this.selectionForm.patchValue({ backOffice: null }));

		effect(
			() =>
				preselectSingleOption(
					this.selectionForm.controls.operation,
					this.operationOptions(),
					option => Number(option.key),
				),
			{ allowSignalWrites: true },
		);

		// Branch and Back-Office options are fetched per company, so preselection waits for the response.
		effect(
			() =>
				preselectSingleOption(this.selectionForm.controls.branch, this.branchOptions(), option =>
					Number(option.key),
				),
			{ allowSignalWrites: true },
		);
		effect(
			() =>
				preselectSingleOption(
					this.selectionForm.controls.backOffice,
					this.backOfficeOptions(),
					option => Number(option.key),
				),
			{ allowSignalWrites: true },
		);
	}

	onConfirmedCompanyChange(company: SCCompany | null): void {
		this.confirmedCompany.set(company);
		this.selectionForm.reset({
			company: company?.id ?? null,
			country: company?.country.id ?? null,
			operation: null,
			branch: null,
			backOffice: null,
		});
	}

	private companySelectionLookupDTOs(): CompanySelectionLookupDTOs {
		return {
			confirmedCompany: this.confirmedCompany(),
			countries: this.clusterCountries(),
			operations: this.countryOperations(),
			branches: this.companyBranches(),
			backOffices: this.companyBackOffices(),
		};
	}
}

function toSelectionOptions(entries: IdCodeNameDto[]): IDropdownOption[] {
	return entries.map(entry => ({
		key: entry.id,
		label: `${entry.code} - ${entry.name}`,
	}));
}
