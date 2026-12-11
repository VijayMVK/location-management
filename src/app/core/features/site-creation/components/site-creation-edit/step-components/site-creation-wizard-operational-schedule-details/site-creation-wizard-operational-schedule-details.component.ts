import {
	ChangeDetectionStrategy,
	Component,
	computed,
	effect,
	HostBinding,
	inject,
	untracked,
	ViewEncapsulation,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ErrorMessage } from '@avolta-ag/ng-library/components/error-message';
import { Fieldset } from '@avolta-ag/ng-library/components/fieldset';
import {
	Datepicker,
	FormField,
	InputNumberDirective,
	SingleSelect,
} from '@avolta-ag/ng-library/components/form-field';
import { Tooltip } from '@avolta-ag/ng-library/components/tooltip';
import { AccountService } from 'app/core/services/account.service';
import { MAX_SQM_VALUE } from 'app/shared/constants/units-of-measure.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import dayjs, { Dayjs } from 'dayjs/esm';
import { distinctUntilChanged, startWith } from 'rxjs';
import { ContextSummaryItem } from '../../context-summary';
import {
	OperationalScheduleDetailsFormValue,
	toOperationalScheduleDetailsDraftResult,
	toOperationalScheduleDetailsFormValue,
	toOperationalScheduleDetailsStepResult,
} from '../../models';
import { SiteCreationEditService } from '../../site-creation-edit.service';
import {
	formRawValue,
	formValidity,
	sortByCode,
	setApplicableAndReset,
	setRequired,
	stepResult,
	toCodeDescOptions,
} from '../../wizard-state.utils';
import { OperationalScheduleDetailsService } from './operational-schedule-details.service';
import {
	findCountryCurrency,
	OPENED_SHOP_STATUS_CODE,
	PLANNED_SHOP_STATUS_CODE,
} from './operational-schedule.constants';

@Component({
	selector: 'app-site-creation-wizard-operational-schedule-details',
	standalone: true,
	imports: [
		ReactiveFormsModule,
		Fieldset,
		FormField,
		SingleSelect,
		InputNumberDirective,
		Datepicker,
		ErrorMessage,
		Tooltip,
	],
	templateUrl: './site-creation-wizard-operational-schedule-details.component.html',
	styleUrls: ['../../wizard-form-common.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationWizardOperationalScheduleDetailsComponent {
	@HostBinding('class') readonly hostClass =
		'site-creation-wizard-step site-creation-wizard-operational-schedule-details';

	private readonly siteCreationEditService = inject(SiteCreationEditService);
	private readonly operationalScheduleDetailsService = inject(OperationalScheduleDetailsService);
	private readonly savedCompanySelection = computed(
		() => this.siteCreationEditService.savedCompanySelection()!,
	);
	private readonly country = computed(() => this.savedCompanySelection().country);
	readonly contextSummaryItems = computed<ContextSummaryItem[]>(() => [
		{
			label: 'Country',
			value: `${this.country().code} - ${this.country().name}`,
			info: 'Step 1 Context; Country preselects currency.',
		},
	]);

	private readonly formBuilder = inject(FormBuilder).nonNullable;
	readonly minimumProjectedOpeningDate = dayjs.utc(dayjs().add(1, 'day').format('YYYY-MM-DD'));

	readonly operationalDetailsForm: FormGroup<{
		[Key in keyof OperationalScheduleDetailsFormValue]: FormControl<
			OperationalScheduleDetailsFormValue[Key]
		>;
	}> = this.formBuilder.group({
		reportingCurrency: this.formBuilder.control<string | null>(null, Validators.required),
		totalOperationalSpace: this.formBuilder.control<number | null>(null, [
			Validators.required,
			Validators.min(0),
			Validators.max(MAX_SQM_VALUE),
		]),
		pex: this.formBuilder.control<string | null>(null, Validators.required),
		locationStatus: this.formBuilder.control<string | null>(null, Validators.required),
		openingDate: this.formBuilder.control<Dayjs | null>({ value: null, disabled: true }),
		projectedOpeningDate: this.formBuilder.control<Dayjs | null>(
			{ value: null, disabled: true },
			control => {
				const value: Dayjs | null = control.value;
				if (value === null) {
					return null;
				}
				return value.isValid() && value.format('YYYY-MM-DD') > dayjs().format('YYYY-MM-DD')
					? null
					: { projectedOpeningDateNotFuture: true };
			},
		),
		reportingActiveStatus: this.formBuilder.control<string | null>(
			{
				value: 'ACTIVE',
				disabled: !inject(AccountService).hasAuthority(USER_ROLE_TYPES.LOCATION_SUPERVISOR),
			},
			Validators.required,
		),
	});
	private readonly formValue = formRawValue(this.operationalDetailsForm);
	readonly isOpeningDateRequired = computed(
		() => this.formValue().locationStatus === OPENED_SHOP_STATUS_CODE,
	);
	readonly isProjectedOpeningDateRequired = computed(
		() => this.formValue().locationStatus === PLANNED_SHOP_STATUS_CODE,
	);

	private readonly currenciesResponse = toSignal(
		this.operationalScheduleDetailsService.getLocalSellingCurrencies(),
	);
	private readonly currencies = computed(() => this.currenciesResponse() ?? []);
	// Country-currency defaults use API order; sort only the displayed options.
	readonly reportingCurrencyOptions = computed(() => toCodeDescOptions(sortByCode(this.currencies())));
	private readonly countryCurrency = computed(() => findCountryCurrency(this.currencies(), this.country()));
	readonly pexOptions = toSignal(this.operationalScheduleDetailsService.getPexOptions(), {
		initialValue: [],
	});
	private readonly locationStatusesResponse = toSignal(
		this.operationalScheduleDetailsService.getLocationStatuses(),
	);
	private readonly locationStatuses = computed(() => this.locationStatusesResponse() ?? []);
	readonly isReadyForDraft = computed(
		() => this.currenciesResponse() !== undefined && this.locationStatusesResponse() !== undefined,
	);
	readonly locationStatusOptions = computed(() => toCodeDescOptions(this.locationStatuses()));
	readonly reportingActiveStatusOptions = toSignal(
		this.operationalScheduleDetailsService.getReportingActiveStatuses(),
		{
			initialValue: [],
		},
	);

	readonly maximumSpaceSqm = MAX_SQM_VALUE;

	readonly reportingCurrencyFieldTooltip =
		'Select the currency used for financial reporting, separate from the currency accepted at POS.';
	readonly totalOperationalSpaceFieldTooltip =
		'Enter the trading or customer-accessible operational area used for productivity and sales-per-area metrics.';
	readonly pexFieldTooltip =
		'Indicate whether PEX applies; this field is mandatory and independent from ERP applicability.';
	readonly locationStatusFieldTooltip =
		'Select the initial lifecycle state. Open requires Opening Date; Planned requires Projected Opening Date.';
	readonly openingDateFieldTooltip =
		'Enter the first commercial trading date. Mandatory only when Location Status is Open.';
	readonly projectedOpeningDateFieldTooltip =
		'Enter the expected first commercial trading date, tomorrow or later. Mandatory only when Location Status is Planned.';
	readonly reportingActiveStatusFieldTooltip =
		'Choose whether the location is included in downstream reporting, independently of Location Status and its date requirements. Defaults to Active. Only Location Supervisors can edit.';

	constructor() {
		const saved = this.siteCreationEditService.savedOperationalScheduleDetails();
		if (saved) {
			this.operationalDetailsForm.reset(toOperationalScheduleDetailsFormValue(saved));
		}
		const { locationStatus, openingDate, projectedOpeningDate } = this.operationalDetailsForm.controls;
		locationStatus.valueChanges
			.pipe(startWith(locationStatus.value), distinctUntilChanged(), takeUntilDestroyed())
			.subscribe(status => {
				const isOpen = status === OPENED_SHOP_STATUS_CODE;
				const isPlanned = status === PLANNED_SHOP_STATUS_CODE;
				setRequired(openingDate, isOpen);
				setApplicableAndReset(openingDate, isOpen, null);
				setRequired(projectedOpeningDate, isPlanned);
				setApplicableAndReset(projectedOpeningDate, isPlanned, null);
				if (isPlanned && projectedOpeningDate.hasError('projectedOpeningDateNotFuture')) {
					projectedOpeningDate.markAsTouched();
				}
			});
		const formIsValid = formValidity(this.operationalDetailsForm);
		const result = stepResult(formIsValid, this.operationalDetailsForm, value =>
			toOperationalScheduleDetailsStepResult(value, {
				currencies: this.currencies(),
				locationStatuses: this.locationStatuses(),
			}),
		);
		const isValid = computed(() => formIsValid() && result() !== null);
		this.siteCreationEditService.registerActiveStep({
			contextSummaryItems: this.contextSummaryItems,
			isValid,
			isReadyForDraft: this.isReadyForDraft,
			result: computed(() => (isValid() ? result() : null)),
			getDraftResult: () =>
				toOperationalScheduleDetailsDraftResult(this.operationalDetailsForm.getRawValue(), {
					currencies: this.currencies(),
					locationStatuses: this.locationStatuses(),
				}),
		});
		effect(
			() => {
				const currency = this.countryCurrency();
				if (!currency) {
					return;
				}
				untracked(() => {
					const control = this.operationalDetailsForm.controls.reportingCurrency;
					if (control.pristine && control.value === null) {
						control.setValue(currency.code);
					}
				});
			},
			{ allowSignalWrites: true },
		);
	}
}
