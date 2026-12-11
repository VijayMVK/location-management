import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { ProgressStatus } from '../progress-tag';
import {
	SiteCreationWizardStepIndex,
	WIZARD_STEP_LABEL,
	WIZARD_STEP_LIST,
	WizardStepStatus,
} from '../site-creation-edit';
import { SiteCreationRequest } from '../site-creation-edit/models';
import { formatSummaryDate, formatSummaryValue } from './constants';
import { SiteCreationSummaryComponent } from './site-creation-summary.component';
import { toSiteCreationSummaryRows } from './site-creation-summary.mapper';

function createRequest(): SiteCreationRequest {
	const request = new SiteCreationRequest();
	request.requestCode = 'SCR-123';
	request.globalShopCode = 'SHOP-456';
	request.companySelection = {
		company: {
			id: 'company',
			code: 'CO',
			name: 'Selected company',
			group: 'Selected group',
			cfinCode: 'CFIN-12',
			country: { id: 1, code: 'CC', name: 'Company country' },
			region: { id: 2, code: 'REG', name: 'Selected region' },
			subregion: { id: 3, code: 'SUB', name: 'Selected subregion' },
			cluster: { id: 4, code: 'CLU', name: 'Selected cluster' },
			businessUnit: { id: 5, code: 'BU', name: 'Selected business unit' },
		},
		country: { id: 6, code: 'LC', name: 'Location country', codeIso: 'LCC', codeAlternative: 'LC' },
		operation: { id: 7, name: 'Selected operation' },
		branch: { id: 8, name: 'Selected branch' },
		backOffice: { id: 9, name: 'Selected back office' },
	};
	request.locationClassification = {
		siteType: 'Selected site type',
		siteType2: 'Selected site type 2',
		businessType: 'Selected business type',
		businessTypeLevel2: { id: 1, code: 'BT2' },
		salesType: 'Selected sales type',
		globalName: 'Saved global name',
		hybridFlag: true,
		hybridType: 'Selected hybrid type',
		isFranchise: false,
		subcontractorEquity: true,
		profitCenterLayer: 'Selected layer',
		costCenterCategory: 'Selected category',
		referenceSite: null,
		channel: { id: 2, code: 'CHANNEL', description: 'Channel description' },
		taxationType: 'Selected taxation',
		shopType: { id: 3, code: 'SHOP' },
		supplyChainRegion: 'Selected supply region',
		shopGrade: { id: 4, code: 'GRADE' },
	};
	request.locationIdentity = { localName: 'Saved local name', erpsDestination: 'Selected ERP' };
	request.physicalLocation = {
		city: { id: 1, name: 'Selected city' },
		transitLocation: { id: 2, name: 'Selected transit', type: { id: 3, name: 'Selected transit type' } },
		terminal: { id: 4, name: 'Selected terminal' },
		terminalPassengerType: 'Selected passengers',
		gate: 'Gate 5',
		address: 'Saved address',
		postCode: '12345',
		securityZone: 'Selected zone',
		concourse: 'Concourse 6',
		schengenStatus: { id: 7, code: 'SCHENGEN' },
	};
	request.operationalScheduleDetails = {
		reportingCurrency: { id: 1, code: 'EUR', description: 'Euro' },
		totalOperationalSpace: 0,
		pex: false,
		locationStatus: { id: 2, code: 'OPEN', description: 'Saved site status' },
		openingDate: '2026-03-15',
		projectedOpeningDate: '2026-04-15',
		reportingActiveStatus: 'Saved reporting status',
	};
	request.enrichment = {
		localSellingCurrency: { id: 1, code: 'USD', description: 'US Dollar' },
		numberOfPosDeployed: 0,
		totalContractualSpace: 125.25,
		posTechnology: 'Saved POS',
		posTechnologyType: 'Saved POS type',
		is24HoursValue: 'No',
		locationWorkingDays: [
			{ workingDay: 'Monday', openingHour: '22:00', closingHour: '06:00', open: true, nextDay: true },
			{ workingDay: 'Tuesday', openingHour: '', closingHour: '', open: false, nextDay: false },
			{
				workingDay: 'Wednesday',
				openingHour: '09:00',
				closingHour: '17:00',
				open: true,
				nextDay: false,
			},
		],
		gpsLatitude: 0,
		gpsLongitude: -12.345,
		locationBrand: 'Saved location brand',
		avoltaRetailBrand: { id: 2, code: 'AV-RETAIL' },
		avoltaFbBrand: { id: 3, code: 'AV-FB' },
		externalRetailMonobrand: { id: 4, code: 'RM', description: 'Retail monobrand' },
		externalFbMonobrand: { id: 5, code: 'FBM' },
		externalRetailMultibrands: [
			{ id: 6, code: 'R1', description: 'Retail one' },
			{ id: 7, code: 'R2', description: 'Retail two' },
		],
		externalFbMultibrands: [
			{ id: 8, code: 'FB1' },
			{ id: 9, code: 'FB2' },
		],
		serviceFormat: { id: 10, code: 'SF', description: 'Saved service format' },
		kitchenConcept: { id: 11, code: 'KC', description: 'Saved kitchen concept' },
		isMainShopWalkthrough: true,
		wsrl1: 'WSRL one',
		wsrl2: 'WSRL two',
		wsrl3: 'WSRL three',
		operationsGrouping: 'Saved operations grouping',
		contractCode: 'CON-1',
		contractDescription: 'Contract description',
		landlordCode: 'LAND-1',
		landlordDescription: 'Landlord description',
	};
	for (const step of WIZARD_STEP_LIST.slice(0, SiteCreationWizardStepIndex.SUMMARY)) {
		request.wizardSteps.set(step, WizardStepStatus.COMPLETED);
	}
	return request;
}

describe('site creation summary rows', () => {
	it('rejects unsupported object values instead of displaying object placeholders', () => {
		expect(() => formatSummaryValue({})).toThrow(TypeError);
		expect(() => formatSummaryValue({})).toThrow('Unsupported summary value');
	});

	it('formats exact date-only values but preserves identifiers that only start with a date', () => {
		expect(formatSummaryValue('2026-03-15')).toBe('03/15/2026');
		expect(formatSummaryValue('2026.03.15')).toBe('03/15/2026');
		expect(formatSummaryValue('2026-03-15-ABC')).toBe('2026-03-15-ABC');
		expect(formatSummaryDate('2026-11-17T14:48:40.226911200Z')).toBe('11/17/2026');
		expect(formatSummaryDate('2026-03-15-ABC')).toBe('2026-03-15-ABC');
	});

	it('shows every saved field from steps 1-6 with the wizard labels', () => {
		const rows = toSiteCreationSummaryRows(createRequest());
		const expected: Record<keyof typeof rows, Record<string, string>> = {
			companySelection: {
				Company: 'CO - Selected company',
				Country: 'Location country',
				Operation: 'Selected operation',
				Branch: 'Selected branch',
				'Back-Office': 'Selected back office',
				'Company Country': 'CC - Company country',
				Region: 'REG - Selected region',
				Subregion: 'SUB - Selected subregion',
				'Business Unit': 'BU - Selected business unit',
				Group: 'Selected group',
				'Company CFIN Code': 'CFIN-12',
			},
			locationClassification: {
				'Site type': 'Selected site type',
				'Site type Level 2': 'Selected site type 2',
				'Business Type': 'Selected business type',
				'Business Type Level 2': 'BT2',
				'Sales Type': 'Selected sales type',
				'Global Name': 'Saved global name',
				'Hybrid Flag': 'Yes',
				'Hybrid Type': 'Selected hybrid type',
				Franchise: 'No',
				'Sub Contractor Equity': 'Yes',
				'Profit Center Layer': 'Selected layer',
				'Cost Center Category': 'Selected category',
				'Reference Site': 'Not provided',
				Channel: 'CHANNEL',
				'Taxation Type': 'Selected taxation',
				'Shop Type': 'SHOP',
				'Supply Chain Region': 'Selected supply region',
				'Shop Grade': 'GRADE',
			},
			locationIdentity: { 'Local Name': 'Saved local name', 'ERPs Destination': 'Selected ERP' },
			physicalLocation: {
				City: 'Selected city',
				'Transit Location': 'Selected transit',
				'Transit Location Type': 'Selected transit type',
				Terminal: 'Selected terminal',
				'Terminal Passenger Type': 'Selected passengers',
				Gate: 'Gate 5',
				Address: 'Saved address',
				'Post Code / Zip Code': '12345',
				'Security Zone': 'Selected zone',
				Concourse: 'Concourse 6',
				'Schengen / Non-Schengen': 'SCHENGEN',
			},
			operationalScheduleDetails: {
				'Reporting Currency': 'EUR',
				'Total Operational Space': '0',
				PEX: 'No',
				'Site Status': 'Saved site status',
				'Opening Date': '03/15/2026',
				'Projected Opening Date': '04/15/2026',
				'Reporting Active Status': 'Saved reporting status',
			},
			enrichment: {
				'Local Selling Currency': 'USD',
				'Number of POS deployed': '0',
				'Total Contractual Space': '125.25',
				'POS Technology': 'Saved POS',
				'POS Technology Type': 'Saved POS type',
				'Open 24/7': 'No',
				'Weekly Working Hours':
					'Monday: 22:00 - 06:00 (next day), Tuesday: Closed, Wednesday: 09:00 - 17:00',
				'GPS Latitude': '0',
				'GPS Longitude': '-12.345',
				'Location Brand': 'Saved location brand',
				'Avolta Retail Brand': 'AV-RETAIL',
				'Avolta F&B Brand': 'AV-FB',
				'External Retail Monobrand': 'Retail monobrand',
				'External F&B Monobrand': 'FBM',
				'External Retail Multibrand': 'Retail one, Retail two',
				'External F&B Multibrand': 'FB1, FB2',
				'Service Format': 'Saved service format',
				'Kitchen Concept': 'Saved kitchen concept',
				'Main Shop Is Walkthrough': 'Yes',
				'WSRL 1': 'WSRL one',
				'WSRL 2': 'WSRL two',
				'WSRL 3': 'WSRL three',
				'Operations Grouping': 'Saved operations grouping',
				'Contract Code': 'CON-1',
				'Contract Description': 'Contract description',
				'Landlord Code': 'LAND-1',
				'Landlord Description': 'Landlord description',
			},
		};
		for (const section of Object.keys(expected) as (keyof typeof rows)[]) {
			expect(Object.fromEntries(rows[section].map(row => [row.label, row.value]))).toEqual(
				expected[section],
			);
			expect(new Set(rows[section].map(row => row.label)).size).toBe(rows[section].length);
		}
	});

	it('leaves unsaved steps empty instead of supplying sample values', () => {
		expect(Object.values(toSiteCreationSummaryRows(new SiteCreationRequest()))).toEqual([
			[],
			[],
			[],
			[],
			[],
			[],
		]);
	});

	it('handles missing optional selections and incomplete saved schedules without inventing hours', () => {
		const request = createRequest();
		request.companySelection.branch = null;
		request.companySelection.backOffice = null;
		request.locationClassification.channel = null;
		request.physicalLocation.transitLocation.type = null;
		request.enrichment.localSellingCurrency = null;
		request.enrichment.externalRetailMultibrands = [];
		request.enrichment.externalFbMultibrands = null;
		request.enrichment.wsrl1 = null;
		request.enrichment.operationsGrouping = null;
		request.enrichment.is24HoursValue = null;
		request.enrichment.isMainShopWalkthrough = null;
		delete request.enrichment.contractDescription;
		request.enrichment.locationWorkingDays = [
			{
				workingDay: 'Friday',
				openingHour: '',
				closingHour: '',
				open: true,
				nextDay: false,
			},
		];
		const rows = toSiteCreationSummaryRows(request);
		expect(rows.companySelection).toEqual(
			expect.arrayContaining([
				{ label: 'Branch', value: 'Not provided' },
				{ label: 'Back-Office', value: 'Not provided' },
			]),
		);
		expect(rows.enrichment).toEqual(
			expect.arrayContaining([
				{ label: 'Local Selling Currency', value: 'Not provided' },
				{ label: 'External Retail Multibrand', value: 'None' },
				{ label: 'External F&B Multibrand', value: 'Not provided' },
				{ label: 'Weekly Working Hours', value: 'Friday: Not provided - Not provided' },
				{ label: 'WSRL 1', value: 'Not provided' },
				{ label: 'Operations Grouping', value: 'Not provided' },
				{ label: 'Contract Description', value: 'Not provided' },
				{ label: 'Open 24/7', value: 'Not provided' },
				{ label: 'Main Shop Is Walkthrough', value: 'Not provided' },
			]),
		);
		expect(rows.locationClassification).toContainEqual({ label: 'Channel', value: 'Not provided' });
		expect(rows.physicalLocation).toContainEqual({
			label: 'Transit Location Type',
			value: 'Not provided',
		});
	});
});

describe('SiteCreationSummaryComponent', () => {
	let fixture: ComponentFixture<SiteCreationSummaryComponent>;
	let component: SiteCreationSummaryComponent;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [SiteCreationSummaryComponent],
			providers: [
				provideRouter([]),
				provideNoopAnimations(),
				provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
			],
		}).compileComponents();
		fixture = TestBed.createComponent(SiteCreationSummaryComponent);
		component = fixture.componentInstance;
		fixture.componentRef.setInput('siteCreationRequest', createRequest());
		fixture.detectChanges();
	});

	it('keeps the two-column sections, completion tags, and edit actions', () => {
		expect(component.columns().map(column => column.map(section => section.id))).toEqual([
			['company-selection', 'location-identity', 'operational-schedule'],
			['location-classification', 'physical-location', 'enrichment'],
		]);
		expect(component.editableSectionCount()).toBe(6);
		expect(component.completedSectionCount()).toBe(6);
		expect(fixture.nativeElement.querySelectorAll('av-button')).toHaveLength(6);
		expect(fixture.nativeElement.textContent).toContain('Weekly Working Hours');
		expect(fixture.nativeElement.textContent).toContain('22:00 - 06:00 (next day)');
		expect(fixture.nativeElement.textContent).toContain('WSRL three');
		expect(fixture.nativeElement.textContent).toContain('Saved operations grouping');
		expect(fixture.nativeElement.textContent).toContain('Contract description');
		expect(fixture.nativeElement.textContent).toContain('Landlord description');
	});

	it('prepends leading process-stage sections above Company Selection', () => {
		fixture.componentRef.setInput('leadingSections', [
			{
				id: 'process-approval-details',
				title: 'Approval details',
				icon: 'fact_check',
				rows: [{ label: 'WSRL 1', value: '22' }],
				emptyMessage: '',
				showActions: false,
				statusTag: {
					label: 'Completed',
					severity: ProgressStatus.COMPLETED,
				},
			},
		]);
		fixture.componentRef.setInput('omitEnrichmentFieldLabels', ['WSRL 1', 'WSRL 2', 'WSRL 3']);
		fixture.detectChanges();

		expect(component.columns()[0].map(section => section.id)).toEqual([
			'process-approval-details',
			'company-selection',
			'location-identity',
			'operational-schedule',
		]);
		expect(component.enrichmentRows().some(row => row.label === 'WSRL 1')).toBe(false);
	});

	it('shows captured information with overview meta', () => {
		const sections = component.columns().flat();
		expect(sections.map(section => section.id)).not.toContain('derived-mapping');
		expect(component.metaFields()).toEqual([
			{ label: 'Request ID', value: 'SCR-123' },
			{ label: 'Location name', value: 'Saved global name' },
			{ label: 'Location type', value: 'Selected site type 2' },
			{ label: 'Company', value: 'Selected company' },
			{ label: 'Region', value: 'Selected region' },
			{ label: 'Global shop code', value: 'SHOP-456' },
		]);
		expect(component.subtitle()).toBe('SCR-123 - Saved global name');
		expect(component.companySelectionRows()).toContainEqual({
			label: 'Company',
			value: 'CO - Selected company',
		});
		expect(component.locationClassificationRows()).toContainEqual({
			label: 'Global Name',
			value: 'Saved global name',
		});
		expect(fixture.nativeElement.textContent).not.toContain(
			'Derived values and downstream mapping',
		);
	});

	it('renders backend statuses for empty and saved draft steps', () => {
		fixture.componentRef.setInput('siteCreationRequest', new SiteCreationRequest());
		fixture.detectChanges();
		const sections = component.columns().flat();
		expect(component.completedSectionCount()).toBe(0);
		expect(sections.find(section => section.id === 'enrichment').statusTag.severity).toBe(
			ProgressStatus.SKIPPED,
		);
		expect(sections.find(section => section.id === 'company-selection').statusTag.severity).toBe(
			ProgressStatus.NOT_STARTED,
		);
		expect(sections.find(section => section.id === 'enrichment').emptyMessage).toBe(
			'Skipped. Enrichment does not block submission.',
		);
		expect(component.metaFields()).toContainEqual({
			label: 'Global shop code',
			value: 'Not provided',
		});

		const draft = createRequest();
		draft.wizardSteps.set(WIZARD_STEP_LABEL.OPERATIONAL_AND_SCHEDULE_DETAILS, WizardStepStatus.CURRENT);
		draft.wizardSteps.set(WIZARD_STEP_LABEL.ADDITIONAL_LM_ENRICHMENT, WizardStepStatus.SKIPPED);
		draft.enrichment = null;
		fixture.componentRef.setInput('siteCreationRequest', draft);
		fixture.detectChanges();
		const updatedSections = component.columns().flat();
		const schedule = updatedSections.find(section => section.id === 'operational-schedule');
		const enrichment = updatedSections.find(section => section.id === 'enrichment');
		expect(schedule.statusTag.severity).toBe(ProgressStatus.COMPLETED);
		expect(schedule.rows).toContainEqual({
			label: 'Reporting Currency',
			value: 'EUR',
		});
		expect(enrichment.statusTag.severity).toBe(ProgressStatus.SKIPPED);
		expect(enrichment.emptyMessage).toBe('Skipped. Enrichment does not block submission.');
		expect(fixture.nativeElement.textContent).toContain(enrichment.emptyMessage);
		expect(component.completedSectionCount()).toBe(5);
	});

	it('hides all edit actions in the read-only request details view', () => {
		fixture.componentRef.setInput('allowActions', false);
		fixture.detectChanges();
		expect(
			component
				.columns()
				.flat()
				.every(section => !section.showActions),
		).toBe(true);
		expect(fixture.nativeElement.querySelectorAll('av-button')).toHaveLength(0);
	});

	it('updates the displayed values when another saved request is supplied', () => {
		const request = createRequest();
		request.locationIdentity.localName = 'Updated local name';
		request.enrichment.is24HoursValue = 'Yes';
		fixture.componentRef.setInput('siteCreationRequest', request);
		fixture.detectChanges();
		expect(fixture.nativeElement.textContent).toContain('Updated local name');
		expect(component.enrichmentRows()).toContainEqual({ label: 'Open 24/7', value: 'Yes' });

		request.enrichment.is24HoursValue = 'Airport Operating hours';
		fixture.componentRef.setInput('siteCreationRequest', { ...request, enrichment: { ...request.enrichment } });
		fixture.detectChanges();
		expect(component.enrichmentRows()).toContainEqual({
			label: 'Open 24/7',
			value: 'Airport Operating hours',
		});
	});

	it.each([
		SiteCreationWizardStepIndex.COMPANY_SELECTION,
		SiteCreationWizardStepIndex.LOCATION_CLASSIFICATION,
		SiteCreationWizardStepIndex.LOCATION_IDENTITY,
		SiteCreationWizardStepIndex.PHYSICAL_LOCATION,
		SiteCreationWizardStepIndex.OPERATIONAL_SCHEDULE_DETAILS,
		SiteCreationWizardStepIndex.ENRICHMENT,
	])('requests editing step %s in the enclosing wizard', step => {
		const editStep = jest.fn();
		component.editStep.subscribe(editStep);
		component.onEditStep(step);
		expect(editStep).toHaveBeenCalledWith(step);
	});
});
