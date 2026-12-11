import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { OverallStatusSeverity } from '../../site-creation-overview/dashboard-progress-tag';
import { SiteCreationRowDTO } from '../../site-creation-overview/models';
import { OverallStatus } from '../../site-creation-overview/site-creation-grid/constants';
import { SiteCreationDetailsSummaryComponent } from './site-creation-details-summary.component';

describe('SiteCreationDetailsSummaryComponent', () => {
	let fixture: ComponentFixture<SiteCreationDetailsSummaryComponent>;
	let component: SiteCreationDetailsSummaryComponent;

	const makeRow = (overrides: Partial<SiteCreationRowDTO> = {}): SiteCreationRowDTO =>
		({
			requestId: 1,
			requestCode: 'REQ-001',
			globalName: 'Berlin Store',
			locationType: 'Store',
			companyName: 'Acme',
			region: 'EMEA',
			requesterName: 'Jane Doe',
			requesterEmail: 'jane@example.com',
			overallStatus: OverallStatus.PENDING_APPROVAL,
			returnReason: null,
			rejectionReason: null,
			processStages: [],
			actionRequired: false,
			availableActions: [],
			daysOpen: null,
			daysWaiting: null,
			submittedAt: null,
			createdAt: new Date('2026-10-09T15:30:00Z'),
			lastUpdatedAt: null,
			...overrides,
		}) as SiteCreationRowDTO;

	const rowValues = () =>
		Object.fromEntries(component.identityRows().map(field => [field.label, field.value]));

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [SiteCreationDetailsSummaryComponent],
			providers: [provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' })],
		}).compileComponents();

		fixture = TestBed.createComponent(SiteCreationDetailsSummaryComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('binds the host class and default inputs', () => {
		expect(component.hostClass).toBe('site-creation-details-summary');
		expect(component.row()).toBeNull();
		expect(component.loading()).toBe(false);
		expect(component.error()).toBe(false);
	});

	describe('identityRows', () => {
		it('is empty when the row is null', () => {
			expect(component.identityRows()).toEqual([]);
		});

		it('maps the row fields in order', () => {
			fixture.componentRef.setInput('row', makeRow());
			expect(component.identityRows().map(f => f.label)).toEqual([
				'Request ID',
				'Location name',
				'Location type',
				'Company',
				'Region',
				'Requester',
				'Created',
			]);
			expect(rowValues()).toEqual({
				'Request ID': 'REQ-001',
				'Location name': 'Berlin Store',
				'Location type': 'Store',
				'Company': 'Acme',
				'Region': 'EMEA',
				'Requester': 'Jane Doe',
				'Created': '2026-10-09',
			});
		});

		it('falls back to a dash for missing values', () => {
			fixture.componentRef.setInput(
				'row',
				makeRow({
					globalName: null,
					locationType: null,
					companyName: null,
					region: null,
					requesterName: null,
					requesterEmail: null,
					createdAt: null as unknown as Date,
				}),
			);
			const values = rowValues();
			expect(values['Request ID']).toBe('REQ-001');
			['Location name', 'Location type', 'Company', 'Region', 'Requester', 'Created'].forEach(label =>
				expect(values[label]).toBe('—'),
			);
		});

		it('uses requester email when the name is missing', () => {
			fixture.componentRef.setInput('row', makeRow({ requesterName: null }));
			expect(rowValues()['Requester']).toBe('jane@example.com');
		});

		it('prefers requester name over email', () => {
			fixture.componentRef.setInput('row', makeRow());
			expect(rowValues()['Requester']).toBe('Jane Doe');
		});
	});

	describe('overallStatusTag', () => {
		it('is an empty grey tag when there is no row', () => {
			expect(component.overallStatusTag()).toEqual({ label: '', severity: OverallStatusSeverity.GREY });
		});

		it('is an empty grey tag when the row has no status', () => {
			fixture.componentRef.setInput('row', makeRow({ overallStatus: undefined as unknown as OverallStatus }));
			expect(component.overallStatusTag()).toEqual({ label: '', severity: OverallStatusSeverity.GREY });
		});

		it('maps a known status to its label and severity', () => {
			fixture.componentRef.setInput('row', makeRow({ overallStatus: OverallStatus.BLOCKED }));
			expect(component.overallStatusTag()).toEqual({ label: 'Blocked', severity: OverallStatusSeverity.RED });
		});

		it('uses the raw status and grey severity for an unknown status', () => {
			fixture.componentRef.setInput('row', makeRow({ overallStatus: 'MYSTERY' as OverallStatus }));
			expect(component.overallStatusTag()).toEqual({ label: 'MYSTERY', severity: OverallStatusSeverity.GREY });
		});
	});

	describe('template', () => {
		it('shows the loading message while loading', () => {
			fixture.componentRef.setInput('loading', true);
			fixture.componentRef.setInput('row', makeRow());
			fixture.detectChanges();
			const el: HTMLElement = fixture.nativeElement;
			expect(el.querySelector('.site-creation-details-summary__status')?.textContent).toContain('Loading');
			expect(el.querySelector('.summary-rows')).toBeNull();
		});

		it('renders the identity rows when a row is provided', () => {
			fixture.componentRef.setInput('row', makeRow());
			fixture.detectChanges();
			const el: HTMLElement = fixture.nativeElement;
			expect(el.querySelectorAll('.summary-rows__item')).toHaveLength(7);
			expect(el.querySelector('.summary-rows')?.textContent).toContain('REQ-001');
			expect(el.querySelector('app-dashboard-progress-tag')).not.toBeNull();
		});

		it('renders only the placeholder when there is no row and no loading', () => {
			const el: HTMLElement = fixture.nativeElement;
			expect(el.querySelector('.summary-rows')).toBeNull();
			expect(el.querySelector('.site-creation-details-summary__placeholder')).not.toBeNull();
		});

		it('renders prior-stage rows when provided', () => {
			fixture.componentRef.setInput('row', makeRow());
			fixture.componentRef.setInput('priorStageRows', [
				{ label: 'CFIN Site Code', value: 'CFIN-1' },
				{ label: 'CFIN Entry date', value: '2026-11-01' },
			]);
			fixture.detectChanges();
			const el: HTMLElement = fixture.nativeElement;
			expect(el.querySelector('.site-creation-details-summary__section-title')?.textContent).toContain(
				'Prior stage',
			);
			expect(el.textContent).toContain('CFIN Site Code');
			expect(el.textContent).toContain('CFIN-1');
		});
	});
});
