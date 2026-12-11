import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { SiteCreationOperationalTabsComponent } from './site-creation-operational-tabs.component';

describe('SiteCreationOperationalTabsComponent', () => {
	let fixture: ComponentFixture<SiteCreationOperationalTabsComponent>;
	let component: SiteCreationOperationalTabsComponent;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [SiteCreationOperationalTabsComponent],
			providers: [provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' })],
		}).compileComponents();

		fixture = TestBed.createComponent(SiteCreationOperationalTabsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
		fixture.detectChanges();
	});

	it('renders the request-list filters in mockup order, with All underlined', () => {
		const labels = fixture.debugElement
			.queryAll(By.css('av-tab-item'))
			.map(tab => (tab.nativeElement as HTMLElement).textContent?.trim());

		expect(labels).toEqual(['All', 'Active', 'Pending approval', 'Blocked', 'Completed', 'Rejected']);
		expect(fixture.debugElement.query(By.css('av-tab-item.av-tab-item--selected')).nativeElement.textContent.trim()).toBe('All');
		expect(fixture.debugElement.query(By.css('av-tabs.av-tabs--outline'))).toBeTruthy();
	});

	it('defaults to All and emits when a tab is selected', () => {
		const emit = jest.spyOn(component.selectedTabChange, 'emit');
		expect(component.selectedTab()).toBe('all-fill');

		component.selectTab(null);
		expect(emit).not.toHaveBeenCalled();
		expect(component.selectedTab()).toBe('all-fill');

		component.selectTab('blocked-fill');
		expect(component.selectedTab()).toBe('blocked-fill');
		expect(emit).toHaveBeenCalledWith('blocked-fill');
	});

	it('selects and emits the tab clicked in the redesigned tab list', () => {
		const emit = jest.spyOn(component.selectedTabChange, 'emit');
		const blockedTab = fixture.debugElement.queryAll(By.css('av-tab-item'))[3].nativeElement as HTMLElement;

		blockedTab.click();
		fixture.detectChanges();

		expect(emit).toHaveBeenCalledWith('blocked-fill');
		expect(blockedTab.classList.contains('av-tab-item--selected')).toBe(true);
	});

	it('shows the tile counts beside Settings, with the KPI total on All', () => {
		fixture.componentRef.setInput('filters', [
			{ id: 'all-fill', label: 'All', count: 36 },
			{ id: 'overview-fill', label: 'Active', count: 1 },
			{ id: 'details-fill', label: 'Pending approval', count: 5 },
			{ id: 'blocked-fill', label: 'Blocked', count: 0 },
			{ id: 'completed-fill', label: 'Site created this month', count: 4 },
			{ id: 'rejected-fill', label: 'Rejected', count: 2 },
		]);
		fixture.detectChanges();

		const labels = fixture.debugElement
			.queryAll(By.css('av-tab-item'))
			.map(tab => (tab.nativeElement as HTMLElement).textContent?.replace(/\s+/g, ' ').trim());

		expect(labels).toEqual([
			'All (36)',
			'Active (1)',
			'Pending approval (5)',
			'Blocked (0)',
			'Site created this month (4)',
			'Rejected (2)',
		]);
	});

	it('underlines the tab chosen by the parent without emitting', () => {
		const emit = jest.spyOn(component.selectedTabChange, 'emit');
		fixture.componentRef.setInput('selected', 'completed-fill');
		fixture.detectChanges();
		fixture.detectChanges();

		expect(fixture.debugElement.query(By.css('av-tab-item.av-tab-item--selected')).nativeElement.textContent.trim()).toBe(
			'Completed',
		);
		expect(emit).not.toHaveBeenCalled();
	});
});
