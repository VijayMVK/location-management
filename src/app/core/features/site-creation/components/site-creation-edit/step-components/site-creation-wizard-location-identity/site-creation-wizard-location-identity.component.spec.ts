import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { LocationClassificationStepResult } from '../../models';
import { SiteCreationRequest } from '../../models/site-creation.model';
import { SiteCreationEditService } from '../../site-creation-edit.service';
import {
	DEFAULT_COST_CENTER_CATEGORY,
	SHOP_SITE_TYPE,
} from '../site-creation-wizard-location-classification/site-creation-wizard-location-classification.component';
import { SiteCreationWizardLocationIdentityComponent } from './site-creation-wizard-location-identity.component';

describe('SiteCreationWizardLocationIdentityComponent', () => {
	let component: SiteCreationWizardLocationIdentityComponent;
	let fixture: ComponentFixture<SiteCreationWizardLocationIdentityComponent>;

	function configureSavedNames(globalName: string, localName?: string): void {
		fixture.destroy();
		const request = new SiteCreationRequest();
		const classification: LocationClassificationStepResult = {
			siteType: 'Location',
			siteType2: SHOP_SITE_TYPE,
			businessType: 'Retail',
			businessTypeLevel2: null,
			salesType: null,
			globalName,
			hybridFlag: false,
			isFranchise: false,
			subcontractorEquity: false,
			profitCenterLayer: 'Layer 1',
			costCenterCategory: DEFAULT_COST_CENTER_CATEGORY,
			referenceSite: null,
			hybridType: null,
			channel: null,
			taxationType: null,
			shopType: null,
			supplyChainRegion: null,
			shopGrade: null,
		};
		request.locationClassification = classification;
		if (localName !== undefined) {
			request.locationIdentity = { localName, erpsDestination: null };
		}
		TestBed.inject(SiteCreationEditService).siteCreationRequest.set(request);

		fixture = TestBed.createComponent(SiteCreationWizardLocationIdentityComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	}

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [SiteCreationWizardLocationIdentityComponent],
			providers: [
				SiteCreationEditService,
				provideHttpClient(),
				provideHttpClientTesting(),
				provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
			],
		}).compileComponents();

		fixture = TestBed.createComponent(SiteCreationWizardLocationIdentityComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('prefills Local Name with up to 100 characters from Global Name and allows editing', () => {
		const globalName = 'A'.repeat(101);
		configureSavedNames(globalName);

		const localName = component.identityForm.controls.localName;
		expect(localName.value).toBe('A'.repeat(100));
		expect(localName.enabled).toBe(true);

		localName.setValue('Custom local name');
		expect(localName.value).toBe('Custom local name');

		localName.setValue('1'.repeat(101));
		expect(localName.hasError('maxlength')).toBe(true);
	});

	it('keeps an existing saved Local Name instead of replacing it from Global Name', () => {
		configureSavedNames('ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'Existing local name');

		expect(component.identityForm.controls.localName.value).toBe('Existing local name');
	});
});
