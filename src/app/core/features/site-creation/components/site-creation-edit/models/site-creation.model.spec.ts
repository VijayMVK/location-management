import { WIZARD_STEP_LABEL, WizardStepStatus } from '..';
import { createDefaultWizardSteps, SiteCreationRequest } from './site-creation.model';

describe('SiteCreationRequest', () => {
	it('hydrates request details, wizard step statuses and summary confirmation from the DTO', () => {
		const request = SiteCreationRequest.fromDto({
			requestId: 4,
			requestCode: 'REQ-4',
			globalShopCode: 'G4',
			wizardSteps: [
				{
					stepKey: 'company-selection',
					label: WIZARD_STEP_LABEL.COMPANY_SELECTION,
					sequenceNo: 1,
					status: WizardStepStatus.COMPLETED,
				},
				{
					stepKey: 'location-classification',
					label: WIZARD_STEP_LABEL.LOCATION_CLASSIFICATION,
					sequenceNo: 2,
					status: WizardStepStatus.CURRENT,
				},
			],
			companySelection: { company: { id: 1 } } as never,
			locationClassification: null,
			locationIdentity: null,
			physicalLocation: null,
			operationalScheduleDetails: null,
			enrichment: null,
			summarySubmitApproval: { confirmation: true },
		});

		expect(request.requestId).toBe(4);
		expect(request.requestCode).toBe('REQ-4');
		expect(request.globalShopCode).toBe('G4');
		expect(request.wizardSteps.get(WIZARD_STEP_LABEL.COMPANY_SELECTION)).toBe(WizardStepStatus.COMPLETED);
		expect(request.wizardSteps.get(WIZARD_STEP_LABEL.LOCATION_CLASSIFICATION)).toBe(
			WizardStepStatus.CURRENT,
		);
		expect(request.companySelection).toEqual({ company: { id: 1 } });
		expect(request.summarySubmitApproval).toEqual({ confirmation: true });
	});

	it.each([
		['omitted', {}],
		['null', { wizardSteps: null }],
		['empty', { wizardSteps: [] }],
	])('preserves default wizard step statuses when steps are %s', (_description, steps) => {
		const request = SiteCreationRequest.fromDto({
			requestId: 5,
			requestCode: 'REQ-5',
			globalShopCode: '',
			companySelection: null,
			locationClassification: null,
			locationIdentity: null,
			physicalLocation: null,
			operationalScheduleDetails: null,
			enrichment: null,
			summarySubmitApproval: { confirmation: false },
			...steps,
		});

		expect(request.wizardSteps).toEqual(createDefaultWizardSteps());
		expect(request.wizardSteps.get(WIZARD_STEP_LABEL.COMPANY_SELECTION)).toBe(WizardStepStatus.CURRENT);
		expect(createDefaultWizardSteps().size).toBe(7);
	});
});
