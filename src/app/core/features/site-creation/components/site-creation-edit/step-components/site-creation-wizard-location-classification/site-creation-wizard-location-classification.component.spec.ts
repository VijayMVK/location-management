import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Validators } from '@angular/forms';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { SC_API_URL } from 'app/core/features/site-creation/services/site-creation.service';
import { ADMIN_SALES_TYPE, NOT_APPLICABLE } from '.';
import { SiteCreationWizardStepIndex } from '../..';
import {
	CompanySelectionStepResult,
	LocationClassificationStepResult,
	SiteCreationRequest,
	toLocationClassificationFormValue,
} from '../../models';
import { SiteCreationEditService } from '../../site-creation-edit.service';
import {
	flushLocationClassificationLookups,
	LocationClassificationLookupResponses,
} from './location-classification-lookups.testing';
import { ReferenceSiteDTO } from './reference-site-grid';
import { LocationClassificationService } from './site-creation-wizard-location-classification-data.service';
import {
	ADMINISTRATION_SITE_TYPE,
	DEFAULT_COST_CENTER_CATEGORY,
	KITCHEN_SITE_TYPE,
	SHOP_ADMIN_SITE_TYPE,
	SHOP_SITE_TYPE,
	SiteCreationWizardLocationClassificationComponent,
	WAREHOUSE_SITE_TYPE,
} from './site-creation-wizard-location-classification.component';

describe('SiteCreationWizardLocationClassificationComponent', () => {
	let component: SiteCreationWizardLocationClassificationComponent;
	let fixture: ComponentFixture<SiteCreationWizardLocationClassificationComponent>;
	let httpTesting: HttpTestingController;
	let service: SiteCreationEditService;
	let companySelection: CompanySelectionStepResult;
	let shopClassification: LocationClassificationStepResult;
	let shopLookups: LocationClassificationLookupResponses;
	const resizeObserverDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'ResizeObserver');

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

	function flushLookups(responses = shopLookups): void {
		flushLocationClassificationLookups(httpTesting, responses);
		fixture.detectChanges();
	}

	function createComponent(saved?: LocationClassificationStepResult): void {
		const request = new SiteCreationRequest();
		request.requestCode = 'REQ-1';
		request.companySelection = companySelection;
		if (saved) {
			request.locationClassification = saved;
		}
		service.siteCreationRequest.set(request);
		fixture = TestBed.createComponent(SiteCreationWizardLocationClassificationComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
		flushLookups();
	}

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [SiteCreationWizardLocationClassificationComponent],
			providers: [
				SiteCreationEditService,
				provideHttpClient(),
				provideHttpClientTesting(),
				provideNoopAnimations(),
				provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
			],
		}).compileComponents();

		httpTesting = TestBed.inject(HttpTestingController);
		service = TestBed.inject(SiteCreationEditService);
		companySelection = {
			company: {
				id: 'company-1',
				code: 'CH01',
				name: 'Swiss Retail',
				group: 'Dufry',
				cfinCode: 'CF01',
				subregion: { id: 11, code: 'CE', name: 'Central Europe' },
				country: { id: 101, code: 'CH', name: 'Switzerland' },
				cluster: { id: 21, code: 'ALP', name: 'Alpine' },
				region: { id: 1, code: 'EUR', name: 'Europe' },
				businessUnit: { id: 31, code: 'RET', name: 'Retail' },
			},
			country: { id: 101, name: 'Switzerland', code: 'CH', codeIso: 'CHE', codeAlternative: 'CHE' },
			operation: { id: 41, name: 'Zurich Airport' },
			branch: null,
			backOffice: null,
		};
		shopClassification = {
			siteType: SHOP_SITE_TYPE,
			siteType2: SHOP_SITE_TYPE,
			businessType: 'Retail',
			businessTypeLevel2: { id: 11, code: 'Core Retail' },
			salesType: 'Duty Free',
			globalName: 'Zurich Airport Main',
			hybridFlag: false,
			isFranchise: false,
			subcontractorEquity: false,
			profitCenterLayer: 'Layer 1',
			costCenterCategory: DEFAULT_COST_CENTER_CATEGORY,
			referenceSite: null,
			hybridType: 'No hybrid',
			channel: { id: 21, code: 'Airside', description: 'Airside departures' },
			taxationType: 'Bonded',
			shopType: { id: 31, code: 'Walkthrough' },
			supplyChainRegion: 'EU',
			shopGrade: { id: 41, code: 'A' },
		};
		shopLookups = {
			'site-types': [SHOP_SITE_TYPE, KITCHEN_SITE_TYPE, ADMINISTRATION_SITE_TYPE, WAREHOUSE_SITE_TYPE],
			'site-types/level2': [SHOP_SITE_TYPE, KITCHEN_SITE_TYPE],
			'business-types': ['Retail', 'Food & Beverage'],
			'business-types/level2': [{ id: 11, code: 'Core Retail' }],
			'profit-center-layers': ['Layer 1'],
			'cost-center-categories': [DEFAULT_COST_CENTER_CATEGORY],
			'hybrid-types': [{ id: 1, code: 'No hybrid' }],
			'sales-types': ['Duty Free', ADMIN_SALES_TYPE],
			channels: [
				{ id: 21, code: 'Airside', shortCode: 'AIR', description: 'Airside departures' },
				{ id: 22, code: 'Remote', description: 'Remote location' },
			],
			'taxation-types': ['Bonded'],
			'shop-types': [{ id: 31, code: 'Walkthrough' }],
			'supply-chain-regions': ['EU', 'APAC'],
			'shop-grades': [{ id: 41, code: 'A' }],
		};
	});

	afterEach(() => {
		httpTesting.verify();
	});

	it('starts with an incomplete step and locks fields that do not yet apply', () => {
		createComponent();
		const controls = component.classificationForm.controls;

		expect(service.isActiveStepValid()).toBe(false);
		expect(service.activeStepResult()).toBeNull();
		expect(component.contextSummaryItems()[0].value).toBe('CH01 - Swiss Retail');
		expect(controls.hybridFlag.disabled).toBe(true);
		expect(controls.isFranchise.disabled).toBe(true);
		expect(controls.costCenterCategory.disabled).toBe(true);
		expect(controls.costCenterCategory.value).toBe(DEFAULT_COST_CENTER_CATEGORY);
		expect(component.isSupplyChainRegionInactive()).toBe(true);
		expect(component.isShopTypeInactive()).toBe(true);
		expect(controls.subcontractorEquity.value).toBe(false);
		expect(controls.subcontractorEquity.valid).toBe(true);
		expect(controls.profitCenterLayer.hasValidator(Validators.required)).toBe(true);
	});

	it('blocks drafts immediately when a parent selection changes until its lookup chain settles', () => {
		createComponent(shopClassification);
		expect(service.canSaveActiveStepDraft()).toBe(true);
		component.classificationForm.controls.siteTypeLevel2.setValue(KITCHEN_SITE_TYPE);
		expect(service.canSaveActiveStepDraft()).toBe(false);
		flushLookups();
		expect(service.canSaveActiveStepDraft()).toBe(true);
	});

	it('allows incomplete drafts with no selected parents once empty lookups load', () => {
		createComponent();
		expect(service.canSaveActiveStepDraft()).toBe(true);
		expect(service.isActiveStepValid()).toBe(false);
	});

	it('completes a Retail Shop with lookup-backed selections and a reference site', () => {
		createComponent();
		const controls = component.classificationForm.controls;
		component.classificationForm.patchValue({ siteType: SHOP_SITE_TYPE, businessType: 'Retail' });
		flushLookups();
		controls.siteTypeLevel2.setValue(SHOP_SITE_TYPE);
		flushLookups();
		controls.salesType.setValue('Duty Free');
		flushLookups();
		component.classificationForm.patchValue({
			globalName: 'Zurich Airport Main',
			profitCenterLayer: 'Layer 1',
			channel: 'Airside',
			supplyChainRegion: 'EU',
		});
		flushLookups();
		const referenceSite: ReferenceSiteDTO = {
			id: 7,
			globalShopCode: 'GS007',
			globalShopName: 'North Shop',
			localShopCode: 'LS007',
			centralFinanceCode: 'CF007',
			sapCode: 'SAP007',
		};
		component.onReferenceSiteSelected(referenceSite);
		fixture.detectChanges();

		expect(component.channelOptions()).toEqual([
			{ key: 'Airside', label: 'AIR - Airside departures' },
			{ key: 'Remote', label: 'Remote - Remote location' },
		]);
		expect(component.classificationForm.controls.channel.value).toBe('Airside');
		expect(component.referenceSite()).toEqual(referenceSite);
		expect(component.isChannelRequired()).toBe(true);
		expect(component.isBusinessTypeLevel2Required()).toBe(true);
		expect(component.isShopGradeRequired()).toBe(true);
		expect(component.isTaxationTypeRequired()).toBe(true);
		expect(component.isSupplyChainRegionInactive()).toBe(false);
		expect(service.isActiveStepValid()).toBe(true);
		expect(service.activeStepResult()).toEqual({ ...shopClassification, referenceSite });
	});

	it('allows a hybrid Shop with Admin sales and an optional Shop Grade', () => {
		createComponent(shopClassification);
		const controls = component.classificationForm.controls;
		controls.hybridFlag.setValue(true);
		controls.salesType.setValue(ADMIN_SALES_TYPE);
		flushLookups({
			...shopLookups,
			'hybrid-types': [{ id: 2, code: 'Retail and Food' }],
			'shop-grades': [{ id: 7, code: NOT_APPLICABLE }],
		});

		expect(controls.hybridFlag.enabled).toBe(true);
		expect(controls.hybridType.enabled).toBe(true);
		expect(controls.hybridType.value).toBe('Retail and Food');
		expect(controls.shopGrade.enabled).toBe(true);
		expect(component.isShopGradeRequired()).toBe(false);
		expect(controls.shopGrade.hasValidator(Validators.required)).toBe(false);
		expect(controls.shopGrade.value).toBe(NOT_APPLICABLE);
		expect(service.isActiveStepValid()).toBe(true);
		expect(service.activeStepResult()).toMatchObject({
			hybridFlag: true,
			hybridType: 'Retail and Food',
			salesType: ADMIN_SALES_TYPE,
			shopGrade: { id: 7, code: NOT_APPLICABLE },
		});
	});

	it('locks Kitchen sales, taxation and grade while enabling Franchise for a non-Retail business', () => {
		createComponent();
		component.classificationForm.patchValue({
			siteType: KITCHEN_SITE_TYPE,
			businessType: 'Food & Beverage',
			globalName: 'Airport Kitchen',
			profitCenterLayer: 'Layer 1',
		});
		flushLookups({
			...shopLookups,
			'site-types/level2': [KITCHEN_SITE_TYPE],
			'business-types/level2': [],
			channels: [],
			'sales-types': [NOT_APPLICABLE],
			'shop-types': [{ id: 16, code: NOT_APPLICABLE }],
			'shop-grades': [{ id: 7, code: NOT_APPLICABLE }],
		});
		const controls = component.classificationForm.controls;

		for (const control of [controls.salesType, controls.taxationType, controls.shopGrade]) {
			expect(control.disabled).toBe(true);
			expect(control.value).toBe(NOT_APPLICABLE);
		}
		expect(controls.shopType.value).toBe(NOT_APPLICABLE);
		expect(component.shopTypeOptions()).toEqual([{ key: NOT_APPLICABLE, label: NOT_APPLICABLE }]);
		expect(component.shopGradeOptions()).toEqual([{ key: NOT_APPLICABLE, label: NOT_APPLICABLE }]);
		expect(controls.costCenterCategory.disabled).toBe(true);
		expect(controls.supplyChainRegion.disabled).toBe(true);
		expect(controls.supplyChainRegion.value).toBe(NOT_APPLICABLE);
		expect(controls.isFranchise.enabled).toBe(true);
		expect(controls.isFranchise.hasValidator(Validators.required)).toBe(true);
		expect(controls.isFranchise.value).toBe(false);
		expect(service.isActiveStepValid()).toBe(true);
	});

	it('requires an editable Administration Cost Center Category and accepts the selected category', () => {
		createComponent();
		component.classificationForm.controls.siteType.setValue(ADMINISTRATION_SITE_TYPE);
		flushLookups({
			...shopLookups,
			'site-types/level2': [ADMINISTRATION_SITE_TYPE],
			'sales-types': [ADMIN_SALES_TYPE],
			'shop-types': [{ id: 16, code: NOT_APPLICABLE }],
			'shop-grades': [{ id: 7, code: NOT_APPLICABLE }],
			'cost-center-categories': ['A - ADMIN', 'A - OTHER'],
		});
		const controls = component.classificationForm.controls;

		expect(controls.costCenterCategory.enabled).toBe(true);
		expect(controls.costCenterCategory.hasValidator(Validators.required)).toBe(true);
		expect(controls.costCenterCategory.invalid).toBe(true);
		controls.costCenterCategory.setValue('A - ADMIN');
		expect(controls.costCenterCategory.valid).toBe(true);
		expect(controls.hybridFlag.disabled).toBe(true);
		expect(controls.taxationType.disabled).toBe(true);
		expect(controls.taxationType.value).toBe(NOT_APPLICABLE);
	});

	it('resets Shop-only flags for a Warehouse and defaults its editable category to A - SHOPS', () => {
		createComponent(shopClassification);
		const controls = component.classificationForm.controls;
		controls.hybridFlag.setValue(true);
		flushLookups({ ...shopLookups, 'hybrid-types': [{ id: 2, code: 'Retail and Food' }] });
		controls.siteType.setValue(WAREHOUSE_SITE_TYPE);
		flushLookups({
			...shopLookups,
			'site-types/level2': [WAREHOUSE_SITE_TYPE],
			'cost-center-categories': [DEFAULT_COST_CENTER_CATEGORY, 'Supply Chain Logistics'],
			'sales-types': ['Duty Free'],
			'shop-types': [{ id: 16, code: NOT_APPLICABLE }],
			'shop-grades': [{ id: 7, code: NOT_APPLICABLE }],
		});

		expect(controls.hybridFlag.disabled).toBe(true);
		expect(controls.hybridFlag.value).toBe(false);
		expect(controls.hybridType.disabled).toBe(true);
		expect(controls.hybridType.value).toBe('No hybrid');
		expect(controls.costCenterCategory.enabled).toBe(true);
		expect(controls.costCenterCategory.value).toBe(DEFAULT_COST_CENTER_CATEGORY);
		expect(component.costCenterCategoryOptions()).toEqual([
			{ key: DEFAULT_COST_CENTER_CATEGORY, label: DEFAULT_COST_CENTER_CATEGORY },
			{ key: 'Supply Chain Logistics', label: 'Supply Chain Logistics' },
		]);
		controls.costCenterCategory.setValue('Supply Chain Logistics');
		expect(controls.costCenterCategory.valid).toBe(true);
		expect(component.isTaxationTypeRequired()).toBe(true);
		expect(controls.shopGrade.disabled).toBe(true);
		expect(controls.shopGrade.value).toBe(NOT_APPLICABLE);
		expect(component.shopGradeOptions()).toEqual([{ key: NOT_APPLICABLE, label: NOT_APPLICABLE }]);
		expect(component.shopTypeOptions()).toEqual([{ key: NOT_APPLICABLE, label: NOT_APPLICABLE }]);
		expect(controls.shopType.value).toBe(NOT_APPLICABLE);
	});

	it('restores saved classification codes and retains the complete result after lookups load', () => {
		createComponent(shopClassification);

		expect(component.classificationForm.getRawValue()).toEqual(
			toLocationClassificationFormValue(shopClassification),
		);
		expect(service.isActiveStepValid()).toBe(true);
		expect(service.activeStepResult()).toEqual(shopClassification);
	});

	it('preselects backend Not Applicable options for Shop Admin and saves their lookup DTOs', () => {
		createComponent(shopClassification);
		const getShopGrades = jest.spyOn(TestBed.inject(LocationClassificationService), 'getShopGrades');
		component.classificationForm.controls.siteType.setValue(SHOP_ADMIN_SITE_TYPE);
		flushLookups({
			...shopLookups,
			'site-types/level2': [SHOP_ADMIN_SITE_TYPE],
			'sales-types': [ADMIN_SALES_TYPE],
			'shop-types': [{ id: 16, code: NOT_APPLICABLE }],
			'shop-grades': [{ id: 7, code: NOT_APPLICABLE }],
		});

		expect(getShopGrades).toHaveBeenCalledWith(SHOP_ADMIN_SITE_TYPE, ADMIN_SALES_TYPE);
		expect(component.classificationForm.controls.shopType.value).toBe(NOT_APPLICABLE);
		expect(component.classificationForm.controls.shopGrade.value).toBe(NOT_APPLICABLE);
		expect(component.shopGradeOptions()).toEqual([{ key: NOT_APPLICABLE, label: NOT_APPLICABLE }]);
		service.saveDraftSiteCreationRequest(SiteCreationWizardStepIndex.LOCATION_CLASSIFICATION).subscribe();
		const saveRequest = httpTesting.expectOne(
			`${SC_API_URL}requests/REQ-1/location-classification/draft`,
		);
		expect(saveRequest.request.method).toBe('POST');
		expect(saveRequest.request.body).toMatchObject({
			shopType: { id: 16, code: NOT_APPLICABLE },
			shopGrade: { id: 7, code: NOT_APPLICABLE },
			taxationType: NOT_APPLICABLE,
			hybridFlag: false,
		});
		saveRequest.flush({ requestCode: 'REQ-1' });
	});

	it('replaces dependent selections from new lookups when Site Type Level 2 changes', () => {
		createComponent(shopClassification);
		component.classificationForm.controls.siteTypeLevel2.setValue(KITCHEN_SITE_TYPE);
		flushLookups({
			...shopLookups,
			'sales-types': ['Duty Paid'],
			channels: [{ id: 22, code: 'Landside', shortCode: 'LAND', description: 'Public area' }],
			'shop-types': [{ id: 16, code: NOT_APPLICABLE }],
			'shop-grades': [{ id: 7, code: NOT_APPLICABLE }],
		});

		expect(component.classificationForm.getRawValue()).toMatchObject({
			siteType: SHOP_SITE_TYPE,
			siteTypeLevel2: KITCHEN_SITE_TYPE,
			businessType: 'Retail',
			businessTypeLevel2: 'Core Retail',
			globalName: 'Zurich Airport Main',
			salesType: 'Duty Paid',
			channel: 'Landside',
			shopType: NOT_APPLICABLE,
			shopGrade: NOT_APPLICABLE,
		});
		expect(component.channelOptions()).toEqual([{ key: 'Landside', label: 'LAND - Public area' }]);
		expect(component.salesTypeOptions()).toEqual([{ key: 'Duty Paid', label: 'Duty Paid' }]);
		expect(service.isActiveStepValid()).toBe(true);
		expect(service.activeStepResult()).toMatchObject({
			shopType: { id: 16, code: NOT_APPLICABLE },
			shopGrade: { id: 7, code: NOT_APPLICABLE },
		});
	});
});
