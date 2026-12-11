import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting, TestRequest } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { IAirport } from 'app/shared/models/airport.model';
import { ICity } from 'app/shared/models/city.model';
import { ILookup } from 'app/shared/models/lookup.model';
import { environment } from 'src/environments/environment';
import {
	CompanySelectionStepResult,
	LocationClassificationStepResult,
	PhysicalLocationStepResult,
	SiteCreationRequest,
	toPhysicalLocationDraftResult,
	toPhysicalLocationFormValue,
} from '../../models';
import { SiteCreationEditService } from '../../site-creation-edit.service';
import { NOT_APPLICABLE } from '../site-creation-wizard-location-classification';
import {
	SC_API_AIRPORT_TERMINAL_URL,
	SC_API_SCHENGEN_OPTIONS_URL,
} from './site-creation-wizard-physical-location-data.service';
import { SiteCreationWizardPhysicalLocationComponent } from './site-creation-wizard-physical-location.component';

const LOCATION_API_URL = `${environment.serverApiUrl}api/sm`;
const LOOKUP_API_URL = `${LOCATION_API_URL}/enums`;
const CITY_URL = `${LOCATION_API_URL}/country-cities`;
const TRANSIT_LOCATION_URL = `${LOCATION_API_URL}/airport-by-country-and-operation`;
const PASSENGER_TYPE_URL = `${LOOKUP_API_URL}/passenger-types`;
const SECURITY_ZONE_URL = `${LOOKUP_API_URL}/security-zones`;

function airport(
	id: number,
	name: string,
	type: { id: number; name: string } | null,
	city?: { id: number; name: string },
): IAirport {
	return {
		id,
		name,
		type: type ?? undefined,
		cities: city ? [{ id: city.id, name: city.name }] : [],
	};
}

describe('SiteCreationWizardPhysicalLocationComponent', () => {
	let component: SiteCreationWizardPhysicalLocationComponent;
	let fixture: ComponentFixture<SiteCreationWizardPhysicalLocationComponent>;
	let siteCreationEditService: SiteCreationEditService;
	let httpTestingController: HttpTestingController;
	const resizeObserverDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'ResizeObserver');
	let responseData: {
		cities: ICity[];
		transitLocations: IAirport[];
		terminals: { id: number; code: string; name: string }[];
		passengerTypes: ILookup[];
		securityZones: ILookup[];
		schengenStatuses: { id: number; code: string }[];
	};
	let requestedUrls: string[];

	beforeAll(() => {
		Object.defineProperty(globalThis, 'ResizeObserver', {
			configurable: true,
			value: jest.fn().mockImplementation(() => ({
				observe: jest.fn(),
				unobserve: jest.fn(),
				disconnect: jest.fn(),
			})),
		});
	});

	afterAll(() => {
		if (resizeObserverDescriptor) {
			Object.defineProperty(globalThis, 'ResizeObserver', resizeObserverDescriptor);
		} else {
			Reflect.deleteProperty(globalThis, 'ResizeObserver');
		}
	});

	beforeEach(async () => {
		responseData = {
			cities: [{ id: 1, label: 'London' }],
			transitLocations: [airport(2, 'Heathrow', { id: 1, name: 'Airport' }, { id: 1, name: 'London' })],
			terminals: [{ id: 3, code: 'T5', name: 'Terminal 5' }],
			passengerTypes: [{ id: 7, code: 'DEPARTURES', description: 'Departures' }],
			securityZones: [{ id: 11, code: 'ZONE1', description: 'Zone 1' }],
			schengenStatuses: [{ id: 8, code: 'SCHENGEN' }],
		};
		requestedUrls = [];

		await TestBed.configureTestingModule({
			imports: [SiteCreationWizardPhysicalLocationComponent],
			providers: [
				provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
				SiteCreationEditService,
				provideHttpClient(),
				provideHttpClientTesting(),
			],
		}).compileComponents();
		httpTestingController = TestBed.inject(HttpTestingController);
	});

	afterEach(() => httpTestingController.verify());

	function createComponent(regionCode = 'RE1', physicalLocation?: PhysicalLocationStepResult): void {
		siteCreationEditService = TestBed.inject(SiteCreationEditService);
		siteCreationEditService.siteCreationRequest.set(createRequest(regionCode, physicalLocation));
		fixture = TestBed.createComponent(SiteCreationWizardPhysicalLocationComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	}

	function createRequest(
		regionCode: string,
		physicalLocation?: PhysicalLocationStepResult,
	): SiteCreationRequest {
		const request = new SiteCreationRequest();
		const region = { id: 1, code: regionCode, name: 'Test Region' };
		const companySelection: CompanySelectionStepResult = {
			company: {
				id: 'company-1',
				code: 'COMPANY',
				name: 'Company',
				group: 'Group',
				cfinCode: '',
				subregion: { id: 1, code: 'SUB', name: 'Subregion' },
				country: { id: 1, code: 'GB', name: 'United Kingdom' },
				cluster: { id: 1, code: 'CLUSTER', name: 'Cluster' },
				region,
				businessUnit: { id: 1, code: 'BU', name: 'Business Unit' },
			},
			country: { id: 1, name: 'United Kingdom', code: 'GB', codeIso: 'GBR', codeAlternative: 'GBR' },
			operation: { id: 2, name: 'Retail' },
			branch: null,
			backOffice: null,
		};
		request.companySelection = companySelection;
		request.locationClassification = { siteType2: 'SHOP' } as unknown as LocationClassificationStepResult;
		request.physicalLocation = physicalLocation;
		return request;
	}

	function isNotUrl(url: string): (request: TestRequest['request']) => boolean {
		return request => request.url !== url;
	}

	function flushRequest(url: string, body: unknown): void {
		const request = httpTestingController.expectOne(request => request.url === url);
		requestedUrls.push(request.request.urlWithParams);
		request.flush(body);
	}

	function flushPendingRequests(matches: (request: TestRequest['request']) => boolean = () => true): void {
		for (let batch = 0; batch < 20; batch++) {
			const requests = httpTestingController.match(matches);
			if (requests.length === 0) {
				return;
			}
			for (const request of requests) {
				requestedUrls.push(request.request.urlWithParams);
				if (request.request.url === CITY_URL) {
					request.flush(responseData.cities);
				} else if (request.request.url === TRANSIT_LOCATION_URL) {
					request.flush(responseData.transitLocations);
				} else if (request.request.url.startsWith(`${SC_API_AIRPORT_TERMINAL_URL}/`)) {
					request.flush(responseData.terminals);
				} else if (request.request.url === PASSENGER_TYPE_URL) {
					request.flush(responseData.passengerTypes);
				} else if (request.request.url === SECURITY_ZONE_URL) {
					request.flush(responseData.securityZones);
				} else if (request.request.url === SC_API_SCHENGEN_OPTIONS_URL) {
					request.flush(responseData.schengenStatuses);
				} else {
					throw new Error(
						`Unexpected physical-location lookup request: ${request.request.urlWithParams}`,
					);
				}
			}
		}
		throw new Error('Physical-location lookups did not settle after 20 request batches.');
	}

	async function settleFixture(): Promise<void> {
		flushPendingRequests();
		await fixture.whenStable();
		fixture.detectChanges();
		flushPendingRequests();
		await fixture.whenStable();
		fixture.detectChanges();
	}

	it('creates the component', async () => {
		createComponent();
		await settleFixture();
		expect(component).toBeTruthy();
	});

	it('blocks drafts during dependent lookup changes and permits incomplete drafts after settling', async () => {
		createComponent();
		expect(siteCreationEditService.canSaveActiveStepDraft()).toBe(false);
		await settleFixture();
		expect(siteCreationEditService.canSaveActiveStepDraft()).toBe(true);
		expect(siteCreationEditService.isActiveStepValid()).toBe(false);

		component.physicalLocationForm.controls.transitLocation.setValue(4);
		expect(siteCreationEditService.canSaveActiveStepDraft()).toBe(false);
		fixture.detectChanges();
		await settleFixture();
		expect(siteCreationEditService.canSaveActiveStepDraft()).toBe(true);
	});

	it('does not wait for an unselected dependency after empty initial responses', async () => {
		responseData.cities = [];
		responseData.transitLocations = [];
		responseData.passengerTypes = [];
		createComponent();
		await settleFixture();

		expect(component.physicalLocationForm.controls.transitLocation.value).toBeNull();
		expect(siteCreationEditService.canSaveActiveStepDraft()).toBe(true);
	});

	it.each(['RE1', 'RE3'])('preselects every applicable select with a single option in %s', async region => {
		createComponent(region);
		await settleFixture();

		const controls = component.physicalLocationForm.controls;
		expect(controls.transitLocation.value).toBe(2);
		expect(controls.city.value).toBe(1);
		expect(controls.terminal.value).toBe(3);
		expect(controls.terminalPassengerType.value).toBe('DEPARTURES');
		expect(controls.securityZone.value).toBe(region === 'RE3' ? 'ZONE1' : null);
		expect(controls.schengenStatus.value).toBe(region === 'RE1' ? 'SCHENGEN' : null);
		expect(requestedUrls).toContain(`${SC_API_AIRPORT_TERMINAL_URL}/2`);
		expect(requestedUrls).toContain(`${CITY_URL}?countryId=1`);
		expect(requestedUrls).toContain(`${TRANSIT_LOCATION_URL}?countryId=1&operationId=2&query=`);
		expect(requestedUrls).toContain(`${PASSENGER_TYPE_URL}?locationType=SHOP&query=`);
		if (region === 'RE3') {
			expect(requestedUrls).toContain(`${SECURITY_ZONE_URL}?passengerType=DEPARTURES&query=`);
		}
	});

	it('preselects the sole transit location after loading and cascades to its city and terminal', async () => {
		responseData.cities = [
			{ id: 1, label: 'London' },
			{ id: 6, label: 'Oxford' },
		];
		createComponent();
		flushPendingRequests(isNotUrl(TRANSIT_LOCATION_URL));
		fixture.detectChanges();

		const controls = component.physicalLocationForm.controls;
		expect(controls.transitLocation.value).toBeNull();
		expect(controls.city.value).toBeNull();
		expect(controls.terminal.value).toBeNull();

		flushRequest(TRANSIT_LOCATION_URL, responseData.transitLocations);
		await settleFixture();

		expect(controls.transitLocation.value).toBe(2);
		expect(controls.city.value).toBe(1);
		expect(controls.terminal.value).toBe(3);
		expect(controls.schengenStatus.value).toBe('SCHENGEN');
	});

	it('sorts city options alphabetically by name', async () => {
		responseData.cities = [
			{ id: 1, label: 'London' },
			{ id: 6, label: 'Amsterdam' },
			{ id: 9, label: 'Berlin' },
		];
		createComponent();
		await settleFixture();

		expect(component.cityOptions().map(city => city.label)).toEqual(['Amsterdam', 'Berlin', 'London']);
	});

	it.each(['address', 'postCode', 'gate', 'concourse'] as const)(
		'does not allow whitespace-only %s values on an Airport',
		async field => {
			createComponent();
			await settleFixture();

			const controls = component.physicalLocationForm.controls;
			component.physicalLocationForm.patchValue({
				gate: 'G7',
				address: '1 Airport Way',
				postCode: 'SW1A 1AA',
				concourse: 'North',
			});
			await settleFixture();
			expect(component.physicalLocationForm.valid).toBe(true);

			const control = controls[field];
			control.setValue('   ');

			expect(control.hasError('pattern')).toBe(true);
			expect(component.physicalLocationForm.valid).toBe(false);
		},
	);

	it('leaves selects empty when their lookups have multiple options', async () => {
		responseData.cities = [
			{ id: 1, label: 'London' },
			{ id: 6, label: 'Oxford' },
		];
		responseData.transitLocations = [
			airport(2, 'Heathrow', { id: 1, name: 'Airport' }),
			airport(4, 'Gatwick', { id: 1, name: 'Airport' }),
		];
		responseData.terminals = [
			{ id: 3, code: 'T5', name: 'Terminal 5' },
			{ id: 7, code: 'T2', name: 'Terminal 2' },
		];
		responseData.passengerTypes = [
			{ id: 7, code: 'DEPARTURES', description: 'Departures' },
			{ id: 8, code: 'ARRIVALS', description: 'Arrivals' },
		];
		responseData.schengenStatuses = [
			{ id: 8, code: 'SCHENGEN' },
			{ id: 9, code: 'NON_SCHENGEN' },
		];
		createComponent();
		await settleFixture();

		const controls = component.physicalLocationForm.controls;
		expect(controls.transitLocation.value).toBeNull();
		expect(controls.city.value).toBeNull();
		expect(controls.terminalPassengerType.value).toBeNull();
		controls.transitLocation.setValue(2);
		await settleFixture();

		expect(controls.terminal.value).toBeNull();
		expect(controls.schengenStatus.value).toBeNull();
	});

	it('shows the selected transit location type in a disabled input outside the form model', async () => {
		responseData.transitLocations = [
			airport(2, 'Heathrow', { id: 1, name: 'Airport' }),
			airport(4, 'Station', { id: 2, name: 'Railway Station' }),
			airport(5, 'Unclassified', null),
		];
		createComponent();
		await settleFixture();

		const input: HTMLInputElement = fixture.debugElement.query(
			By.css('av-form-field[label="Transit Location Type"] input'),
		).nativeElement;
		expect(input.disabled).toBe(true);
		expect(input.value).toBe('');
		expect(component.physicalLocationForm.get('transitLocationType')).toBeNull();

		component.physicalLocationForm.controls.transitLocation.setValue(2);
		await settleFixture();
		expect(input.value).toBe('Airport');
		expect(component.transitLocationType()).toEqual({ id: 1, name: 'Airport' });
		expect(component.physicalLocationForm.controls.gate.enabled).toBe(true);

		component.physicalLocationForm.controls.transitLocation.setValue(4);
		await settleFixture();
		expect(input.value).toBe('Railway Station');
		expect(component.physicalLocationForm.controls.gate.disabled).toBe(true);

		component.physicalLocationForm.controls.transitLocation.setValue(5);
		await settleFixture();
		expect(input.value).toBe('');
		expect(component.physicalLocationForm.controls.gate.disabled).toBe(true);

		component.physicalLocationForm.controls.transitLocation.setValue(null);
		await settleFixture();
		expect(input.value).toBe('');
	});

	it('shows the city select loading state until its lookup completes', async () => {
		createComponent();
		flushPendingRequests(isNotUrl(CITY_URL));
		fixture.detectChanges();
		expect(component.isCitiesLoading()).toBe(true);

		flushRequest(CITY_URL, responseData.cities);
		await settleFixture();
		expect(component.isCitiesLoading()).toBe(false);
	});

	it('preselects the transit location city on each change and allows the user to override it', async () => {
		responseData.cities = [
			{ id: 1, label: 'London' },
			{ id: 6, label: 'Oxford' },
		];
		responseData.transitLocations = [
			airport(2, 'Heathrow', { id: 1, name: 'Airport' }, { id: 1, name: 'London' }),
			airport(4, 'Oxford Station', { id: 2, name: 'Railway Station' }, { id: 6, name: 'Oxford' }),
			airport(5, 'Port', { id: 3, name: 'Port' }),
		];
		createComponent();
		await settleFixture();

		const controls = component.physicalLocationForm.controls;
		controls.transitLocation.setValue(2);
		await settleFixture();
		expect(controls.city.value).toBe(1);
		expect(controls.city.enabled).toBe(true);

		controls.city.setValue(6);
		await settleFixture();
		expect(controls.city.value).toBe(6);

		controls.transitLocation.setValue(4);
		await settleFixture();
		expect(controls.city.value).toBe(6);

		controls.transitLocation.setValue(2);
		await settleFixture();
		expect(controls.city.value).toBe(1);

		controls.transitLocation.setValue(5);
		await settleFixture();
		expect(controls.city.value).toBe(1);

		controls.city.setValue(6);
		controls.transitLocation.setValue(null);
		await settleFixture();
		expect(controls.city.value).toBe(6);

		controls.transitLocation.setValue(2);
		await settleFixture();
		expect(controls.city.value).toBe(1);
	});

	it('keeps the preselected city when the country city lookup finishes later', async () => {
		responseData.cities = [
			{ id: 1, label: 'London' },
			{ id: 6, label: 'Oxford' },
		];
		createComponent();
		flushPendingRequests(isNotUrl(CITY_URL));
		fixture.detectChanges();

		const controls = component.physicalLocationForm.controls;
		controls.transitLocation.setValue(2);
		expect(controls.city.value).toBe(1);

		flushRequest(CITY_URL, responseData.cities);
		await settleFixture();
		expect(controls.city.value).toBe(1);

		controls.city.setValue(6);
		await settleFixture();
		expect(controls.city.value).toBe(6);
	});

	it('preselects a city when transit data arrives late and keeps a later user override', async () => {
		responseData.cities = [
			{ id: 1, label: 'London' },
			{ id: 6, label: 'Oxford' },
		];
		createComponent();
		flushPendingRequests(isNotUrl(TRANSIT_LOCATION_URL));
		fixture.detectChanges();

		const controls = component.physicalLocationForm.controls;
		controls.transitLocation.setValue(2);
		controls.city.setValue(6);
		flushRequest(TRANSIT_LOCATION_URL, responseData.transitLocations);
		await settleFixture();
		expect(controls.city.value).toBe(1);

		controls.city.setValue(6);
		controls.address.setValue('1 Airport Way');
		await settleFixture();
		expect(controls.city.value).toBe(6);
	});

	it('enables Schengen for an Airport selection in Region RE1', async () => {
		responseData.transitLocations = [
			airport(2, 'Heathrow', { id: 1, name: 'Airport' }),
			airport(4, 'Port', { id: 3, name: 'Port' }),
		];
		createComponent('RE1');
		await settleFixture();

		expect(component.physicalLocationForm.controls.schengenStatus.disabled).toBe(true);
		component.physicalLocationForm.controls.transitLocation.setValue(2);
		await settleFixture();

		expect(component.physicalLocationForm.controls.schengenStatus.enabled).toBe(true);
		expect(requestedUrls).toContain(
			`${SC_API_SCHENGEN_OPTIONS_URL}?regionCode=RE1&transitLocationType=1`,
		);
	});

	it('loads and preselects Not Applicable Schengen status outside Region RE1', async () => {
		responseData.schengenStatuses = [{ id: 10, code: NOT_APPLICABLE }];
		createComponent('RE3');
		await settleFixture();

		const control = component.physicalLocationForm.controls.schengenStatus;
		expect(control.disabled).toBe(true);
		expect(control.value).toBe(NOT_APPLICABLE);
		expect(requestedUrls).toContain(
			`${SC_API_SCHENGEN_OPTIONS_URL}?regionCode=RE3&transitLocationType=1`,
		);
		expect(component.schengenOptions()).toEqual([{ key: NOT_APPLICABLE, label: NOT_APPLICABLE }]);
	});

	it.each([
		['RE1', 'terminalPassengerType', 'REMOVED_PASSENGER_TYPE'],
		['RE1', 'schengenStatus', 'REMOVED_SCHENGEN_STATUS'],
		['RE3', 'securityZone', 'REMOVED_SECURITY_ZONE'],
	] as const)(
		'does not report the step as valid when %s %s is not in the current options',
		async (region, field, unavailableCode) => {
			createComponent(region);
			await settleFixture();

			component.physicalLocationForm.patchValue({
				gate: 'G7',
				address: '1 Airport Way',
				postCode: 'SW1A 1AA',
				concourse: 'North',
			});
			await settleFixture();
			expect(siteCreationEditService.isActiveStepValid()).toBe(true);

			component.physicalLocationForm.controls[field].setValue(unavailableCode);

			expect(siteCreationEditService.isActiveStepValid()).toBe(false);
			expect(siteCreationEditService.activeStepResult()).toBeNull();
		},
	);

	it('does not validate a restored Schengen code missing from current options', async () => {
		const physicalLocation: PhysicalLocationStepResult = {
			city: { id: 1, name: 'London' },
			transitLocation: {
				id: 2,
				name: 'Heathrow',
				type: { id: 1, name: 'Airport' },
			},
			terminal: { id: 3, name: 'Terminal 5' },
			terminalPassengerType: 'DEPARTURES',
			gate: 'G7',
			address: '1 Airport Way',
			postCode: 'SW1A 1AA',
			securityZone: null,
			concourse: 'North',
			schengenStatus: { id: 99, code: 'REMOVED_SCHENGEN_STATUS' },
		};
		createComponent('RE1', physicalLocation);
		await settleFixture();

		expect(component.physicalLocationForm.controls.schengenStatus.value).toBe('REMOVED_SCHENGEN_STATUS');
		expect(siteCreationEditService.isActiveStepValid()).toBe(false);
		expect(siteCreationEditService.activeStepResult()).toBeNull();
	});

	it('preserves a restored Security Zone while transit-location data loads', async () => {
		responseData.securityZones = [
			{ id: 11, code: 'ZONE1', description: 'Zone 1' },
			{ id: 12, code: 'ZONE2', description: 'Zone 2' },
		];
		const physicalLocation: PhysicalLocationStepResult = {
			city: { id: 1, name: 'London' },
			transitLocation: {
				id: 2,
				name: 'Heathrow',
				type: { id: 1, name: 'Airport' },
			},
			terminal: { id: 3, name: 'Terminal 5' },
			terminalPassengerType: 'DEPARTURES',
			gate: 'G7',
			address: '1 Airport Way',
			postCode: 'SW1A 1AA',
			securityZone: 'ZONE2',
			concourse: 'North',
			schengenStatus: null,
		};
		createComponent('RE3', physicalLocation);
		flushPendingRequests(isNotUrl(TRANSIT_LOCATION_URL));
		fixture.detectChanges();

		expect(component.physicalLocationForm.controls.securityZone.value).toBe('ZONE2');

		flushRequest(TRANSIT_LOCATION_URL, responseData.transitLocations);
		await settleFixture();

		expect(component.securityZoneOptions()).toEqual([
			{ key: 'ZONE1', label: 'Zone 1' },
			{ key: 'ZONE2', label: 'Zone 2' },
		]);
		expect(component.physicalLocationForm.controls.securityZone.value).toBe('ZONE2');
	});

	it('includes the selected Schengen DTO in completed and draft results', async () => {
		responseData.schengenStatuses = [
			{ id: 8, code: 'SCHENGEN' },
			{ id: 9, code: 'NON_SCHENGEN' },
		];
		createComponent();
		await settleFixture();

		component.physicalLocationForm.patchValue({
			gate: 'G7',
			address: '1 Airport Way',
			postCode: 'SW1A 1AA',
			concourse: 'North',
			schengenStatus: 'NON_SCHENGEN',
		});
		await settleFixture();

		expect(siteCreationEditService.isActiveStepValid()).toBe(true);
		expect(siteCreationEditService.activeStepResult()).toEqual(
			expect.objectContaining({ schengenStatus: { id: 9, code: 'NON_SCHENGEN' } }),
		);
		expect(
			toPhysicalLocationDraftResult(
				component.physicalLocationForm.getRawValue(),
				[{ id: 1, name: 'London' }],
				[{ id: 2, name: 'Heathrow', type: { id: 1, name: 'Airport' }, city: null }],
				[{ id: 3, name: 'Terminal 5' }],
				responseData.schengenStatuses,
			),
		).toEqual(expect.objectContaining({ schengenStatus: { id: 9, code: 'NON_SCHENGEN' } }));

		component.physicalLocationForm.controls.address.setValue('');
		await settleFixture();
		expect(siteCreationEditService.isActiveStepValid()).toBe(false);
		expect(
			toPhysicalLocationDraftResult(
				component.physicalLocationForm.getRawValue(),
				[{ id: 1, name: 'London' }],
				[{ id: 2, name: 'Heathrow', type: { id: 1, name: 'Airport' }, city: null }],
				[{ id: 3, name: 'Terminal 5' }],
				responseData.schengenStatuses,
			),
		).toEqual(expect.objectContaining({ schengenStatus: { id: 9, code: 'NON_SCHENGEN' } }));
	});

	it('includes the Not Applicable DTO in drafts when the Schengen control is disabled', async () => {
		responseData.schengenStatuses = [{ id: 10, code: NOT_APPLICABLE }];
		createComponent('RE3');
		await settleFixture();

		const controls = component.physicalLocationForm.controls;
		expect(controls.schengenStatus.disabled).toBe(true);
		expect(
			toPhysicalLocationDraftResult(
				component.physicalLocationForm.getRawValue(),
				[{ id: 1, name: 'London' }],
				[{ id: 2, name: 'Heathrow', type: { id: 1, name: 'Airport' }, city: null }],
				[{ id: 3, name: 'Terminal 5' }],
				responseData.schengenStatuses,
			),
		).toEqual(expect.objectContaining({ schengenStatus: { id: 10, code: NOT_APPLICABLE } }));
	});

	it.each([null, 'REMOVED_STATUS'])(
		'maps an unresolved Schengen selection %s to null in drafts',
		async code => {
			createComponent();
			await settleFixture();

			const draft = toPhysicalLocationDraftResult(
				{ ...component.physicalLocationForm.getRawValue(), schengenStatus: code },
				[],
				[],
				[],
				[{ id: 8, code: 'SCHENGEN' }],
			);
			expect(draft.schengenStatus).toBeNull();
			expect(toPhysicalLocationFormValue(draft).schengenStatus).toBeNull();
		},
	);

	it('clears and disables airport-only values when the selected transit location is a port', async () => {
		responseData.transitLocations = [
			airport(2, 'Heathrow', { id: 1, name: 'Airport' }),
			airport(4, 'Port', { id: 3, name: 'Port' }),
		];
		createComponent('RE3');
		await settleFixture();

		component.physicalLocationForm.controls.transitLocation.setValue(2);
		await settleFixture();
		const controls = component.physicalLocationForm.controls;
		expect(controls.gate.enabled).toBe(true);
		expect(controls.concourse.enabled).toBe(true);
		expect(controls.securityZone.enabled).toBe(true);

		controls.gate.setValue('G7');
		controls.concourse.setValue('North');
		controls.securityZone.setValue('ZONE1');
		controls.transitLocation.setValue(4);
		await settleFixture();

		expect(controls.gate.disabled).toBe(true);
		expect(controls.gate.value).toBe('');
		expect(controls.concourse.disabled).toBe(true);
		expect(controls.concourse.value).toBeNull();
		expect(controls.securityZone.disabled).toBe(true);
		expect(controls.securityZone.value).toBeNull();
	});

	it.each([true, false])(
		'waits for a transit type ID before querying restored Schengen options (saved ID: %s)',
		async hasSavedTypeId => {
			const transitLocation = airport(2, 'Heathrow', { id: 1, name: 'Airport' });
			const physicalLocation: PhysicalLocationStepResult = {
				city: { id: 1, name: 'London' },
				transitLocation: {
					id: 2,
					name: 'Heathrow',
					type: { id: 1, name: 'Airport' },
				},
				terminal: { id: 3, name: 'Terminal 5' },
				terminalPassengerType: 'DEPARTURES',
				gate: 'G7',
				address: '1 Airport Way',
				postCode: 'SW1A 1AA',
				securityZone: null,
				concourse: 'North',
				schengenStatus: { id: 8, code: 'SCHENGEN' },
			};
			if (!hasSavedTypeId) {
				Reflect.deleteProperty(physicalLocation.transitLocation.type!, 'id');
			}
			createComponent('RE1', physicalLocation);
			flushPendingRequests(isNotUrl(TRANSIT_LOCATION_URL));
			fixture.detectChanges();

			expect(requestedUrls.filter(url => url.includes(SC_API_SCHENGEN_OPTIONS_URL))).toHaveLength(0);

			flushRequest(TRANSIT_LOCATION_URL, [transitLocation]);
			await settleFixture();
			expect(requestedUrls.filter(url => url.includes(SC_API_SCHENGEN_OPTIONS_URL))).toEqual([
				`${SC_API_SCHENGEN_OPTIONS_URL}?regionCode=RE1&transitLocationType=1`,
			]);
		},
	);

	it.each(['object', 'string'])(
		'preserves restored Airport values with a saved %s transit type while reference data loads',
		async typeShape => {
			responseData.schengenStatuses = [
				{ id: 1, code: NOT_APPLICABLE },
				{ id: 2, code: 'Schengen' },
				{ id: 3, code: 'Non-Schengen' },
			];
			responseData.cities = [
				{ id: 1, label: 'London' },
				{ id: 6, label: 'Oxford' },
			];
			const physicalLocation: PhysicalLocationStepResult = {
				city: { id: 6, name: 'Oxford' },
				transitLocation: {
					id: 2,
					name: 'Heathrow',
					type: { id: 1, name: 'Airport' },
				},
				terminal: { id: 3, name: 'Terminal 5' },
				terminalPassengerType: 'DEPARTURES',
				gate: 'G7',
				address: '1 Airport Way',
				postCode: 'SW1A 1AA',
				securityZone: null,
				concourse: 'North',
				schengenStatus: { id: 2, code: 'Schengen' },
			};
			if (typeShape === 'string') {
				Reflect.set(physicalLocation.transitLocation, 'type', 'AIRPORT');
			}
			createComponent('RE1', physicalLocation);
			flushPendingRequests(isNotUrl(TRANSIT_LOCATION_URL));
			fixture.detectChanges();

			const controls = component.physicalLocationForm.controls;
			expect(controls.city.value).toBe(6);
			expect(controls.gate.value).toBe('G7');
			expect(controls.concourse.value).toBe('North');

			flushRequest(TRANSIT_LOCATION_URL, responseData.transitLocations);
			await settleFixture();

			expect(controls.city.value).toBe(6);
			expect(controls.gate.value).toBe('G7');
			expect(controls.concourse.value).toBe('North');
			expect(controls.schengenStatus.value).toBe('Schengen');
			const select = fixture.debugElement.query(
				By.css('av-single-select[formControlName="schengenStatus"]'),
			);
			expect(select).not.toBeNull();
			const selectedInput: HTMLInputElement = select.query(By.css('input')).nativeElement;
			expect(selectedInput.value).toBe('Schengen');
			expect(controls.gate.enabled).toBe(true);
			expect(controls.concourse.enabled).toBe(true);
			expect(controls.schengenStatus.enabled).toBe(true);
			expect(siteCreationEditService.activeStepResult()).toEqual(
				expect.objectContaining({ schengenStatus: { id: 2, code: 'Schengen' } }),
			);
		},
	);

	it('does not report a valid step when restored IDs are missing from current reference data', async () => {
		const physicalLocation: PhysicalLocationStepResult = {
			city: { id: 99, name: 'Removed City' },
			transitLocation: {
				id: 2,
				name: 'Heathrow',
				type: { id: 1, name: 'Airport' },
			},
			terminal: { id: 3, name: 'Terminal 5' },
			terminalPassengerType: 'DEPARTURES',
			gate: 'G7',
			address: '1 Airport Way',
			postCode: 'SW1A 1AA',
			securityZone: null,
			concourse: 'North',
			schengenStatus: { id: 8, code: 'SCHENGEN' },
		};
		createComponent('RE1', physicalLocation);
		await settleFixture();

		expect(siteCreationEditService.isActiveStepValid()).toBe(false);
		expect(siteCreationEditService.activeStepResult()).toBeNull();
	});
});
