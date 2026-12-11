import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { SiteCreationDashboardSummaryComponent } from './site-creation-dashboard-summary.component';
import { DASHBOARD_KPI_EMPTY, DashboardSummaryView } from './site-creation-dashboard-summary.model';

const summary: DashboardSummaryView = {
	counts: [
		{ key: 'total', label: 'Total requests', count: 9, unit: 'REQUESTS' },
	],
	tiles: [
		{
			key: 'ACTIVE',
			label: 'Active',
			count: 1,
			unit: 'REQUEST',
			view: 'active',
			completedFrom: null,
			completedTo: null,
		},
		{
			key: 'REJECTED',
			label: 'Rejected',
			count: 1,
			unit: 'REQUEST',
			view: 'rejected',
			completedFrom: null,
			completedTo: null,
		},
	],
	metrics: [
		{
			key: 'average-completion',
			label: 'Avg. completion time',
			title: 'Average completion',
			displayValue: '14',
			unit: 'DAYS',
			bottleneck: false,
			empty: false,
		},
		{
			key: 'stage:SAP',
			label: 'Stage 2',
			title: 'SAP Site',
			displayValue: DASHBOARD_KPI_EMPTY,
			unit: null,
			bottleneck: false,
			empty: true,
		},
	],
};

describe('SiteCreationDashboardSummaryComponent', () => {
	let fixture: ComponentFixture<SiteCreationDashboardSummaryComponent>;
	let component: SiteCreationDashboardSummaryComponent;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [SiteCreationDashboardSummaryComponent],
			providers: [provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' })],
		}).compileComponents();

		fixture = TestBed.createComponent(SiteCreationDashboardSummaryComponent);
		component = fixture.componentInstance;
	});

	it('shows a loader and hides metrics while the summary is loading', () => {
		fixture.componentRef.setInput('summary', summary);
		fixture.componentRef.setInput('loading', true);
		fixture.detectChanges();

		expect(fixture.nativeElement.querySelector('av-loader, .av-loader, av-button')).toBeTruthy();
		expect(fixture.nativeElement.textContent).not.toContain('Total requests');
		expect(fixture.nativeElement.querySelector('[aria-busy="true"]')).toBeTruthy();
	});

	it('shows an error and emits retry', () => {
		const retry = jest.fn();
		component.retry.subscribe(retry);
		fixture.componentRef.setInput('loading', false);
		fixture.componentRef.setInput('error', true);
		fixture.detectChanges();

		expect(fixture.nativeElement.textContent).toContain('Operational summary could not be loaded.');
		fixture.debugElement.query(By.css('av-button')).nativeElement.click();
		expect(retry).toHaveBeenCalled();
	});

	it('renders KPI counts and durations, and leaves the operational tiles out of the strip', () => {
		fixture.componentRef.setInput('summary', summary);
		fixture.componentRef.setInput('loading', false);
		fixture.detectChanges();

		const text = fixture.nativeElement.textContent as string;
		expect(text).toContain('Total requests');
		expect(text).toContain('9');
		expect(text).toContain('REQUESTS');
		expect(text).toContain('Avg. completion time');
		expect(text).toContain('14');
		expect(text).toContain('DAYS');
		expect(text).toContain(DASHBOARD_KPI_EMPTY);
		expect(text).not.toContain('Bottleneck');
		expect(text).not.toContain('----');
		expect(text).not.toContain('Active');
		expect(text).not.toContain('Rejected');
		expect(fixture.debugElement.queryAll(By.css('av-kpi-item'))).toHaveLength(3);
		expect(fixture.nativeElement.querySelector('av-kpi')).toBeTruthy();
	});
});
