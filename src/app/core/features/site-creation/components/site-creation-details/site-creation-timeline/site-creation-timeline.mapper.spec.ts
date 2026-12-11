import { mapSiteCreationTimeline } from './site-creation-timeline.mapper';
import { SiteCreationTimelineEntryDTO } from './models';

describe('mapSiteCreationTimeline', () => {
	const entries: SiteCreationTimelineEntryDTO[] = [
		{
			occurredAt: '2026-10-28T07:57:02.755575700Z',
			actorName: 'System',
			stage: 'LM Process',
			eventType: 'WIZARD_SAVED',
			detail: 'Step WIZARD saved',
		},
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
			detail: '  Step WIZARD_STEP_1 saved  ',
		},
	];

	it('orders entries newest first and uses POC label layout', () => {
		const items = mapSiteCreationTimeline(entries);

		expect(items).toHaveLength(3);
		expect(items[0].detail).toBe('Step WIZARD_STEP_2 saved');
		expect(items[0].label).toContain('System');
		expect(items[0].subLabel).toBe('LM Process ( Wizard saved )');
		expect(items[1].detail).toBe('Step WIZARD_STEP_1 saved');
		expect(items[2].detail).toBe('Step WIZARD saved');
		expect(items[0].label).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2} - /);
	});

	it('falls back to the event-type label when detail is empty', () => {
		const items = mapSiteCreationTimeline([
			{
				occurredAt: '2026-10-29T07:52:05Z',
				actorName: 'Alex Chen',
				stage: null,
				eventType: 'SUBMITTED_FOR_APPROVAL',
				detail: null,
			},
		]);

		expect(items[0].label).toContain('Alex Chen');
		expect(items[0].subLabel).toBe('Submitted for approval');
		expect(items[0].detail).toBe('Submitted for approval');
	});

	it('returns an empty list when the response has no entries', () => {
		expect(mapSiteCreationTimeline([])).toEqual([]);
		expect(mapSiteCreationTimeline(null)).toEqual([]);
		expect(mapSiteCreationTimeline(undefined)).toEqual([]);
	});

	it('uses Unknown actor and Event when actor/type are blank', () => {
		const items = mapSiteCreationTimeline([
			{
				occurredAt: '2026-10-29T07:52:05Z',
				actorName: '   ',
				stage: '   ',
				eventType: '',
				detail: '  ',
			},
		]);

		expect(items[0].label).toContain('Unknown');
		expect(items[0].subLabel).toBe('Event');
		expect(items[0].detail).toBe('Event');
	});

	it('humanizes unknown event types and keeps invalid timestamps sortable', () => {
		const items = mapSiteCreationTimeline([
			{
				occurredAt: 'not-a-date',
				actorName: 'Ada',
				stage: null,
				eventType: 'CUSTOM_EVENT_TYPE',
				detail: null,
			},
			{
				occurredAt: '2026-10-29T07:52:05Z',
				actorName: 'Ada',
				stage: 'SAP Site',
				eventType: 'REQUEST_COMPLETED',
				detail: 'Closed',
			},
		]);

		expect(items[0].subLabel).toBe('SAP Site ( Request completed )');
		expect(items[0].detail).toBe('Closed');
		expect(items[1].subLabel).toBe('Custom Event Type');
		expect(items[1].label).toContain('not-a-date');
	});
});
