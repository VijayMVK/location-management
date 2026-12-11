import {
	IS_24_HOURS_NO_VALUE,
	Is24HoursValue,
	isScheduleDisabledByIs24Hours,
} from 'app/shared/constants/binary-options.constants';
import {
	ChangeDetectionStrategy,
	Component,
	computed,
	effect,
	HostBinding,
	inject,
	signal,
	untracked,
	ViewEncapsulation,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Alert } from '@avolta-ag/ng-library/components/alert';
import { Checkbox } from '@avolta-ag/ng-library/components/checkbox';
import { ErrorMessage } from '@avolta-ag/ng-library/components/error-message';
import { Fieldset } from '@avolta-ag/ng-library/components/fieldset';
import {
	FormField,
	InputDirective,
	InputNumberDirective,
	SingleSelect,
} from '@avolta-ag/ng-library/components/form-field';
import { Tooltip } from '@avolta-ag/ng-library/components/tooltip';
import { LOCATION_BRANDS } from 'app/shared/constants/location-management-form.constants';
import { CORE_MAIN, FOOD_AND_BEVERAGE } from 'app/shared/constants/shop-types.constants';
import { MAX_SQM_VALUE } from 'app/shared/constants/units-of-measure.constants';
import { map } from 'rxjs';
import {
	dependentOptions,
	formRawValue,
	formValidity,
	hasOptionsForLookup,
	optionsForLookup,
	sameLookupFields,
	setApplicableAndReset,
	stepResult,
	syncDependentSelect,
	sortByCode,
	toCodeDescOptions,
	toCodeOptions,
	toConfiguredBrandOptions,
	toLookupOptions,
} from '../..';
import { ContextSummaryItem } from '../../context-summary';
import {
	EnrichmentFormValue,
	EnrichmentLookupDTOs,
	IdCodeDescriptionDto,
	LocationWorkingDay,
	toEnrichmentFormValue,
	toEnrichmentStepResult,
} from '../../models';
import { SiteCreationEditService } from '../../site-creation-edit.service';
import { findCountryCurrency } from '../site-creation-wizard-operational-schedule-details/operational-schedule.constants';
import { EnrichmentService } from './enrichment.service';
import { ServerSideMultiSelectComponent } from './server-side-select/server-side-multi-select/server-side-multi-select.component';
import { ServerSideSingleSelectComponent } from './server-side-select/server-side-single-select/server-side-single-select.component';
import { WeekTimeSettingComponent } from './week-time-setting/week-time-setting.component';

interface LocationBrandLookup {
	siteTypeLevel2: string;
	businessType: string;
}

const sameLocationBrandLookup = sameLookupFields<LocationBrandLookup>('siteTypeLevel2', 'businessType');

@Component({
	selector: 'app-site-creation-wizard-enrichment',
	standalone: true,
	imports: [
		ReactiveFormsModule,
		Fieldset,
		FormField,
		InputDirective,
		InputNumberDirective,
		SingleSelect,
		ErrorMessage,
		Checkbox,
		Tooltip,
		Alert,
		WeekTimeSettingComponent,
		ServerSideSingleSelectComponent,
		ServerSideMultiSelectComponent,
	],
	templateUrl: './site-creation-wizard-enrichment.component.html',
	styleUrls: ['../../wizard-form-common.scss', './site-creation-wizard-enrichment.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationWizardEnrichmentComponent {
	@HostBinding('class') readonly hostClass = 'site-creation-wizard-step site-creation-wizard-enrichment';

	private readonly siteCreationEditService = inject(SiteCreationEditService);
	private readonly enrichmentService = inject(EnrichmentService);
	private readonly formBuilder = inject(FormBuilder).nonNullable;
	readonly canSkipEnrichment = this.siteCreationEditService.canSkipEnrichment;
	readonly skipInfoDismissed = signal(false);
	readonly locationBrandInfoDismissed = signal(false);

	readonly enrichmentForm: FormGroup<{
		[Key in keyof EnrichmentFormValue]: FormControl<EnrichmentFormValue[Key]>;
	}> = this.formBuilder.group({
		localSellingCurrency: this.formBuilder.control<string | null>(null),
		numberOfPosDeployed: this.formBuilder.control<number | null>(null, [
			Validators.min(0),
			Validators.max(1000),
		]),
		totalContractualSpace: this.formBuilder.control<number | null>(null, [
			Validators.min(0),
			Validators.max(MAX_SQM_VALUE),
		]),
		contractCode: this.formBuilder.control<string | null>(null),
		contractDescription: this.formBuilder.control<string | null>(null),
		landlordCode: this.formBuilder.control<string | null>(null),
		landlordDescription: this.formBuilder.control<string | null>(null),
		posTechnology: this.formBuilder.control<string | null>(null),
		posTechnologyType: this.formBuilder.control<string | null>(null),
		is24HoursValue: this.formBuilder.control<Is24HoursValue>(IS_24_HOURS_NO_VALUE),
		locationWorkingDays: this.formBuilder.control<LocationWorkingDay[]>([]),
		gpsLatitude: this.formBuilder.control<number | null>(null, [Validators.min(-90), Validators.max(90)]),
		gpsLongitude: this.formBuilder.control<number | null>(null, [
			Validators.min(-180),
			Validators.max(180),
		]),
		locationBrand: this.formBuilder.control<string | null>(null),
		avoltaRetailBrand: this.formBuilder.control<string | null>(null),
		avoltaFbBrand: this.formBuilder.control<string | null>(null),
		externalRetailMonobrand: this.formBuilder.control<string | null>(null),
		externalFbMonobrand: this.formBuilder.control<string | null>(null),
		externalRetailMultibrands: this.formBuilder.control<string[] | null>(null),
		externalFbMultibrands: this.formBuilder.control<string[] | null>(null),
		serviceFormat: this.formBuilder.control<string | null>(null),
		kitchenConcept: this.formBuilder.control<string | null>(null),
		isMainShopWalkthrough: this.formBuilder.control(false),
		operationsGrouping: this.formBuilder.control<string | null>(null, [Validators.maxLength(100)]),
	});

	private readonly formValue = formRawValue(this.enrichmentForm);

	private readonly country = computed(
		() => this.siteCreationEditService.savedCompanySelection()?.country ?? null,
	);
	private readonly classificationContext = this.siteCreationEditService.savedLocationClassification;
	private readonly businessType = computed(() => this.classificationContext()?.businessType ?? null);
	private readonly siteTypeLevel2 = computed(() => this.classificationContext()?.siteType2 ?? null);
	private readonly shopType = computed(() => this.classificationContext()?.shopType?.code ?? null);
	readonly savedLocationWorkingDays = computed(
		() => this.siteCreationEditService.savedEnrichment()?.locationWorkingDays ?? null,
	);
	readonly contextSummaryItems = computed<ContextSummaryItem[]>(() => {
		const country = this.country();
		return [
			{
				label: 'Country',
				value: country ? `${country.code} - ${country.name}` : 'Not yet provided',
				info: 'Step 1 Context; Country preselects Local Selling Currency.',
			},
			{
				label: 'Business Type',
				value: this.businessType() ?? 'Not yet provided',
				info: 'Business Type is captured in Step 2 and controls which enrichment brand and F&B fields are available.',
			},
			{
				label: 'Site type Level 2',
				value: this.siteTypeLevel2() ?? 'Not yet provided',
				info: 'Site type Level 2 is captured in Step 2 and controls which enrichment brand and F&B fields are available.',
			},
			{
				label: 'Shop Type',
				value: this.shopType() ?? 'Not yet provided',
				info: 'Shop Type is captured in Step 2; Service Format and Kitchen Concept are available only for Food & Beverage shops.',
			},
		];
	});

	private readonly posTechnology = computed(() => this.formValue().posTechnology ?? null);
	private readonly locationBrand = computed(() => this.formValue().locationBrand || null);
	readonly hasApplicableLocationBrand = computed(
		() => this.locationBrand() !== null && this.locationBrand() !== LOCATION_BRANDS.NOT_APPLICABLE,
	);
	readonly is24HoursValue = computed(() => this.formValue().is24HoursValue);
	readonly isScheduleDisabled = computed(() => isScheduleDisabledByIs24Hours(this.is24HoursValue()));
	readonly maximumSpaceSqm = MAX_SQM_VALUE;
	readonly showAvoltaRetailBrand = computed(
		() => this.locationBrand() === LOCATION_BRANDS.AVOLTA_BRAND,
	);
	readonly showAvoltaFbBrand = computed(() => this.locationBrand() === LOCATION_BRANDS.AVOLTA_FB_BRAND);
	readonly showExternalRetailMonobrand = computed(
		() => this.locationBrand() === LOCATION_BRANDS.EXTERNAL_RETAIL_MONOBRAND,
	);
	readonly showExternalFbMonobrand = computed(
		() => this.locationBrand() === LOCATION_BRANDS.EXTERNAL_FB_MONOBRAND,
	);
	readonly showExternalRetailMultibrand = computed(
		() => this.locationBrand() === LOCATION_BRANDS.EXTERNAL_RETAIL_MULTIBRAND,
	);
	readonly showExternalFbMultibrand = computed(
		() => this.locationBrand() === LOCATION_BRANDS.EXTERNAL_FB_MULTIBRAND,
	);
	readonly isMainShopWalkthroughApplicable = computed(() => this.shopType() === CORE_MAIN);
	readonly isFoodAndBeverageShop = computed(() => this.shopType() === FOOD_AND_BEVERAGE);

	private readonly currencies = toSignal(this.enrichmentService.getCurrencies(), { initialValue: [] });
	private readonly countryCurrency = computed(() => findCountryCurrency(this.currencies(), this.country()));
	readonly posTechnologyOptions = toSignal(this.enrichmentService.getPosTechnologies(), {
		initialValue: [],
	});
	private readonly posTechnologyTypeOptionsData = toSignal(this.enrichmentService.getPosTechnologyTypes());
	readonly savedExternalRetailMonobrand =
		this.siteCreationEditService.savedEnrichment()?.externalRetailMonobrand ?? null;
	private readonly externalRetailMonobrands = signal<IdCodeDescriptionDto[]>(
		this.savedExternalRetailMonobrand ? [this.savedExternalRetailMonobrand] : [],
	);
	readonly loadExternalRetailMonobrands = (page: number, size: number, query: string) =>
		this.enrichmentService.getExternalRetailMonobrands(page, size, query);
	readonly savedExternalRetailMultibrands =
		this.siteCreationEditService.savedEnrichment()?.externalRetailMultibrands ?? [];
	private readonly externalRetailMultibrands = signal<IdCodeDescriptionDto[]>(
		this.savedExternalRetailMultibrands,
	);
	readonly loadExternalRetailMultibrands = (page: number, size: number, query: string) =>
		this.enrichmentService.getExternalMultibrands(page, size, query);
	readonly savedExternalFbMultibrands =
		this.siteCreationEditService.savedEnrichment()?.externalFbMultibrands?.map(brand => ({
			...brand,
			description: brand.code,
		})) ?? [];
	private readonly externalFbMultibrands = signal<IdCodeDescriptionDto[]>(this.savedExternalFbMultibrands);
	readonly loadExternalFbMultibrands = (page: number, size: number, query: string) =>
		this.enrichmentService.getExternalFbMultibrands(
			LOCATION_BRANDS.EXTERNAL_FB_MULTIBRAND,
			page,
			size,
			query,
		);
	private readonly avoltaRetailBrandLookup = computed(() =>
		this.showAvoltaRetailBrand() ? this.locationBrand() : null,
	);
	private readonly avoltaFbBrandLookup = computed(() =>
		this.showAvoltaFbBrand() ? this.locationBrand() : null,
	);
	private readonly externalFbMonobrandLookup = computed(() =>
		this.showExternalFbMonobrand() ? this.locationBrand() : null,
	);
	private readonly avoltaRetailBrandResponse = dependentOptions(this.avoltaRetailBrandLookup, () =>
		this.enrichmentService.getAvoltaRetailBrands(),
	);

	private readonly locationBrandLookup = computed<LocationBrandLookup | null>(() => {
		const siteTypeLevel2 = this.siteTypeLevel2();
		const businessType = this.businessType();
		return siteTypeLevel2 && businessType ? { siteTypeLevel2, businessType } : null;
	});
	private readonly locationBrandResponse = dependentOptions(
		this.locationBrandLookup,
		lookup => this.enrichmentService.getLocationBrands(lookup.siteTypeLevel2, lookup.businessType),
		sameLocationBrandLookup,
	);
	private readonly avoltaFbBrandResponse = dependentOptions(this.avoltaFbBrandLookup, locationBrand =>
		this.enrichmentService.getAvoltaFbBrands(locationBrand),
	);
	private readonly externalFbMonobrandResponse = dependentOptions(
		this.externalFbMonobrandLookup,
		locationBrand => this.enrichmentService.getExternalFbMonobrands(locationBrand),
	);
	private readonly serviceFormatResponse = dependentOptions(this.shopType, shopType =>
		this.enrichmentService.getServiceFormats(shopType),
	);
	private readonly kitchenConceptResponse = dependentOptions(this.shopType, shopType =>
		this.enrichmentService.getKitchenConcepts(shopType),
	);
	private readonly areSelectedLookupOptionsLoaded = computed(
		() =>
			this.posTechnologyTypeOptionsData() !== undefined &&
			hasOptionsForLookup(this.serviceFormatResponse(), this.shopType()) &&
			hasOptionsForLookup(this.kitchenConceptResponse(), this.shopType()),
	);
	readonly isReadyForDraft = computed(
		() =>
			this.areSelectedLookupOptionsLoaded() &&
			(!this.showAvoltaRetailBrand() ||
				hasOptionsForLookup(this.avoltaRetailBrandResponse(), this.avoltaRetailBrandLookup())) &&
			(!this.showAvoltaFbBrand() ||
				hasOptionsForLookup(this.avoltaFbBrandResponse(), this.avoltaFbBrandLookup())) &&
			(!this.showExternalFbMonobrand() ||
				hasOptionsForLookup(this.externalFbMonobrandResponse(), this.externalFbMonobrandLookup())),
	);

	// Country-currency defaults use API order; sort only the displayed options.
	readonly localSellingCurrencyOptions = computed(() => toCodeDescOptions(sortByCode(this.currencies())));
	readonly posTechnologyTypeOptions = computed(() =>
		this.posTechnology() ? this.posTechnologyTypeOptionsData() ?? [] : [],
	);
	readonly avoltaRetailBrandOptions = computed(() =>
		toConfiguredBrandOptions(optionsForLookup(this.avoltaRetailBrandResponse(), this.avoltaRetailBrandLookup())),
	);
	readonly locationBrandOptions = computed(() =>
		optionsForLookup(this.locationBrandResponse(), this.locationBrandLookup(), sameLocationBrandLookup),
	);
	private readonly applicableLocationBrandOptions = computed(() =>
		this.locationBrandOptions().filter(option => option.key !== LOCATION_BRANDS.NOT_APPLICABLE),
	);
	readonly hasApplicableLocationBrandOptions = computed(
		() => this.applicableLocationBrandOptions().length > 0,
	);
	readonly avoltaFbBrandOptions = computed(() =>
		toConfiguredBrandOptions(optionsForLookup(this.avoltaFbBrandResponse(), this.avoltaFbBrandLookup())),
	);
	readonly externalFbMonobrandOptions = computed(() =>
		toConfiguredBrandOptions(optionsForLookup(this.externalFbMonobrandResponse(), this.externalFbMonobrandLookup())),
	);
	readonly serviceFormatOptions = computed(() =>
		toCodeOptions(optionsForLookup(this.serviceFormatResponse(), this.shopType())),
	);
	readonly kitchenConceptOptions = computed(() =>
		toCodeOptions(optionsForLookup(this.kitchenConceptResponse(), this.shopType())),
	);

	readonly localSellingCurrencyTooltip = 'Select the currency accepted at POS for customer transactions.';
	readonly numberOfPosDeployedTooltip =
		'Enter the active POS register count used for licensing, support, and transaction-capacity planning.';
	readonly totalContractualSpaceTooltip =
		'Enter the concession or lease contractual area used for rent and space reporting.';
	readonly posTechnologyTooltip =
		'Select the POS platform so IT can manage price books, tax tables, hardware, and payment compliance.';
	readonly isOpen247Tooltip =
		'Indicate whether the location trades continuously for staffing, directories, and POS batch scheduling.';
	readonly gpsLatitudeTooltip = 'Enter a latitude between -90 and 90 with up to six decimal places.';
	readonly gpsLongitudeTooltip = 'Enter a longitude between -180 and 180 with up to six decimal places.';
	readonly contractCodeTooltip = 'Enter the code identifying the contract for this location.';
	readonly contractDescriptionTooltip = 'Enter a description of the contract for this location.';
	readonly landlordCodeTooltip = 'Enter the code identifying the landlord for this location.';
	readonly landlordDescriptionTooltip = 'Enter a description of the landlord for this location.';
	readonly locationBrandTooltip =
		'Select the primary concept or brand assigned to the location. Location Brand determines which dependent brand field is available; Avolta brands also depend on Location Type and Business Type.';

	readonly locationBrandSelectionInfo = computed(() => {
		const brands = this.applicableLocationBrandOptions().map(option => option.label);
		if (brands.length === 0) {
			return 'Select Location Brand to access the corresponding brand fields.';
		}
		return `Select Location Brand to gain access to the following fields: ${brands.join(', ')}.`;
	});

	readonly isMainShopWalkthroughTooltip = computed(() =>
		this.isMainShopWalkthroughApplicable()
			? 'Indicate whether the Core Main shop is a walkthrough concept.'
			: `Available only when Shop Type = ${CORE_MAIN}.`,
	);

	readonly posTechnologyTypeTooltip = computed(() =>
		this.posTechnologyTypeOptions().length > 0
			? 'Select the physical POS deployment type for this location.'
			: 'Available once a POS Technology is selected; options come from the POS Technology Type catalog.',
	);
	readonly avoltaRetailBrandTooltip = 'Select the Avolta Retail brand for Retail context.';
	readonly avoltaFbBrandTooltip = 'Select the Avolta F&B brand for F&B context.';
	readonly serviceFormatTooltip = computed(() =>
		this.isFoodAndBeverageShop()
			? 'Select the Service Format for this Food & Beverage shop.'
			: `Available only when Shop Type = ${FOOD_AND_BEVERAGE}.`,
	);
	readonly kitchenConceptTooltip = computed(() =>
		this.isFoodAndBeverageShop()
			? 'Select the Kitchen Concept for this Food & Beverage shop.'
			: `Available only when Shop Type = ${FOOD_AND_BEVERAGE}.`,
	);

	constructor() {
		effect(() => {
			if (!this.canSkipEnrichment()) {
				this.skipInfoDismissed.set(false);
			}
			if (!this.hasApplicableLocationBrandOptions()) {
				this.locationBrandInfoDismissed.set(false);
			}
		}, { allowSignalWrites: true });

		const saved = this.siteCreationEditService.savedEnrichment();
		if (saved) {
			this.enrichmentForm.reset(toEnrichmentFormValue(saved));
		}
		const { is24HoursValue, locationWorkingDays } = this.enrichmentForm.controls;
		const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/;
		locationWorkingDays.addValidators(() =>
			!isScheduleDisabledByIs24Hours(is24HoursValue.value) &&
			locationWorkingDays.value.some(
				day => day.open && (!timePattern.test(day.openingHour) || !timePattern.test(day.closingHour)),
			)
				? { requiredWorkingDayTimes: true }
				: null,
		);
		locationWorkingDays.updateValueAndValidity();
		is24HoursValue.valueChanges
			.pipe(takeUntilDestroyed())
			.subscribe(() => locationWorkingDays.updateValueAndValidity());
		const isFormValid = formValidity(this.enrichmentForm);
		const isUntouched = toSignal(
			this.enrichmentForm.events.pipe(map(() => this.enrichmentForm.pristine)),
			{ initialValue: this.enrichmentForm.pristine },
		);
		const result = stepResult(isFormValid, this.enrichmentForm, value =>
			toEnrichmentStepResult(
				value,
				this.enrichmentLookupDTOs(),
				this.siteCreationEditService.savedEnrichment(),
			),
		);
		this.siteCreationEditService.registerActiveStep({
			contextSummaryItems: this.contextSummaryItems,
			isValid: isFormValid,
			isReadyForDraft: this.isReadyForDraft,
			result,
			isUntouched,
			getDraftResult: () =>
				toEnrichmentStepResult(
					this.enrichmentForm.getRawValue(),
					this.enrichmentLookupDTOs(),
					this.siteCreationEditService.savedEnrichment(),
				),
		});

		effect(
			() => {
				const currency = this.countryCurrency();
				if (!currency) {
					return;
				}
				untracked(() => {
					const control = this.enrichmentForm.controls.localSellingCurrency;
					if (control.pristine && control.value === null) {
						control.setValue(currency.code);
					}
				});
			},
			{ allowSignalWrites: true },
		);
		effect(
			() => {
				const controls = this.enrichmentForm.controls;
				setApplicableAndReset(controls.avoltaRetailBrand, this.showAvoltaRetailBrand(), null);
				setApplicableAndReset(controls.avoltaFbBrand, this.showAvoltaFbBrand(), null);
				setApplicableAndReset(
					controls.externalRetailMonobrand,
					this.showExternalRetailMonobrand(),
					null,
				);
				setApplicableAndReset(
					controls.externalFbMonobrand,
					this.showExternalFbMonobrand(),
					null,
				);
				setApplicableAndReset(
					controls.externalRetailMultibrands,
					this.showExternalRetailMultibrand(),
					null,
				);
				setApplicableAndReset(
					controls.externalFbMultibrands,
					this.showExternalFbMultibrand(),
					null,
				);
			},
			{ allowSignalWrites: true },
		);
		effect(
			() => {
				setApplicableAndReset(
					this.enrichmentForm.controls.isMainShopWalkthrough,
					this.isMainShopWalkthroughApplicable(),
					false,
				);
			},
			{ allowSignalWrites: true },
		);
		effect(
			() => {
				if (!this.areSelectedLookupOptionsLoaded()) {
					return;
				}
				const controls = this.enrichmentForm.controls;

				setApplicableAndReset(
					controls.posTechnologyType,
					this.posTechnologyTypeOptions().length > 0,
					null,
				);
				setApplicableAndReset(controls.serviceFormat, this.isFoodAndBeverageShop(), null);
				setApplicableAndReset(controls.kitchenConcept, this.isFoodAndBeverageShop(), null);
			},
			{ allowSignalWrites: true },
		);

		const controls = this.enrichmentForm.controls;
		syncDependentSelect({
			control: controls.posTechnology,
			options: this.posTechnologyOptions,
		});
		syncDependentSelect({
			control: controls.locationBrand,
			options: this.locationBrandOptions,
			lookup: this.locationBrandLookup,
			isSameLookup: sameLocationBrandLookup,
		});
		syncDependentSelect({
			control: controls.serviceFormat,
			options: this.serviceFormatOptions,
			lookup: this.shopType,
		});
		syncDependentSelect({
			control: controls.kitchenConcept,
			options: this.kitchenConceptOptions,
			lookup: this.shopType,
		});
		syncDependentSelect({
			control: controls.posTechnologyType,
			options: this.posTechnologyTypeOptions,
			lookup: this.posTechnology,
		});
		syncDependentSelect({
			control: controls.avoltaFbBrand,
			options: this.avoltaFbBrandOptions,
			lookup: this.avoltaFbBrandLookup,
		});
		syncDependentSelect({
			control: controls.externalFbMonobrand,
			options: this.externalFbMonobrandOptions,
			lookup: this.externalFbMonobrandLookup,
		});
	}

	private enrichmentLookupDTOs(): EnrichmentLookupDTOs {
		return {
			currencies: this.currencies(),
			avoltaRetailBrands: optionsForLookup(
				this.avoltaRetailBrandResponse(),
				this.avoltaRetailBrandLookup(),
			),
			avoltaFbBrands: optionsForLookup(this.avoltaFbBrandResponse(), this.avoltaFbBrandLookup()),
			externalRetailMonobrands: this.externalRetailMonobrands(),
			externalFbMonobrands: optionsForLookup(
				this.externalFbMonobrandResponse(),
				this.externalFbMonobrandLookup(),
			),
			externalRetailMultibrands: this.externalRetailMultibrands(),
			externalFbMultibrands: this.externalFbMultibrands(),
			serviceFormats: optionsForLookup(this.serviceFormatResponse(), this.shopType()),
			kitchenConcepts: optionsForLookup(this.kitchenConceptResponse(), this.shopType()),
		};
	}

	/** Updates the parent form with the weekly editor's serialized schedule. */
	onIs24HoursValueChange(value: Is24HoursValue): void {
		this.enrichmentForm.controls.is24HoursValue.setValue(value);
		this.enrichmentForm.controls.is24HoursValue.markAsDirty();
	}

	onWorkingDaysChange(workingDays: LocationWorkingDay[]): void {
		this.enrichmentForm.controls.locationWorkingDays.setValue(workingDays);
	}

	/** Marks schedule edits as user changes without treating initialization as an edit. */
	onWorkingDaysEdited(): void {
		this.enrichmentForm.controls.locationWorkingDays.markAsDirty();
	}

	/** Receives loaded and retained brand DTOs for the enrichment payload. */
	onExternalRetailMonobrandOptionsLoaded(options: IdCodeDescriptionDto[]): void {
		this.externalRetailMonobrands.set(options);
	}

	/** Receives loaded and retained multibrand DTOs for the enrichment payload. */
	onExternalRetailMultibrandOptionsLoaded(options: IdCodeDescriptionDto[]): void {
		this.externalRetailMultibrands.set(options);
	}

	/** Receives loaded and retained F&B multibrand DTOs for the enrichment payload. */
	onExternalFbMultibrandOptionsLoaded(options: IdCodeDescriptionDto[]): void {
		this.externalFbMultibrands.set(options);
	}
}
