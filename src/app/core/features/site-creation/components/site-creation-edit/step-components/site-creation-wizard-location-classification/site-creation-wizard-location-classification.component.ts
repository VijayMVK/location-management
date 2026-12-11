import {
	ChangeDetectionStrategy,
	Component,
	computed,
	effect,
	HostBinding,
	inject,
	ViewEncapsulation,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Checkbox } from '@avolta-ag/ng-library/components/checkbox';
import { ErrorMessage } from '@avolta-ag/ng-library/components/error-message';
import { Fieldset } from '@avolta-ag/ng-library/components/fieldset';
import { FormField, InputDirective, SingleSelect } from '@avolta-ag/ng-library/components/form-field';
import { Tooltip } from '@avolta-ag/ng-library/components/tooltip';
import { ADMIN_SALES_TYPE, NOT_APPLICABLE } from '.';
import {
	dependentOptions,
	formRawValue,
	formValidity,
	hasOptionsForLookup,
	optionsForLookup,
	preselectSingleOption,
	sameLookupFields,
	setApplicable,
	setApplicableAndReset,
	setRequired,
	stepResult,
	syncDependentSelect,
	toLookupOptions,
} from '../..';
import { ContextSummaryItem } from '../../context-summary';
import {
	LocationClassificationFormValue,
	LocationClassificationLookupDTOs,
	toLocationClassificationDraftResult,
	toLocationClassificationFormValue,
	toLocationClassificationStepResult,
} from '../../models';
import { SiteCreationEditService } from '../../site-creation-edit.service';
import { ReferenceSiteDTO } from './reference-site-grid';
import { ReferenceSiteTableSelectField } from './reference-site-table-select-field/reference-site-table-select-field';
import { LocationClassificationService } from './site-creation-wizard-location-classification-data.service';

interface TaxationTypeLookup {
	salesType: string;
	businessType: string;
	hybridFlag: boolean;
}

interface ShopGradeLookup {
	siteTypeLevel2: string;
	salesType: string;
}

const sameTaxationLookup = sameLookupFields<TaxationTypeLookup>('salesType', 'businessType', 'hybridFlag');
const sameShopGradeLookup = sameLookupFields<ShopGradeLookup>('siteTypeLevel2', 'salesType');
export const ADMINISTRATION_SITE_TYPE = 'Administration';
export const WAREHOUSE_SITE_TYPE = 'Warehouse';
export const KITCHEN_SITE_TYPE = 'Kitchen';
export const SHOP_ADMIN_SITE_TYPE = 'Shop Admin';
export const SHOP_SITE_TYPE = 'Shop';
export const DEFAULT_COST_CENTER_CATEGORY = 'A - SHOPS';

@Component({
	selector: 'app-site-creation-wizard-location-classification',
	standalone: true,
	imports: [
		ReactiveFormsModule,
		Fieldset,
		FormField,
		InputDirective,
		SingleSelect,
		ErrorMessage,
		Tooltip,
		Checkbox,
		ReferenceSiteTableSelectField,
	],
	templateUrl: './site-creation-wizard-location-classification.component.html',
	styleUrls: [
		'../../wizard-form-common.scss',
		'./site-creation-wizard-location-classification.component.scss',
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationWizardLocationClassificationComponent {
	@HostBinding('class') readonly hostClass =
		'site-creation-wizard-step site-creation-wizard-location-classification';

	private readonly siteCreationEditService = inject(SiteCreationEditService);
	private readonly locationClassificationService = inject(LocationClassificationService);
	private readonly formBuilder = inject(FormBuilder).nonNullable;

	readonly classificationForm: FormGroup<{
		[Key in keyof LocationClassificationFormValue]: FormControl<LocationClassificationFormValue[Key]>;
	}> = this.formBuilder.group({
		siteType: this.formBuilder.control<LocationClassificationFormValue['siteType']>(
			null,
			Validators.required,
		),
		siteTypeLevel2: this.formBuilder.control<LocationClassificationFormValue['siteTypeLevel2']>(
			null,
			Validators.required,
		),
		businessType: this.formBuilder.control<LocationClassificationFormValue['businessType']>(
			null,
			Validators.required,
		),
		businessTypeLevel2: this.formBuilder.control<string | null>(null),
		salesType: this.formBuilder.control<string | null>(null),
		globalName: this.formBuilder.control('', [
			Validators.required,
			Validators.pattern(/\S/),
			Validators.maxLength(33),
		]),
		hybridFlag: this.formBuilder.control(false),
		isFranchise: this.formBuilder.control(false),
		subcontractorEquity: this.formBuilder.control(false, Validators.required),
		profitCenterLayer: this.formBuilder.control<string | null>(null, Validators.required),
		costCenterCategory: this.formBuilder.control<string | null>(DEFAULT_COST_CENTER_CATEGORY),
		referenceSite: this.formBuilder.control<ReferenceSiteDTO | null>(null),
		hybridType: this.formBuilder.control<string | null>(null, Validators.required),
		channel: this.formBuilder.control<string | null>(null),
		taxationType: this.formBuilder.control<string | null>(null),
		shopType: this.formBuilder.control<string | null>(null, Validators.required),
		supplyChainRegion: this.formBuilder.control<string | null>(null),
		shopGrade: this.formBuilder.control<string | null>(null),
	});

	private readonly formValue = formRawValue(this.classificationForm);

	readonly company = computed(() => this.siteCreationEditService.savedCompanySelection()?.company);
	readonly contextSummaryItems = computed<ContextSummaryItem[]>(() => {
		const company = this.company();
		return [
			{
				label: 'Company',
				value: company ? `${company.code} - ${company.name}` : 'Not yet provided',
				info: `Context from Step 1; the confirmed Company identifies the site reference.`,
			},
		];
	});

	readonly siteType = computed(() => this.formValue().siteType);
	readonly siteTypeLevel2 = computed(() => this.formValue().siteTypeLevel2);
	readonly businessType = computed(() => this.formValue().businessType);
	readonly referenceSite = computed(() => this.formValue().referenceSite);
	readonly salesType = computed(() => this.formValue().salesType);
	readonly hybridFlag = computed(() => this.formValue().hybridFlag);
	readonly showFranchise = computed(() => this.businessType() !== null && this.businessType() !== 'Retail');
	readonly isFranchiseRequired = this.showFranchise;
	readonly isHybridApplicable = computed(() => this.siteType() === SHOP_SITE_TYPE);
	readonly isCostCenterCategoryRequired = computed(() =>
		[ADMINISTRATION_SITE_TYPE, WAREHOUSE_SITE_TYPE].includes(this.siteType() ?? ''),
	);
	readonly isTaxationTypeApplicable = computed(
		() =>
			![ADMINISTRATION_SITE_TYPE, KITCHEN_SITE_TYPE, SHOP_ADMIN_SITE_TYPE].includes(
				this.siteType() ?? '',
			),
	);
	readonly isShopGradeApplicable = computed(() => this.siteType() === SHOP_SITE_TYPE);
	readonly isShopGradeRequired = computed(() => this.isShopGradeApplicable() && !this.isSalesTypeAdmin());
	readonly isSupplyChainRegionApplicable = computed(() => this.businessType() === 'Retail');

	readonly siteTypeOptions = toSignal(this.locationClassificationService.getSiteTypes(), {
		initialValue: [],
	});
	readonly businessTypeOptions = toSignal(this.locationClassificationService.getBusinessTypes(), {
		initialValue: [],
	});
	readonly profitCenterLayerOptions = toSignal(this.locationClassificationService.getProfitCenterLayers(), {
		initialValue: [],
	});
	private readonly costCenterCategoryResponse = dependentOptions(this.siteType, siteType =>
		this.locationClassificationService.getCostCenterCategories(siteType),
	);
	readonly costCenterCategoryOptions = computed(() =>
		optionsForLookup(this.costCenterCategoryResponse(), this.siteType()),
	);
	private readonly supplyChainRegionOptionsData = toSignal(
		this.locationClassificationService.getSupplyChainRegions(),
	);
	readonly supplyChainRegionOptions = computed(() =>
		this.isSupplyChainRegionApplicable()
			? this.supplyChainRegionOptionsData() ?? []
			: [{ key: NOT_APPLICABLE, label: NOT_APPLICABLE }],
	);

	private readonly siteTypeLevel2Response = dependentOptions(this.siteType, siteType =>
		this.locationClassificationService.getSiteTypesLevel2(siteType),
	);
	private readonly hybridTypeResponse = dependentOptions(this.hybridFlag, hybridFlag =>
		this.locationClassificationService.getHybridTypes(hybridFlag),
	);
	private readonly businessTypeLevel2Response = dependentOptions(this.businessType, businessType =>
		this.locationClassificationService.getBusinessTypeLevel2(businessType),
	);
	private readonly salesTypeResponse = dependentOptions(this.siteTypeLevel2, siteTypeLevel2 =>
		this.locationClassificationService.getSalesTypes(siteTypeLevel2),
	);
	private readonly channelResponse = dependentOptions(this.siteTypeLevel2, siteTypeLevel2 =>
		this.locationClassificationService.getChannels(siteTypeLevel2),
	);
	private readonly shopTypeResponse = dependentOptions(this.siteTypeLevel2, siteTypeLevel2 =>
		this.locationClassificationService.getShopTypes(siteTypeLevel2),
	);
	private readonly taxationTypeLookup = computed<TaxationTypeLookup | null>(() => {
		const salesType = this.salesType();
		const businessType = this.businessType();
		return this.isTaxationTypeApplicable() && salesType && businessType
			? { salesType, businessType, hybridFlag: this.formValue().hybridFlag }
			: null;
	});
	private readonly taxationTypeResponse = dependentOptions(
		this.taxationTypeLookup,
		lookup =>
			this.locationClassificationService.getTaxationTypes(
				lookup.salesType,
				lookup.businessType,
				lookup.hybridFlag,
			),
		sameTaxationLookup,
	);
	private readonly shopGradeLookup = computed<ShopGradeLookup | null>(() => {
		const siteTypeLevel2 = this.siteTypeLevel2();
		const salesType = this.salesType();
		return siteTypeLevel2 && salesType ? { siteTypeLevel2, salesType } : null;
	});
	private readonly shopGradeResponse = dependentOptions(
		this.shopGradeLookup,
		lookup => this.locationClassificationService.getShopGrades(lookup.siteTypeLevel2, lookup.salesType),
		sameShopGradeLookup,
	);
	private readonly areDependentOptionsLoaded = computed(
		() =>
			this.supplyChainRegionOptionsData() !== undefined &&
			hasOptionsForLookup(this.costCenterCategoryResponse(), this.siteType()) &&
			hasOptionsForLookup(this.siteTypeLevel2Response(), this.siteType()) &&
			hasOptionsForLookup(this.hybridTypeResponse(), this.hybridFlag()) &&
			hasOptionsForLookup(this.businessTypeLevel2Response(), this.businessType()) &&
			hasOptionsForLookup(this.salesTypeResponse(), this.siteTypeLevel2()) &&
			hasOptionsForLookup(this.channelResponse(), this.siteTypeLevel2()) &&
			hasOptionsForLookup(this.shopTypeResponse(), this.siteTypeLevel2()) &&
			hasOptionsForLookup(this.taxationTypeResponse(), this.taxationTypeLookup(), sameTaxationLookup) &&
			hasOptionsForLookup(this.shopGradeResponse(), this.shopGradeLookup(), sameShopGradeLookup),
	);
	readonly isReadyForDraft = this.areDependentOptionsLoaded;

	readonly siteTypeLevel2Options = computed(() =>
		optionsForLookup(this.siteTypeLevel2Response(), this.siteType()),
	);
	readonly hybridTypeOptions = computed(() =>
		optionsForLookup(this.hybridTypeResponse(), this.hybridFlag()),
	);
	readonly salesTypeOptions = computed(() =>
		this.isSalesTypeRequired()
			? optionsForLookup(this.salesTypeResponse(), this.siteTypeLevel2())
			: [{ key: NOT_APPLICABLE, label: NOT_APPLICABLE }],
	);
	readonly channelOptions = computed(() =>
		optionsForLookup(this.channelResponse(), this.siteTypeLevel2()).map(channel => ({
			key: channel.code,
			label: `${channel.shortCode ?? channel.code} - ${channel.description}`,
		})),
	);
	readonly shopTypeOptions = computed(() =>
		toLookupOptions(optionsForLookup(this.shopTypeResponse(), this.siteTypeLevel2())),
	);
	readonly businessTypeLevel2Options = computed(() =>
		toLookupOptions(optionsForLookup(this.businessTypeLevel2Response(), this.businessType())),
	);
	readonly taxationTypeOptions = computed(() => {
		const options = optionsForLookup(
			this.taxationTypeResponse(),
			this.taxationTypeLookup(),
			sameTaxationLookup,
		);
		if (!this.isTaxationTypeApplicable() && !options.some(option => option.key === NOT_APPLICABLE)) {
			return [...options, { key: NOT_APPLICABLE, label: NOT_APPLICABLE }];
		}
		return options;
	});
	readonly shopGradeOptions = computed(() => {
		const response = this.shopGradeResponse();
		const lookup = this.shopGradeLookup();
		const options = optionsForLookup(response, lookup, sameShopGradeLookup);
		return toLookupOptions(options);
	});

	/** Kitchen site types lock sales-dependent fields and taxation to Not Applicable. */
	readonly isKitchen = computed(() => this.siteType() === KITCHEN_SITE_TYPE);
	readonly isSalesTypeAdmin = computed(() => this.salesType() === ADMIN_SALES_TYPE);

	readonly siteTypeLevel2Required = computed(() => this.siteTypeLevel2Options().length > 0);
	readonly isBusinessTypeLevel2Required = computed(() => this.businessTypeLevel2Options().length > 0);
	readonly isChannelRequired = computed(() => this.channelOptions().length > 0);
	readonly isSalesTypeRequired = computed(() => !this.isKitchen());
	readonly isTaxationTypeRequired = this.isTaxationTypeApplicable;
	readonly isSupplyChainRegionRequired = this.isSupplyChainRegionApplicable;
	readonly isSupplyChainRegionInactive = computed(
		() => !this.isSupplyChainRegionApplicable() || this.supplyChainRegionOptions().length === 0,
	);
	readonly isShopTypeInactive = computed(() => this.shopTypeOptions().length === 0);

	readonly businessTypeTooltip =
		'Select the Business Type. It determines Business Type Level 2 options, Supply Chain Region applicability (Retail only), and Franchise availability (non-Retail only). Together with Sales Type and Hybrid Flag, it determines Taxation Type options.';
	readonly globalNameTooltip = 'Enter the official name for this location.';
	readonly hybridFlagTooltip = computed(() =>
		this.isHybridApplicable()
			? 'Set when this Shop uses a hybrid commercial model. Hybrid Flag determines Hybrid Type options and helps determine Taxation Type options with Sales Type and Business Type.'
			: 'Hybrid Flag applies only to Shops and is set to No for other Site Types.',
	);
	readonly subContractorEquityTooltip = 'Indicates whether this location is a subcontractor equity site.';
	readonly siteTypeTooltip =
		'Choose the top-level Site Type. It determines Site Type Level 2 options and whether Sales Type (Kitchen), Hybrid Flag and Hybrid Type (Shops), Taxation Type (Administration, Kitchen, and Shop Admin), and Shop Type and Shop Grade (Shops only) apply. It also determines Cost Center Category options and defaults.';
	readonly taxationTypeTooltip = computed(() => {
		if (!this.isTaxationTypeApplicable()) {
			return 'Taxation Type is Not Applicable for Administration, Kitchen, and Shop Admin Site Types.';
		}
		if (!this.salesType() || !this.businessType()) {
			return 'Select Sales Type and Business Type first. Available Taxation Types also depend on Hybrid Flag.';
		}
		return 'Select the fiscal or customs regime. Available Taxation Types depend on Sales Type, Business Type, and Hybrid Flag.';
	});
	readonly profitCenterLayerTooltip =
		'Choose the level used to place this location in the Profit Center reporting hierarchy.';

	/** Tooltip text for the av-tooltip directive on each conditionally-inactive field (empty when the field applies). */
	readonly siteTypeLevel2Tooltip = computed(() => {
		const siteType = this.siteType();
		if (!siteType) {
			return 'Select Site Type first. Available values depend on the selected Site Type.';
		}

		return `Choose the applicable classification for ${siteType}. Site Type determines these options; the selected Site Type Level 2 filters Sales Type, Channel, Shop Type, and Shop Grade options. Shop Grade options also depend on Sales Type.`;
	});
	readonly hybridTypeTooltip = computed(() => {
		if (!this.isHybridApplicable()) {
			return 'Hybrid Type is not applicable outside Shops. Site Type controls this applicability.';
		}
		if (this.hybridFlag()) {
			return 'Select the applicable Hybrid Type. Hybrid Type options depend on Hybrid Flag, and a Hybrid Type is required when Hybrid Flag is Yes.';
		}
		return 'Hybrid Flag is No, so Hybrid Type is set to No hybrid and cannot be changed.';
	});
	readonly costCenterCategoryTooltip = computed(() => {
		const siteType = this.siteType();
		if (siteType === ADMINISTRATION_SITE_TYPE) {
			return 'For Administration, select a Cost Center Category from the options determined by Site Type.';
		}
		if (siteType === WAREHOUSE_SITE_TYPE) {
			return 'For Warehouse, Site Type determines the Cost Center Category options. A - SHOPS is the default; select Supply Chain Logistics when applicable.';
		}
		return `For ${
			siteType ?? 'this'
		} Site Type, Cost Center Category is set to A - SHOPS. Select Site Type = Administration or Warehouse to edit it.`;
	});
	readonly isFranchiseTooltip = computed(() => {
		if (this.showFranchise()) {
			return 'Franchise is available and required for non-Retail Business Types. Use this flag to identify franchise operations and indicate whether the location is also a distribution center.';
		}
		if (this.businessType() === 'Retail') {
			return 'Franchise does not apply to Business Type = Retail.';
		}
		return 'Select a non-Retail Business Type to enable Franchise.';
	});
	readonly businessTypeLevel2Tooltip = computed(() =>
		this.isBusinessTypeLevel2Required()
			? 'Select a Business Type Level 2 value. Available values are determined by the selected Business Type.'
			: 'Select Business Type first to load its Business Type Level 2 options.',
	);
	readonly salesTypeTooltip = computed(() => {
		if (!this.isSalesTypeRequired()) {
			return 'Not applicable for Site Type = Kitchen; Sales Type is cleared and locked.';
		}
		if (!this.siteTypeLevel2()) {
			return 'Select Site Type, then Site Type Level 2, first to load Sales Type options.';
		}
		return 'Select a Sales Type from the options determined by Site Type Level 2. Together with Site Type Level 2, Sales Type determines Shop Grade options; together with Business Type and Hybrid Flag, it determines Taxation Type options.';
	});
	readonly channelTooltip = computed(() => {
		if (this.isChannelRequired()) {
			return 'Select a Channel from the options determined by Site Type Level 2.';
		}
		if (!this.siteTypeLevel2()) {
			return 'Select Site Type, then Site Type Level 2, first to load Channel options.';
		}
		return 'No Channel options are available for the selected Site Type Level 2.';
	});
	readonly supplyChainRegionTooltip = computed(() => {
		if (this.isSupplyChainRegionApplicable()) {
			return 'Supply Chain Region applies when Business Type = Retail. Select the supply-chain region for this Retail location.';
		}
		const businessTypePrompt = this.businessType()
			? 'Select Business Type = Retail to enable it.'
			: 'Select Business Type = Retail first.';
		return `Supply Chain Region applies only when Business Type = Retail. ${businessTypePrompt}`;
	});
	readonly shopTypeTooltip = computed(() =>
		!this.siteTypeLevel2()
			? 'Select Site Type Level 2 first to load Shop Type options.'
			: 'Select the operational or architectural shop concept. Shop Type options depend on Site Type Level 2.',
	);
	readonly shopGradeTooltip = computed(() => {
		if (!this.isShopGradeApplicable()) {
			return 'Shop Grade applies only to top-level Site Type = Shop. Select Site Type = Shop first.';
		}
		if (!this.siteTypeLevel2() || !this.salesType()) {
			const missingFields = [
				!this.siteTypeLevel2() ? 'Site Type Level 2' : null,
				!this.salesType() ? 'Sales Type' : null,
			]
				.filter((field): field is string => field !== null)
				.join(' and ');
			return `Select ${missingFields} first to load Shop Grade options.`;
		}
		if (!this.isShopGradeRequired()) {
			return 'Shop Grade options depend on Site Type Level 2 and Sales Type. It is optional for Sales Type = Admin.';
		}
		return 'Select the commercial grade or tier used for benchmarking and reporting. Shop Grade options depend on Site Type Level 2 and Sales Type.';
	});

	constructor() {
		const saved = this.siteCreationEditService.savedLocationClassification();
		if (saved) {
			this.classificationForm.reset(toLocationClassificationFormValue(saved));
		}
		const isFormValid = formValidity(this.classificationForm);
		const hasValidForm = computed(() => isFormValid() && this.areDependentOptionsLoaded());
		const result = stepResult(hasValidForm, this.classificationForm, value =>
			toLocationClassificationStepResult(value, this.locationClassificationLookupDTOs()),
		);
		this.siteCreationEditService.registerActiveStep({
			contextSummaryItems: this.contextSummaryItems,
			isValid: computed(() => hasValidForm() && result() !== null),
			isReadyForDraft: this.isReadyForDraft,
			result,
			getDraftResult: () =>
				toLocationClassificationDraftResult(
					this.classificationForm.getRawValue(),
					this.locationClassificationLookupDTOs(),
				),
		});
		// Clear the Hybrid Type when Hybrid Flag makes it inapplicable.
		effect(
			() => {
				setApplicableAndReset(
					this.classificationForm.controls.hybridFlag,
					this.isHybridApplicable(),
					false,
				);
				setApplicableAndReset(this.classificationForm.controls.hybridType, this.hybridFlag(), null);
			},
			{ allowSignalWrites: true },
		);
		effect(
			() => {
				const required = this.isFranchiseRequired();
				const control = this.classificationForm.controls.isFranchise;
				// Reset the flag when it no longer applies so stale values are not saved.
				setApplicableAndReset(control, required, false);
				setRequired(control, required);
			},
			{ allowSignalWrites: true },
		);
		effect(
			() => {
				const required = this.isCostCenterCategoryRequired();
				const control = this.classificationForm.controls.costCenterCategory;
				// Restore the standard category whenever this field is not applicable.
				setApplicableAndReset(control, required, DEFAULT_COST_CENTER_CATEGORY);
				setRequired(control, required);
			},
			{ allowSignalWrites: true },
		);
		syncDependentSelect({
			control: this.classificationForm.controls.siteTypeLevel2,
			options: this.siteTypeLevel2Options,
			lookup: this.siteType,
		});
		syncDependentSelect({
			control: this.classificationForm.controls.hybridType,
			options: this.hybridTypeOptions,
			lookup: this.hybridFlag,
		});

		effect(
			() =>
				preselectSingleOption(
					this.classificationForm.controls.siteType,
					this.siteTypeOptions(),
					option => String(option.key),
				),
			{ allowSignalWrites: true },
		);
		effect(
			() =>
				preselectSingleOption(
					this.classificationForm.controls.businessType,
					this.businessTypeOptions(),
					option => String(option.key),
				),
			{ allowSignalWrites: true },
		);

		effect(
			() => {
				const controls = this.classificationForm.controls;
				setApplicableAndReset(
					controls.supplyChainRegion,
					this.isSupplyChainRegionApplicable(),
					NOT_APPLICABLE,
				);
				setRequired(controls.supplyChainRegion, this.isSupplyChainRegionRequired());

				if (!this.areDependentOptionsLoaded()) {
					return;
				}
				const hybridTypeOptions = this.hybridTypeOptions();
				if (
					!this.hybridFlag() &&
					hybridTypeOptions.length === 1 &&
					controls.hybridType.value !== hybridTypeOptions[0].key
				) {
					controls.hybridType.setValue(String(hybridTypeOptions[0].key));
				}
				// Preserve optional selections when disabling them; reset fields with an explicit N/A rule.
				setApplicable(controls.siteTypeLevel2, this.siteTypeLevel2Required());
				setApplicableAndReset(controls.salesType, this.isSalesTypeRequired(), NOT_APPLICABLE);
				setApplicableAndReset(controls.shopGrade, this.isShopGradeApplicable(), NOT_APPLICABLE);
				setApplicableAndReset(controls.taxationType, this.isTaxationTypeRequired(), NOT_APPLICABLE);

				setRequired(controls.salesType, this.isSalesTypeRequired());
				setRequired(controls.siteTypeLevel2, this.siteTypeLevel2Required());
				setRequired(controls.channel, this.isChannelRequired());
				setRequired(controls.businessTypeLevel2, this.isBusinessTypeLevel2Required());
				setRequired(controls.taxationType, this.isTaxationTypeRequired());
				setRequired(controls.shopGrade, this.isShopGradeRequired());
			},
			{ allowSignalWrites: true },
		);

		syncDependentSelect({
			control: this.classificationForm.controls.businessTypeLevel2,
			options: this.businessTypeLevel2Options,
			lookup: this.businessType,
		});
		syncDependentSelect({
			control: this.classificationForm.controls.costCenterCategory,
			options: this.costCenterCategoryOptions,
			lookup: this.siteType,
		});
		effect(
			() => {
				const control = this.classificationForm.controls.costCenterCategory;
				if (
					this.siteType() === WAREHOUSE_SITE_TYPE &&
					hasOptionsForLookup(this.costCenterCategoryResponse(), this.siteType()) &&
					control.value === null &&
					this.costCenterCategoryOptions().some(
						option => option.key === DEFAULT_COST_CENTER_CATEGORY,
					)
				) {
					control.setValue(DEFAULT_COST_CENTER_CATEGORY);
				}
			},
			{ allowSignalWrites: true },
		);
		syncDependentSelect({
			control: this.classificationForm.controls.salesType,
			options: this.salesTypeOptions,
			lookup: this.siteTypeLevel2,
		});
		syncDependentSelect({
			control: this.classificationForm.controls.channel,
			options: this.channelOptions,
			lookup: this.siteTypeLevel2,
		});
		syncDependentSelect({
			control: this.classificationForm.controls.shopType,
			options: this.shopTypeOptions,
			lookup: this.siteTypeLevel2,
		});
		syncDependentSelect({
			control: this.classificationForm.controls.taxationType,
			options: this.taxationTypeOptions,
			lookup: this.taxationTypeLookup,
			isSameLookup: sameTaxationLookup,
		});
		syncDependentSelect({
			control: this.classificationForm.controls.shopGrade,
			options: this.shopGradeOptions,
			lookup: this.shopGradeLookup,
			isSameLookup: sameShopGradeLookup,
		});
		syncDependentSelect({
			control: this.classificationForm.controls.supplyChainRegion,
			options: this.supplyChainRegionOptions,
		});
	}

	private locationClassificationLookupDTOs(): LocationClassificationLookupDTOs {
		return {
			businessTypeLevel2: optionsForLookup(this.businessTypeLevel2Response(), this.businessType()),
			channel: optionsForLookup(this.channelResponse(), this.siteTypeLevel2()).map(
				({ id, code, description }) => ({ id, code, description }),
			),
			shopType: optionsForLookup(this.shopTypeResponse(), this.siteTypeLevel2()),
			shopGrade: optionsForLookup(
				this.shopGradeResponse(),
				this.shopGradeLookup(),
				sameShopGradeLookup,
			),
		};
	}

	onReferenceSiteSelected(referenceSite: ReferenceSiteDTO): void {
		this.classificationForm.controls.referenceSite.setValue(referenceSite);
	}
}
