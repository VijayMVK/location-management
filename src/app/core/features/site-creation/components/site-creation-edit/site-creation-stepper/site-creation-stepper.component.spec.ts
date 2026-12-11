import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { IWizardStepClickEvent, Wizard, WizardStep } from '@avolta-ag/ng-library/components/wizard';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { WizardStepStatus } from '..';
import { SiteCreationWizardStep } from './models';
import { SiteCreationStepperComponent } from './site-creation-stepper.component';

describe('SiteCreationStepperComponent', () => {
	let fixture: ComponentFixture<SiteCreationStepperComponent>;
	let wizard: Wizard;

	const makeSteps = (statuses: WizardStepStatus[]): SiteCreationWizardStep[] =>
		statuses.map((stepStatus, stepIndex) => ({
			label: `Step ${stepIndex + 1}`,
			subLabel: `Step ${stepIndex + 1}`,
			stepIcon: 'store',
			stepStatus,
		}));
	const displayedStatuses = () =>
		fixture.debugElement
			.queryAll(By.directive(WizardStep))
			.map(step => (step.componentInstance as WizardStep).status());

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [SiteCreationStepperComponent],
			providers: [provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' })],
		}).compileComponents();
		fixture = TestBed.createComponent(SiteCreationStepperComponent);
		fixture.componentRef.setInput(
			'steps',
			makeSteps([WizardStepStatus.COMPLETED, WizardStepStatus.CURRENT, WizardStepStatus.NOT_STARTED]),
		);
		fixture.componentRef.setInput('activeIndex', 1);
		fixture.detectChanges();
		fixture.detectChanges();
		wizard = fixture.debugElement.query(By.directive(Wizard)).componentInstance;
	});

	it('displays saved progress when revisiting an earlier step', () => {
		fixture.componentRef.setInput('activeIndex', 0);
		fixture.detectChanges();
		fixture.detectChanges();
		expect(displayedStatuses()).toEqual(['active', 'pending', 'pending']);
		expect(wizard.activeIndex()).toBe(0);
	});

	it('updates completion and clears obsolete progress when input data changes', () => {
		fixture.componentRef.setInput(
			'steps',
			makeSteps([WizardStepStatus.COMPLETED, WizardStepStatus.COMPLETED, WizardStepStatus.CURRENT]),
		);
		fixture.componentRef.setInput('activeIndex', 2);
		fixture.detectChanges();
		fixture.detectChanges();
		expect(displayedStatuses()).toEqual(['completed', 'completed', 'active']);

		fixture.componentRef.setInput(
			'steps',
			makeSteps([WizardStepStatus.CURRENT, WizardStepStatus.NOT_STARTED, WizardStepStatus.NOT_STARTED]),
		);
		fixture.componentRef.setInput('activeIndex', 0);
		fixture.detectChanges();
		fixture.detectChanges();
		expect(displayedStatuses()).toEqual(['active', 'pending', 'pending']);
	});

	it.each([WizardStepStatus.COMPLETED, WizardStepStatus.SKIPPED, WizardStepStatus.CURRENT])(
		'emits navigation intent for a %s step without changing the routed selection',
		status => {
			fixture.componentRef.setInput('steps', makeSteps([status, WizardStepStatus.CURRENT]));
			fixture.detectChanges();
			const emit = jest.spyOn(fixture.componentInstance.stepChange, 'emit');
			wizard.emitStepClick({ stepIndex: 0 } as IWizardStepClickEvent);
			expect(emit).toHaveBeenCalledWith(0);
			expect(wizard.activeIndex()).toBe(1);
		},
	);

	it('rejects a not-started step and restores the routed selection', () => {
		const emit = jest.spyOn(fixture.componentInstance.stepChange, 'emit');
		wizard.emitStepClick({ stepIndex: 2 } as IWizardStepClickEvent);
		expect(emit).not.toHaveBeenCalled();
		expect(wizard.activeIndex()).toBe(1);
	});

	it('shows skipped steps as completed', () => {
		fixture.componentRef.setInput(
			'steps',
			makeSteps([WizardStepStatus.SKIPPED, WizardStepStatus.CURRENT]),
		);
		fixture.detectChanges();
		fixture.detectChanges();
		expect(displayedStatuses()).toEqual(['completed', 'active']);
	});
});
