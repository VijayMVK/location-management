import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { AccountService } from 'app/core/services/account.service';
import { OverallStatus, RequestAction } from './constants';
import { SiteCreationRow } from './models';
import { SiteCreationGridComponent } from './site-creation-grid.component';

describe('SiteCreationGridComponent canEdit', () => {
	let component: SiteCreationGridComponent;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [SiteCreationGridComponent],
			providers: [
				provideHttpClient(),
				provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' }),
				{
					provide: AccountService,
					useValue: { hasAnyAuthority: () => false },
				},
			],
		})
			.overrideComponent(SiteCreationGridComponent, {
				set: { template: '' },
			})
			.compileComponents();

		const fixture = TestBed.createComponent(SiteCreationGridComponent);
		component = fixture.componentInstance;
	});

	function row(partial: Partial<ConstructorParameters<typeof SiteCreationRow>[0]>): SiteCreationRow {
		return new SiteCreationRow({
			requestId: 1,
			requestCode: 'SCR-1',
			lmProcess: {} as never,
			globalName: 'Shop',
			locationType: null,
			companyName: null,
			region: null,
			requesterName: null,
			requesterEmail: null,
			overallStatus: OverallStatus.DRAFT,
			returnReason: null,
			rejectionReason: null,
			processStages: [],
			actionRequired: false,
			availableActions: [],
			daysOpen: null,
			daysWaiting: null,
			submittedAt: null,
			createdAt: new Date(),
			lastUpdatedAt: null,
			...partial,
		});
	}

	it('allows edit when CONTINUE is in availableActions', () => {
		expect(
			component.canEdit(row({ availableActions: [RequestAction.CONTINUE] })),
		).toBe(true);
	});

	it('denies edit for a returned request the current user cannot continue', () => {
		expect(
			component.canEdit(
				row({
					overallStatus: OverallStatus.RETURNED_FOR_MODIFICATION,
					actionRequired: false,
					availableActions: [],
				}),
			),
		).toBe(false);
	});

	it('allows edit for a returned request when the backend marks it action required', () => {
		expect(
			component.canEdit(
				row({
					overallStatus: OverallStatus.RETURNED_FOR_MODIFICATION,
					actionRequired: true,
					availableActions: [],
				}),
			),
		).toBe(true);
	});

	it('allows edit for draft with actionRequired when actions omitted', () => {
		expect(
			component.canEdit(
				row({
					overallStatus: OverallStatus.DRAFT,
					actionRequired: true,
					availableActions: [],
				}),
			),
		).toBe(true);
	});

	it('denies edit for draft without actionRequired', () => {
		expect(
			component.canEdit(
				row({
					overallStatus: OverallStatus.DRAFT,
					actionRequired: false,
					availableActions: [],
				}),
			),
		).toBe(false);
	});
});
