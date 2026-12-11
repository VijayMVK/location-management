import { inject, Type } from '@angular/core';
import { CanDeactivateFn, Routes } from '@angular/router';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { LOCATION_MANAGEMENT_MENU_TITLES } from 'app/shared/constants/menu-options.constants';
import {
	SITE_CREATION_WIZARD_STEP_PATH,
	SiteCreationWizardStepIndex,
	WIZARD_STEP_INDEX_ROUTE_DATA_KEY,
	WIZARD_STEP_LIST,
} from './constants';
import { SiteCreationEditService } from './site-creation-edit.service';

const canDeactivateWizardStep: CanDeactivateFn<unknown> = () =>
	inject(SiteCreationEditService).canDeactivateStep();

const WIZARD_STEP_COMPONENTS: Record<SiteCreationWizardStepIndex, () => Promise<Type<unknown>>> = {
	[SiteCreationWizardStepIndex.COMPANY_SELECTION]: () =>
		import(
			'./step-components/site-creation-wizard-company-selection/site-creation-wizard-company-selection.component'
		).then(c => c.SiteCreationWizardCompanySelectionComponent),
	[SiteCreationWizardStepIndex.LOCATION_CLASSIFICATION]: () =>
		import(
			'./step-components/site-creation-wizard-location-classification/site-creation-wizard-location-classification.component'
		).then(c => c.SiteCreationWizardLocationClassificationComponent),
	[SiteCreationWizardStepIndex.LOCATION_IDENTITY]: () =>
		import(
			'./step-components/site-creation-wizard-location-identity/site-creation-wizard-location-identity.component'
		).then(c => c.SiteCreationWizardLocationIdentityComponent),
	[SiteCreationWizardStepIndex.PHYSICAL_LOCATION]: () =>
		import(
			'./step-components/site-creation-wizard-physical-location/site-creation-wizard-physical-location.component'
		).then(c => c.SiteCreationWizardPhysicalLocationComponent),
	[SiteCreationWizardStepIndex.OPERATIONAL_SCHEDULE_DETAILS]: () =>
		import(
			'./step-components/site-creation-wizard-operational-schedule-details/site-creation-wizard-operational-schedule-details.component'
		).then(c => c.SiteCreationWizardOperationalScheduleDetailsComponent),
	[SiteCreationWizardStepIndex.ENRICHMENT]: () =>
		import(
			'./step-components/site-creation-wizard-enrichment/site-creation-wizard-enrichment.component'
		).then(c => c.SiteCreationWizardEnrichmentComponent),
	[SiteCreationWizardStepIndex.SUMMARY]: () =>
		import('./step-components/site-creation-wizard-summary/site-creation-wizard-summary.component').then(
			c => c.SiteCreationWizardSummaryComponent,
		),
};

/** Child routes rendered by the editor's router outlet inside the modal. */
export const SITE_CREATION_WIZARD_STEP_ROUTES: Routes = WIZARD_STEP_LIST.map((_, index) => {
	const stepIndex = index as SiteCreationWizardStepIndex;
	return {
		path: SITE_CREATION_WIZARD_STEP_PATH[stepIndex],
		loadComponent: WIZARD_STEP_COMPONENTS[stepIndex],
		canDeactivate: [canDeactivateWizardStep],
		data: {
			[WIZARD_STEP_INDEX_ROUTE_DATA_KEY]: stepIndex,
			pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.SITE_CREATION,
			menuItem: LOCATION_MANAGEMENT_MENU_TITLES.SITE_CREATION,
		},
	};
});
