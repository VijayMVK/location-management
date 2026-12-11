import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { SiteCreationRequest } from '../../models';
import { SiteCreationEditService } from '../../site-creation-edit.service';
import { SiteCreationWizardStepIndex } from '../../constants';
import { SiteCreationSummaryComponent } from '../../../site-creation-summary';
import { SiteCreationWizardSummaryComponent } from './site-creation-wizard-summary.component';

function createTestRequest(): SiteCreationRequest {
	const request = new SiteCreationRequest();
	request.requestCode = 'SCR-TEST';
	request.companySelection = {
		company: {
			id: '1',
			code: '201',
			name: 'WDFG Jersey Ltd',
			group: 'Dufry',
			cfinCode: '2503',
			country: { id: 238, code: 'GB', name: 'United Kingdom' },
			region: { id: 0, code: 'RE1', name: 'RE1' },
			cluster: { id: 1, code: 'CL01', name: 'UK & Germany' },
			businessUnit: { id: 4, code: 'BU33', name: 'Central Europe' },
		},
		country: {
			id: 238,
			name: 'United Kingdom',
			code: 'GB',
			codeIso: 'GBR',
			codeAlternative: 'UNK',
		},
		operation: { id: 24, name: 'Other Sales' },
		branch: { id: 257, name: 'Jersey' },
		backOffice: { id: 206, name: 'Jersey' },
	};
	request.locationClassification = {
		siteType: 'Airport',
		siteType2: 'Trading area',
		businessType: 'F&B',
		businessTypeLevel2: { id: 3, code: 'F&B' },
		isFranchise: false,
		salesType: 'Not Applicable',
		globalName: 'myShop12',
		hybridFlag: false,
		hybridType: 'No hybrid',
		channel: { id: 2, code: 'Airport', description: 'Airport shops' },
		taxationType: 'Not applicable',
		shopType: { id: 1, code: 'Hybrid' },
		supplyChainRegion: 'Cardiff',
		shopGrade: { id: 7, code: 'Not Applicable' },
		subcontractorEquity: true,
		profitCenterLayer: 'Regional',
		costCenterCategory: 'A - SHOPS',
		referenceSite: null,
	};
	return request;
}

describe('SiteCreationWizardSummaryComponent', () => {
	let component: SiteCreationWizardSummaryComponent;
	let fixture: ComponentFixture<SiteCreationWizardSummaryComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [SiteCreationWizardSummaryComponent],
			providers: [
				provideHttpClient(),
				provideHttpClientTesting(),
				provideNoopAnimations(),
				provideRouter([]),
				provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
				SiteCreationEditService,
			],
		}).compileComponents();

		const editService = TestBed.inject(SiteCreationEditService);
		editService.siteCreationRequest.set(createTestRequest());

		fixture = TestBed.createComponent(SiteCreationWizardSummaryComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should expose the live summary request and require confirmation', () => {
		expect(component.siteCreationRequest()?.requestCode).toBe('SCR-TEST');
		expect(component.siteCreationRequest()?.companySelection).toBeTruthy();
		expect(component.confirmationForm.valid).toBe(false);
		component.confirmationForm.controls.confirmation.setValue(true);
		expect(component.confirmationForm.valid).toBe(true);
	});

	it('forwards a summary edit action to the modal wizard', () => {
		const navigateStep = jest.fn();
		TestBed.inject(SiteCreationEditService).stepNavigation.subscribe(navigateStep);
		const summary = fixture.debugElement.query(By.directive(SiteCreationSummaryComponent))
			.componentInstance as SiteCreationSummaryComponent;
		summary.onEditStep(SiteCreationWizardStepIndex.PHYSICAL_LOCATION);
		expect(navigateStep).toHaveBeenCalledWith(SiteCreationWizardStepIndex.PHYSICAL_LOCATION);
	});
});
