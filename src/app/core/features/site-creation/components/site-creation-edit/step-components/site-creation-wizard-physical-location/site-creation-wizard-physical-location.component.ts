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
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ErrorMessage } from '@avolta-ag/ng-library/components/error-message';
import { Fieldset } from '@avolta-ag/ng-library/components/fieldset';
import { FormField, InputDirective, SingleSelect } from '@avolta-ag/ng-library/components/form-field';
import { Tooltip } from '@avolta-ag/ng-library/components/tooltip';
import { IDropdownOption } from '@avolta-ag/ng-library/types';
import {
	dependentOptions,
	formRawValue,
	formValidity,
	hasOptionsForLookup,
	optionsForLookup,
	sameLookupFields,
	setApplicableAndReset,
	setRequired,
	stepResult,
	syncDependentSelect,
	toDropdownOptions,
	toLookupOptions,
} from '../..';
import { ContextSummaryItem } from '../../context-summary';
import {
	PhysicalLocationFormValue,
	toPhysicalLocationDraftResult,
	toPhysicalLocationFormValue,
	toPhysicalLocationStepResult,
} from '../../models';
import { SiteCreationEditService } from '../../site-creation-edit.service';
import { NOT_APPLICABLE } from '../site-creation-wizard-location-classification';
import { PhysicalLocationService } from './site-creation-wizard-physical-location-data.service';

interface TransitLocationLookup {
	countryId: number;
	operationId: number;
}

interface SchengenLookup {
	regionCode: string;
	transitLocationType: number;
}

const sameTransitLocationLookup = sameLookupFields<TransitLocationLookup>('countryId', 'operationId');
const sameSchengenLookup = sameLookupFields<SchengenLookup>('regionCode', 'transitLocationType');
const hasNonWhitespaceCharacter = Validators.pattern(/\S/);

@Component({
	selector: 'app-site-creation-wizard-physical-location',
	standalone: true,
	imports: [ReactiveFormsModule, Fieldset, FormField, InputDirective, SingleSelect, ErrorMessage, Tooltip],
	templateUrl: './site-creation-wizard-physical-location.component.html',
	styleUrls: ['../../wizard-form-common.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class SiteCreationWizardPhysicalLocationComponent {
	@HostBinding('class') readonly hostClass =
		'site-creation-wizard-step site-creation-wizard-physical-location';

	private readonly siteCreationEditService = inject(SiteCreationEditService);
	private readonly physicalLocationService = inject(PhysicalLocationService);
	private readonly formBuilder = inject(FormBuilder).nonNullable;

	readonly physicalLocationForm: FormGroup<{
		[Key in keyof PhysicalLocationFormValue]: FormControl<PhysicalLocationFormValue[Key]>;
	}> = this.formBuilder.group({
		city: this.formBuilder.control<number | null>(null, Validators.required),
		transitLocation: this.formBuilder.control<number | null>(null, Validators.required),
		terminal: this.formBuilder.control<number | null>(null, Validators.required),
		terminalPassengerType: this.formBuilder.control<string | null>(null),
		gate: this.formBuilder.control('', [hasNonWhitespaceCharacter, Validators.maxLength(255)]),
		address: this.formBuilder.control('', [
			Validators.required,
			hasNonWhitespaceCharacter,
			Validators.maxLength(250),
		]),
		postCode: this.formBuilder.control('', [
			Validators.required,
			hasNonWhitespaceCharacter,
			Validators.maxLength(50),
			Validators.pattern(/^[a-zA-Z0-9\s-]+$/),
		]),
		securityZone: this.formBuilder.control<string | null>(null),
		concourse: this.formBuilder.control<string | null>(null, [
			hasNonWhitespaceCharacter,
			Validators.maxLength(255),
		]),
		schengenStatus: this.formBuilder.control<string | null>(null),
	});

	private readonly formValue = formRawValue(this.physicalLocationForm);

	private readonly savedCompanySelection = computed(
		() => this.siteCreationEditService.savedCompanySelection()!,
	);
	private readonly siteTypeLevel2 = computed(
		() => this.siteCreationEditService.savedLocationClassification()!.siteType2,
	);
	private readonly company = computed(() => this.savedCompanySelection().company);
	private readonly region = computed(() => this.company().region);
	private readonly country = computed(() => this.savedCompanySelection().country);
	private readonly operation = computed(() => this.savedCompanySelection().operation);
	readonly contextSummaryItems = computed<ContextSummaryItem[]>(() => [
		{
			label: 'Region',
			value: `${this.region().code} - ${this.region().name}`,
			info: 'Step 1 Context; Region controls Schengen applicability.',
		},
		{
			label: 'Country',
			value: `${this.country()?.code} - ${this.country()?.name}`,
			info: 'Step 1 Context; Country controls available Transit Location and Cities.',
		},
		{
			label: 'Site Type Level 2',
			value: this.siteTypeLevel2(),
			info: 'Step 2 Context; Site Type Level 2 controls Terminal Passenger Types options.',
		},
		{
			label: 'Operation',
			value: this.operation().name,
			info: 'Step 1 Context; Operation controls available Transit Locations.',
		},
	]);

	private readonly transitLocationId = computed(() => this.formValue().transitLocation);
	private readonly terminalPassengerType = computed(() => this.formValue().terminalPassengerType);
	private readonly countryId = computed(() => this.country().id);
	private readonly citiesResponse = dependentOptions(this.countryId, countryId =>
		this.physicalLocationService.getCitiesByCountry(countryId),
	);
	readonly isCitiesLoading = computed(() => !hasOptionsForLookup(this.citiesResponse(), this.countryId()));
	private readonly cities = computed(() => optionsForLookup(this.citiesResponse(), this.countryId()));
	private readonly transitLocationLookup = computed<TransitLocationLookup>(() => ({
		countryId: this.countryId(),
		operationId: this.operation().id,
	}));
	private readonly transitLocationsResponse = dependentOptions(
		this.transitLocationLookup,
		lookup => this.physicalLocationService.getTransitLocations(lookup.countryId, lookup.operationId),
		sameTransitLocationLookup,
	);
	readonly isTransitLocationsLoading = computed(
		() =>
			!hasOptionsForLookup(
				this.transitLocationsResponse(),
				this.transitLocationLookup(),
				sameTransitLocationLookup,
			),
	);
	private readonly transitLocations = computed(() =>
		optionsForLookup(
			this.transitLocationsResponse(),
			this.transitLocationLookup(),
			sameTransitLocationLookup,
		),
	);
	private readonly terminalsResponse = dependentOptions(this.transitLocationId, transitLocationId =>
		this.physicalLocationService.getTerminalsByTransitLocation(transitLocationId),
	);
	readonly isTerminalsLoading = computed(
		() =>
			this.transitLocationId() !== null &&
			!hasOptionsForLookup(this.terminalsResponse(), this.transitLocationId()),
	);
	private readonly terminalPassengerTypesResponse = dependentOptions(this.siteTypeLevel2, siteTypeLevel2 =>
		this.physicalLocationService.getTerminalPassengerTypes(siteTypeLevel2),
	);
	readonly isTerminalPassengerTypesLoading = computed(
		() => !hasOptionsForLookup(this.terminalPassengerTypesResponse(), this.siteTypeLevel2()),
	);

	readonly cityOptions = computed<IDropdownOption[]>(() => toDropdownOptions(this.cities()));
	readonly transitLocationOptions = computed(() => toDropdownOptions(this.transitLocations()));

	private readonly selectedTransitLocation = computed(
		() => this.transitLocations()?.find(location => location.id === this.transitLocationId()) ?? null,
	);

	/** Transit Location Type is derived from the selected Transit Location, never entered directly (BRD 5.2). */
	readonly transitLocationType = computed(() => this.selectedTransitLocation()?.type ?? null);
	private readonly isAirport = computed(() => this.transitLocationType()?.name === 'Airport');
	private readonly isRegionEmea = computed(() => this.region().code === 'RE1');
	private readonly isSecurityZoneApplicable = computed(
		() => this.region().code === 'RE3' && this.isAirport(),
	);
	private readonly isSchengenApplicable = computed(() => this.isRegionEmea() && this.isAirport());
	readonly isGateInactive = computed(() => !this.isAirport());
	readonly isConcourseInactive = computed(() => !this.isAirport());
	readonly isSecurityZoneInactive = computed(() => !this.isSecurityZoneApplicable());
	readonly isSchengenInactive = computed(() => !this.isSchengenApplicable());
	private readonly securityZoneLookup = computed(() =>
		this.isSecurityZoneApplicable() ? this.terminalPassengerType() : null,
	);
	readonly hasSecurityZoneLookup = computed(() => this.securityZoneLookup() !== null);
	private readonly securityZonesResponse = dependentOptions(this.securityZoneLookup, passengerType =>
		this.physicalLocationService.getSecurityZones(passengerType),
	);
	readonly isSecurityZonesLoading = computed(
		() =>
			this.hasSecurityZoneLookup() &&
			!hasOptionsForLookup(this.securityZonesResponse(), this.securityZoneLookup()),
	);
	private readonly schengenLookup = computed(() => {
		const transitLocationType = this.transitLocationType();
		return typeof transitLocationType?.id === 'number'
			? {
					regionCode: this.region().code,
					transitLocationType: transitLocationType.id,
				}
			: null;
	});
	private readonly schengenStatusesResponse = dependentOptions(
		this.schengenLookup,
		({ regionCode, transitLocationType }) =>
			this.physicalLocationService.getSchengenStatuses(regionCode, transitLocationType),
		sameSchengenLookup,
	);
	readonly isSchengenStatusesLoading = computed(
		() =>
			this.schengenLookup() !== null &&
			!hasOptionsForLookup(this.schengenStatusesResponse(), this.schengenLookup(), sameSchengenLookup),
	);
	private readonly isReferenceDataReady = computed(
		() =>
			hasOptionsForLookup(this.citiesResponse(), this.countryId()) &&
			hasOptionsForLookup(
				this.transitLocationsResponse(),
				this.transitLocationLookup(),
				sameTransitLocationLookup,
			) &&
			hasOptionsForLookup(this.terminalsResponse(), this.transitLocationId()) &&
			hasOptionsForLookup(this.terminalPassengerTypesResponse(), this.siteTypeLevel2()) &&
			hasOptionsForLookup(this.securityZonesResponse(), this.securityZoneLookup()) &&
			hasOptionsForLookup(this.schengenStatusesResponse(), this.schengenLookup(), sameSchengenLookup),
	);
	readonly isReadyForDraft = computed(
		() =>
			!this.isCitiesLoading() &&
			!this.isTransitLocationsLoading() &&
			!this.isTerminalsLoading() &&
			(this.siteTypeLevel2() === null || !this.isTerminalPassengerTypesLoading()) &&
			!this.isSecurityZonesLoading() &&
			!this.isSchengenStatusesLoading(),
	);
	private readonly areCodedSelectionsCurrent = computed(() => {
		const value = this.formValue();
		return (
			this.matchesOption(value.terminalPassengerType, this.terminalPassengerTypeOptions()) &&
			(!this.isSecurityZoneApplicable() ||
				this.matchesOption(value.securityZone, this.securityZoneOptions())) &&
			(!this.isSchengenApplicable() || this.matchesOption(value.schengenStatus, this.schengenOptions()))
		);
	});

	private readonly terminals = computed(() =>
		optionsForLookup(this.terminalsResponse(), this.transitLocationId()),
	);
	readonly terminalOptions = computed<IDropdownOption[]>(() => toDropdownOptions(this.terminals()));

	readonly terminalPassengerTypeOptions = computed<IDropdownOption[]>(() => {
		return optionsForLookup(this.terminalPassengerTypesResponse(), this.siteTypeLevel2());
	});

	readonly securityZoneOptions = computed<IDropdownOption[]>(() =>
		optionsForLookup(this.securityZonesResponse(), this.securityZoneLookup()),
	);

	private readonly schengenStatuses = computed(() =>
		optionsForLookup(this.schengenStatusesResponse(), this.schengenLookup(), sameSchengenLookup),
	);
	readonly schengenOptions = computed<IDropdownOption[]>(() => toLookupOptions(this.schengenStatuses()));

	readonly transitLocationTooltip =
		'Select the airport, port, railway, or other transit facility where the location sits.';
	readonly isTerminalInactive = computed(() => this.transitLocationId() === null);
	readonly terminalTooltip = computed(() =>
		this.isTerminalInactive()
			? 'Select a Transit Location first; Terminal options depend on it.'
			: 'Select the terminal within the chosen transit location.',
	);
	readonly cityTooltip =
		'The first city associated with the Transit Location is preselected. You can select another city within the location country.';
	readonly addressTooltip =
		'Enter the complete physical address for deliveries, support, and emergency communication.';
	readonly postCodeTooltip =
		'Enter the postal or ZIP code used for delivery routing and jurisdiction context.';
	readonly terminalPassengerTypeTooltip = computed(() =>
		this.terminalPassengerTypeOptions().length > 0
			? 'Select the passenger-flow context available for the Location Type selected in Step 2.'
			: 'No passenger types are available for the selected Location Type.',
	);
	readonly gateTooltip = computed(() => {
		if (!this.transitLocationId()) {
			return 'Select a Transit Location first; Gate is available for Airports.';
		}
		if (this.isAirport()) {
			return 'Enter the airport gate or gate range for this Airport location.';
		}
		return 'Not applicable; Gate is available only when the Transit Location Type is Airport.';
	});
	readonly securityZoneTooltip = computed(() => {
		if (!this.isSecurityZoneApplicable()) {
			return 'Available only for Airport locations in Region RE3.';
		}
		if (!this.terminalPassengerType()) {
			return 'Select a Terminal Passenger Type first; Security Zone values depend on it.';
		}
		return this.securityZoneOptions().length > 0
			? 'Select the security-zone context available for the terminal passenger type.'
			: 'No Security Zones are available for the selected Terminal Passenger Type.';
	});
	readonly concourseTooltip = computed(() => {
		if (!this.transitLocationId()) {
			return 'Select a Transit Location first; Concourse is available for Airports.';
		}
		if (this.isAirport()) {
			return 'Enter the airport concourse or concourse identifier for this transit location.';
		}
		return 'Not applicable; Concourse is available only when the Transit Location Type is Airport.';
	});
	readonly schengenTooltip = computed(() => {
		if (!this.isSchengenApplicable()) {
			return 'Available only for Airport locations in Region RE1 (Europe, Middle East & Africa).';
		}
		return this.schengenOptions().length > 0
			? 'Select Schengen or Non-Schengen status for EMEA airport reporting and operations.'
			: 'No Schengen statuses are available for this region.';
	});

	constructor() {
		const saved = this.siteCreationEditService.savedPhysicalLocation();
		if (saved) {
			this.physicalLocationForm.reset(toPhysicalLocationFormValue(saved));
		}
		const formIsValid = formValidity(this.physicalLocationForm);
		const result = stepResult(formIsValid, this.physicalLocationForm, value =>
			toPhysicalLocationStepResult(
				value,
				this.cities(),
				this.transitLocations(),
				this.terminals(),
				this.schengenStatuses(),
			),
		);
		const isValid = computed(
			() =>
				formIsValid() &&
				this.isReferenceDataReady() &&
				this.areCodedSelectionsCurrent() &&
				result() !== null,
		);
		this.siteCreationEditService.registerActiveStep({
			contextSummaryItems: this.contextSummaryItems,
			isValid,
			isReadyForDraft: this.isReadyForDraft,
			result: computed(() => (isValid() ? result() : null)),
			getDraftResult: () =>
				toPhysicalLocationDraftResult(
					this.physicalLocationForm.getRawValue(),
					this.cities(),
					this.transitLocations(),
					this.terminals(),
					this.schengenStatuses(),
				),
		});

		effect(
			() => {
				const controls = this.physicalLocationForm.controls;
				if (hasOptionsForLookup(this.terminalPassengerTypesResponse(), this.siteTypeLevel2())) {
					setRequired(
						controls.terminalPassengerType,
						this.terminalPassengerTypeOptions().length > 0,
					);
				}

				if (
					!hasOptionsForLookup(
						this.transitLocationsResponse(),
						this.transitLocationLookup(),
						sameTransitLocationLookup,
					)
				) {
					return;
				}

				const airport = this.isAirport();
				// Remove airport-only values when the selected Transit Location is not an airport.
				setApplicableAndReset(controls.gate, airport, '');
				setRequired(controls.gate, airport);
				setApplicableAndReset(controls.concourse, airport, null);
				setRequired(controls.concourse, airport);
				setApplicableAndReset(controls.securityZone, this.isSecurityZoneApplicable(), null);
				setRequired(controls.securityZone, this.isSecurityZoneApplicable());
				setApplicableAndReset(controls.schengenStatus, this.isSchengenApplicable(), null);
				setRequired(controls.schengenStatus, this.isSchengenApplicable());

				if (
					!this.isSchengenApplicable() &&
					hasOptionsForLookup(
						this.schengenStatusesResponse(),
						this.schengenLookup(),
						sameSchengenLookup,
					)
				) {
					const notApplicable = this.schengenOptions().find(
						option => option.key === NOT_APPLICABLE,
					);
					if (notApplicable && controls.schengenStatus.value !== notApplicable.key) {
						controls.schengenStatus.setValue(NOT_APPLICABLE);
					}
				}
			},
			{ allowSignalWrites: true },
		);

		const controls = this.physicalLocationForm.controls;
		syncDependentSelect({
			control: controls.transitLocation,
			options: this.transitLocationOptions,
			lookup: this.transitLocationLookup,
			isSameLookup: sameTransitLocationLookup,
		});
		syncDependentSelect({ control: controls.city, options: this.cityOptions, lookup: this.countryId });
		let previousTransitLocationId = saved?.transitLocation?.id ?? null;
		effect(
			() => {
				const transitLocationId = this.transitLocationId();
				const transitLocation = this.selectedTransitLocation();
				if (transitLocationId !== null && !transitLocation) {
					return;
				}
				if (transitLocationId === previousTransitLocationId) {
					return;
				}
				previousTransitLocationId = transitLocationId;
				const city = transitLocation?.city;
				if (city) {
					untracked(() => controls.city.setValue(city.id));
				}
			},
			{ allowSignalWrites: true },
		);
		syncDependentSelect({
			control: controls.terminal,
			options: this.terminalOptions,
			lookup: this.transitLocationId,
		});
		syncDependentSelect({
			control: controls.terminalPassengerType,
			options: this.terminalPassengerTypeOptions,
			lookup: this.siteTypeLevel2,
		});
		syncDependentSelect({
			control: controls.securityZone,
			options: this.securityZoneOptions,
			lookup: this.securityZoneLookup,
			isLookupReady: computed(() => !this.isTransitLocationsLoading()),
		});
		syncDependentSelect({
			control: controls.schengenStatus,
			options: this.schengenOptions,
			lookup: this.schengenLookup,
			isLookupReady: computed(() => !this.isTransitLocationsLoading()),
			isSameLookup: sameSchengenLookup,
		});
	}

	private matchesOption(value: string | null, options: IDropdownOption[]): boolean {
		return value === null || options.some(option => option.key === value);
	}
}
