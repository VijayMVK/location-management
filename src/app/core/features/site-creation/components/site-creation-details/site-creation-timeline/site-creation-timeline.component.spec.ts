import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { SiteCreationTimelineEntryDTO } from './models';
import { SiteCreationTimelineComponent } from './site-creation-timeline.component';

const SAMPLE_ENTRIES: SiteCreationTimelineEntryDTO[] = [
	{
		occurredAt: '2026-10-29T07:52:05.730978200Z',
		actorName: 'System',
		stage: 'LM Process',
		eventType: 'WIZARD_SAVED',
		detail: 'Step WIZARD_STEP_2 saved',
	},
	{
		occurredAt: '2026-10-28T07:57:03.399578400Z',
		actorName: 'System',
		stage: 'LM Process',
		eventType: 'WIZARD_SAVED',
		detail: 'Step WIZARD_STEP_1 saved',
	},
	{
		occurredAt: '2026-10-28T07:57:02.755575700Z',
		actorName: 'System',
		stage: 'LM Process',
		eventType: 'WIZARD_SAVED',
		detail: 'Step WIZARD saved',
	},
];

describe('SiteCreationTimelineComponent', () => {
	let fixture: ComponentFixture<SiteCreationTimelineComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [SiteCreationTimelineComponent],
			providers: [provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' })],
		}).compileComponents();

		fixture = TestBed.createComponent(SiteCreationTimelineComponent);
	});

	it('shows a loader while the timeline is loading', () => {
		fixture.componentRef.setInput('loading', true);
		fixture.detectChanges();

		expect(fixture.nativeElement.textContent).toContain('Loading timeline…');
		expect(fixture.nativeElement.querySelector('av-wizard')).toBeNull();
	});

	it('shows an error alert when the timeline cannot be loaded', () => {
		fixture.componentRef.setInput('loading', false);
		fixture.componentRef.setInput('error', true);
		fixture.detectChanges();

		expect(fixture.nativeElement.textContent).toContain('Timeline could not be loaded.');
		expect(fixture.nativeElement.querySelector('av-wizard')).toBeNull();
	});

	it('shows an empty alert when the response has no entries', () => {
		fixture.componentRef.setInput('loading', false);
		fixture.componentRef.setInput('entries', []);
		fixture.detectChanges();

		expect(fixture.nativeElement.textContent).toContain('No timeline entries available.');
		expect(fixture.nativeElement.querySelector('av-wizard')).toBeNull();
	});

	it('renders a read-only step for each event, newest first', () => {
		fixture.componentRef.setInput('loading', false);
		fixture.componentRef.setInput('entries', SAMPLE_ENTRIES);
		fixture.detectChanges();

		const text = fixture.nativeElement.textContent as string;
		expect(text).toContain('LM Process');
		expect(text).toContain('System');
		expect(text).toContain('Step WIZARD_STEP_2 saved');
		expect(text.indexOf('Step WIZARD_STEP_2 saved')).toBeLessThan(
			text.indexOf('Step WIZARD saved'),
		);
		expect(text).toContain('Step WIZARD saved');
		expect(fixture.nativeElement.querySelectorAll('av-wizard-step')).toHaveLength(SAMPLE_ENTRIES.length + 1);
	});
});
