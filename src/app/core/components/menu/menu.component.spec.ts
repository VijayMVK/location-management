import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, discardPeriodicTasks, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MatMenuModule } from '@angular/material/menu';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { provideRouter, Router, RouterModule } from '@angular/router';
import { SelfServiceReportingService } from 'app/core/services';
import { AccountService } from 'app/core/services/account.service';
import { HelperService } from 'app/core/services/helper.service';
import { FEATURE_FLAG_MASTER_SWITCH, FEATURE_FLAG_SITE_CREATION_FEATURE } from 'app/shared/constants/feature-flags/feature-flags.constants';
import { LOCATION_MANAGEMENT_MENU_TITLES } from 'app/shared/constants/menu-options.constants';
import {
	CONFIGURATION_ROLES,
	FEATURE_ACCESS_ROLES,
	REPORT_ROLES,
	SITE_CREATION_ROLES,
} from 'app/shared/constants/user-types.constants';
import { ITabLink } from 'app/shared/models/tab-link.model';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { API_FEATURE_FLAGS_PUBLIC, FeatureFlagsService } from 'app/shared/services/feature-flags.service';
import * as focusUtil from 'app/shared/utils/focus.util';
import { of } from 'rxjs';
import { MenuComponent } from './menu.component';

describe('MenuComponent', () => {
	let component: MenuComponent;
	let fixture: ComponentFixture<MenuComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [MenuComponent, MatMenuModule, RouterModule, BrowserAnimationsModule],
			providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
		}).compileComponents();

		fixture = TestBed.createComponent(MenuComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
		TestBed.inject(HttpTestingController).expectOne(API_FEATURE_FLAGS_PUBLIC).flush({
			[FEATURE_FLAG_MASTER_SWITCH]: true,
			[FEATURE_FLAG_SITE_CREATION_FEATURE]: true,
		});
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should blur active element and clear session storage on tab click', () => {
		const blurSpy = jest.spyOn(focusUtil, 'blurActiveElement').mockImplementation(() => undefined);
		const overviewPageSessionStorageService = TestBed.inject(OverviewPageSessionStorageService);
		const clearSpy = jest.spyOn(overviewPageSessionStorageService, 'clearObjectFromSessionStorage');

		component.onTabClick();

		expect(blurSpy).toHaveBeenCalled();
		expect(clearSpy).toHaveBeenCalled();
	});

	it('keeps Site Creation hidden while flags load and reports a loading failure', () => {
		jest.spyOn(TestBed.inject(AccountService), 'hasAnyAuthority').mockReturnValue(true);
		const snackBar = jest.spyOn(TestBed.inject(HelperService), 'triggerSnackBar').mockImplementation();
		const newFixture = TestBed.createComponent(MenuComponent);
		newFixture.detectChanges();
		const link: ITabLink = { label: LOCATION_MANAGEMENT_MENU_TITLES.SITE_CREATION, path: '' };
		expect(newFixture.componentInstance.hasLocationAuthority(link)).toBe(false);

		TestBed.inject(HttpTestingController).expectOne(API_FEATURE_FLAGS_PUBLIC)
			.flush('Failed', { status: 500, statusText: 'Server Error' });
		expect(newFixture.componentInstance.hasLocationAuthority(link)).toBe(false);
		expect(snackBar).toHaveBeenCalledWith('Feature flags could not be loaded.', 10, 'dismissable');
		newFixture.destroy();
	});

	describe('hasLocationAuthority', () => {
		let accountService: AccountService;

		beforeEach(() => {
			accountService = TestBed.inject(AccountService);
		});

		it('should return true for Configuration when user has CONFIGURATION_ROLES', () => {
			jest.spyOn(accountService, 'hasAnyAuthority').mockImplementation(roles => {
				return roles === CONFIGURATION_ROLES;
			});

			const link: ITabLink = { label: LOCATION_MANAGEMENT_MENU_TITLES.CONFIGURATION, path: '' };
			const result = component.hasLocationAuthority(link);

			expect(result).toBe(true);
		});

		it('should return true for Configuration when user has FEATURE_ACCESS_ROLES', () => {
			jest.spyOn(accountService, 'hasEveryAuthority').mockImplementation(roles => {
				return roles === FEATURE_ACCESS_ROLES;
			});

			const link: ITabLink = { label: LOCATION_MANAGEMENT_MENU_TITLES.CONFIGURATION, path: '' };
			const result = component.hasLocationAuthority(link);

			expect(result).toBe(true);
		});

		it('should return true for USER_GUIDE when user has FEATURE_ACCESS_ROLES', () => {
			jest.spyOn(accountService, 'hasEveryAuthority').mockImplementation(roles => {
				return roles === FEATURE_ACCESS_ROLES;
			});

			const link: ITabLink = { label: LOCATION_MANAGEMENT_MENU_TITLES.USER_GUIDE, path: '' };
			const result = component.hasLocationAuthority(link);

			expect(result).toBe(true);
		});

		it('should return false for USER_GUIDE when user does not have FEATURE_ACCESS_ROLES', () => {
			jest.spyOn(accountService, 'hasEveryAuthority').mockReturnValue(false);

			const link: ITabLink = { label: LOCATION_MANAGEMENT_MENU_TITLES.USER_GUIDE, path: '' };
			const result = component.hasLocationAuthority(link);

			expect(result).toBe(false);
		});

		it('should return true for FEATURE_FLAGS when user has FEATURE_ACCESS_ROLES', () => {
			jest.spyOn(accountService, 'hasEveryAuthority').mockImplementation(roles => {
				return roles === FEATURE_ACCESS_ROLES;
			});

			const link: ITabLink = { label: LOCATION_MANAGEMENT_MENU_TITLES.FEATURE_FLAGS, path: '' };
			const result = component.hasLocationAuthority(link);

			expect(result).toBe(true);
		});

		it('should return false for FEATURE_FLAGS when user does not have FEATURE_ACCESS_ROLES', () => {
			jest.spyOn(accountService, 'hasEveryAuthority').mockReturnValue(false);

			const link: ITabLink = { label: LOCATION_MANAGEMENT_MENU_TITLES.FEATURE_FLAGS, path: '' };
			const result = component.hasLocationAuthority(link);

			expect(result).toBe(false);
		});

		it('should return true for SITE_CREATION_ADMIN when user has FEATURE_ACCESS_ROLES', () => {
			jest.spyOn(accountService, 'hasEveryAuthority').mockImplementation(roles => {
				return roles === FEATURE_ACCESS_ROLES;
			});

			const link: ITabLink = { label: LOCATION_MANAGEMENT_MENU_TITLES.SITE_CREATION_ADMIN, path: '' };
			const result = component.hasLocationAuthority(link);

			expect(result).toBe(true);
		});

		it('should return false for SITE_CREATION_ADMIN when user does not have FEATURE_ACCESS_ROLES', () => {
			jest.spyOn(accountService, 'hasEveryAuthority').mockReturnValue(false);

			const link: ITabLink = { label: LOCATION_MANAGEMENT_MENU_TITLES.SITE_CREATION_ADMIN, path: '' };
			const result = component.hasLocationAuthority(link);

			expect(result).toBe(false);
		});

		it('should return true for Branch Management when user has CONFIGURATION_ROLES', () => {
			jest.spyOn(accountService, 'hasAnyAuthority').mockImplementation(roles => {
				return roles === CONFIGURATION_ROLES;
			});

			const link: ITabLink = { label: LOCATION_MANAGEMENT_MENU_TITLES.BRANCH_MANAGEMENT, path: '' };
			const result = component.hasLocationAuthority(link);

			expect(result).toBe(true);
		});

		it('should return true for BackOffice Management when user has CONFIGURATION_ROLES', () => {
			jest.spyOn(accountService, 'hasAnyAuthority').mockImplementation(roles => {
				return roles === CONFIGURATION_ROLES;
			});

			const link: ITabLink = { label: LOCATION_MANAGEMENT_MENU_TITLES.BACKOFFICE_MANAGEMENT, path: '' };
			const result = component.hasLocationAuthority(link);

			expect(result).toBe(true);
		});

		it('should return true for Site Creation when user has SITE_CREATION_ROLES', () => {
			jest.spyOn(accountService, 'hasAnyAuthority').mockImplementation(roles => {
				return roles === SITE_CREATION_ROLES;
			});

			const link: ITabLink = { label: LOCATION_MANAGEMENT_MENU_TITLES.SITE_CREATION, path: '' };
			const result = component.hasLocationAuthority(link);

			expect(result).toBe(true);
		});

		it('hides Site Creation when either feature flag is disabled and updates on refresh', () => {
			jest.spyOn(accountService, 'hasAnyAuthority').mockReturnValue(true);
			const link: ITabLink = { label: LOCATION_MANAGEMENT_MENU_TITLES.SITE_CREATION, path: '' };
			const refreshFlags = (masterEnabled: boolean, siteEnabled: boolean) => {
				TestBed.inject(FeatureFlagsService).fetchFeatureFlags().subscribe();
				TestBed.inject(HttpTestingController).expectOne(API_FEATURE_FLAGS_PUBLIC).flush({
					[FEATURE_FLAG_MASTER_SWITCH]: masterEnabled,
					[FEATURE_FLAG_SITE_CREATION_FEATURE]: siteEnabled,
				});
			};

			expect(component.hasLocationAuthority(link)).toBe(true);
			refreshFlags(true, false);
			expect(component.hasLocationAuthority(link)).toBe(false);
			refreshFlags(false, true);
			expect(component.hasLocationAuthority(link)).toBe(false);
			refreshFlags(true, true);
			expect(component.hasLocationAuthority(link)).toBe(true);
			jest.spyOn(accountService, 'hasAnyAuthority').mockReturnValue(false);
			expect(component.hasLocationAuthority(link)).toBe(false);
		});

		it('should return false for unknown menu items', () => {
			const link: ITabLink = { label: null, path: '' };
			const result = component.hasLocationAuthority(link);

			expect(result).toBe(false);
		});
	});

	describe('listenToNotificationAlert', () => {
		let selfService: SelfServiceReportingService;
		let router: Router;
		let accountService: AccountService;

		beforeEach(() => {
			sessionStorage.clear();
			component.ngOnDestroy();
			selfService = TestBed.inject(SelfServiceReportingService);
			router = TestBed.inject(Router);
			accountService = TestBed.inject(AccountService);
			jest.spyOn(accountService, 'hasAnyAuthority').mockImplementation(roles => roles === REPORT_ROLES);
			jest.spyOn(selfService, 'getNotification').mockReturnValue(of(new HttpResponse({ body: true })));
		});

		afterEach(() => {
			sessionStorage.clear();
		});

		it('should not request SSR reports when user has no reporting role', fakeAsync(() => {
			(accountService.hasAnyAuthority as jest.Mock).mockReturnValue(false);
			const pendingSpy = jest.spyOn(selfService, 'getNotificationIfReportsPending');

			component.listenToNotificationAlert();
			tick(0);
			tick(30_000);

			expect(pendingSpy).not.toHaveBeenCalled();
			component.ngOnDestroy();
			discardPeriodicTasks();
		}));

		it('should set isNotification when reports are pending and not on downloadable reports route', fakeAsync(() => {
			jest.spyOn(router, 'url', 'get').mockReturnValue('/self-service/reporting');
			selfService.clearNotificationOn();
			jest.spyOn(selfService, 'getNotificationIfReportsPending').mockReturnValue(
				of(new HttpResponse({ body: true })),
			);

			component.listenToNotificationAlert();
			tick(0);

			expect(selfService.isNotification).toBe(true);
			component.ngOnDestroy();
			discardPeriodicTasks();
		}));

		it('should refresh table when pending notification returns true on downloadable reports route', fakeAsync(() => {
			jest.spyOn(router, 'url', 'get').mockReturnValue('/self-service/downloadable-reports');
			const refreshSpy = jest.spyOn(selfService, 'refreshDownloadableReportsTable');
			selfService.clearNotificationOn();
			jest.spyOn(selfService, 'getNotificationIfReportsPending').mockReturnValue(
				of(new HttpResponse({ body: true })),
			);

			component.listenToNotificationAlert();
			tick(0);

			expect(refreshSpy).toHaveBeenCalled();
			expect(selfService.isNotification).toBe(false);
			component.ngOnDestroy();
			discardPeriodicTasks();
		}));

		it('should not call notification handler side-effects when reports check finds nothing pending', fakeAsync(() => {
			jest.spyOn(router, 'url', 'get').mockReturnValue('/self-service/downloadable-reports');
			const refreshSpy = jest.spyOn(selfService, 'refreshDownloadableReportsTable');
			jest.spyOn(selfService, 'getNotificationIfReportsPending').mockReturnValue(of(null));

			component.listenToNotificationAlert();
			tick(0);

			expect(refreshSpy).not.toHaveBeenCalled();
			expect(selfService.isNotification).toBe(false);
			component.ngOnDestroy();
			discardPeriodicTasks();
		}));

		it('should poll pending check and refresh table every 30s while on downloadable reports with pending reports', fakeAsync(() => {
			jest.spyOn(router, 'url', 'get').mockReturnValue('/self-service/downloadable-reports');
			selfService.updatePendingReports([{ status: 'PENDING' }]);
			const refreshSpy = jest.spyOn(selfService, 'refreshDownloadableReportsTable');
			const pendingSpy = jest
				.spyOn(selfService, 'getNotificationIfReportsPending')
				.mockReturnValue(of(new HttpResponse({ body: false })));

			component.listenToNotificationAlert();
			tick(0);
			expect(pendingSpy).toHaveBeenCalledTimes(1);
			refreshSpy.mockClear();

			tick(30_000);
			expect(pendingSpy).toHaveBeenCalledTimes(2);
			expect(refreshSpy).toHaveBeenCalledTimes(1);

			component.ngOnDestroy();
			discardPeriodicTasks();
		}));
	});
});
