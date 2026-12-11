import { Component, DestroyRef, OnDestroy, OnInit, ViewEncapsulation, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LOCATION_MANAGEMENT_MENU_TITLES } from 'app/shared/constants/menu-options.constants';
import { FEATURE_FLAG_SITE_CREATION_FEATURE } from 'app/shared/constants/feature-flags/feature-flags.constants';
import {
	COMPANY_MANAGEMENT_ROLES,
	CONFIGURATION_ROLES,
	LOCATION_LAYOUT_ROLES,
	LOCATION_MANAGEMENT_ROLES,
	LOCATION_SIZE_ROLES,
	LOYALTY_ROLES,
	ORGANIC_GROWTH_ROLES,
	PAX_ROLES,
	REPORT_ROLES,
	FEATURE_ACCESS_ROLES,
	SITE_CREATION_ROLES,
} from 'app/shared/constants/user-types.constants';
import { AccountService } from 'app/core/services/account.service';
import { HelperService } from 'app/core/services/helper.service';
import { LM_TAB_LINKS } from 'app/shared/constants/tab-links.constants';
import { Subscription, filter, map, merge, switchMap, timer } from 'rxjs';
import { SelfServiceReportingService } from 'app/core/services';
import { OverviewPageSessionStorageService } from 'app/shared/services/overview-page-session-storage.service';
import { ITabLink } from 'app/shared/models/tab-link.model';
import { MatTabNav, MatTabLink, MatTabNavPanel } from '@angular/material/tabs';
import { MatMenuTrigger, MatMenu, MatMenuItem } from '@angular/material/menu';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { Router, RouterLinkActive, RouterLink } from '@angular/router';
import { UnitOfMeasureComponent } from '../../../shared/components/units-of-measure/units-of-measure.component';
import { ModuleTabActivePipe } from 'app/shared/pipes/module-tab-active.pipe';
import { blurActiveElement } from 'app/shared/utils/focus.util';
import { FeatureFlagsService } from 'app/shared/services/feature-flags.service';

@Component({
	selector: 'app-menu',
	templateUrl: './menu.component.html',
	encapsulation: ViewEncapsulation.None,
	styleUrls: ['./menu.component.scss'],
	standalone: true,
	imports: [
		MatTabNav,
		MatTabLink,
		MatMenuTrigger,
		MatIconButton,
		MatIcon,
		MatMenu,
		MatMenuItem,
		RouterLinkActive,
		RouterLink,
		UnitOfMeasureComponent,
		MatTabNavPanel,
		ModuleTabActivePipe,
	],
})
export class MenuComponent implements OnInit, OnDestroy {
	private readonly accountService = inject(AccountService);
	private readonly selfService = inject(SelfServiceReportingService);
	private readonly overviewPageSessionStorageService = inject(OverviewPageSessionStorageService);
	private readonly router = inject(Router);
	private readonly featureFlagsService = inject(FeatureFlagsService);
	private readonly helperService = inject(HelperService);
	private readonly destroyRef = inject(DestroyRef);
	private readonly siteCreationEnabled = signal(false);

	locationManagementLinks = LM_TAB_LINKS;
	alertSubscription$: Subscription;
	private initialReportCheckDone = false;

	ngOnInit(): void {
		this.listenToNotificationAlert();
		this.featureFlagsService.fetchFeatureFlags().pipe(
			switchMap(() => this.featureFlagsService.getIsFeatureFlagEnabled(FEATURE_FLAG_SITE_CREATION_FEATURE)),
			takeUntilDestroyed(this.destroyRef),
		).subscribe({
			next: enabled => this.siteCreationEnabled.set(enabled),
			error: () => this.helperService.triggerSnackBar('Feature flags could not be loaded.', 10, 'dismissable'),
		});
	}

	hasLocationAuthority(link: ITabLink): boolean {
		switch (link.label) {
			case LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT:
				return this.accountService.hasAnyAuthority(LOCATION_MANAGEMENT_ROLES);
			case LOCATION_MANAGEMENT_MENU_TITLES.COMPANY_MANAGEMENT:
				return this.accountService.hasAnyAuthority(COMPANY_MANAGEMENT_ROLES);
			case LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_SIZE:
				return this.accountService.hasAnyAuthority(LOCATION_SIZE_ROLES);
			case LOCATION_MANAGEMENT_MENU_TITLES.PAX_MANAGEMENT:
				return this.accountService.hasAnyAuthority(PAX_ROLES);
			case LOCATION_MANAGEMENT_MENU_TITLES.CONFIGURATION:
				return (
					this.accountService.hasAnyAuthority(CONFIGURATION_ROLES) ||
					this.accountService.hasEveryAuthority(FEATURE_ACCESS_ROLES)
				);
			case LOCATION_MANAGEMENT_MENU_TITLES.SELF_SERVICE_REPORTING:
				return this.accountService.hasAnyAuthority(REPORT_ROLES);
			case LOCATION_MANAGEMENT_MENU_TITLES.COUNTRIES:
			case LOCATION_MANAGEMENT_MENU_TITLES.CITIES:
			case LOCATION_MANAGEMENT_MENU_TITLES.TERMINALS:
			case LOCATION_MANAGEMENT_MENU_TITLES.AVOLTA_OPERATIONS:
			case LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_BRANDS:
			case LOCATION_MANAGEMENT_MENU_TITLES.BRANCH_MANAGEMENT:
			case LOCATION_MANAGEMENT_MENU_TITLES.BACKOFFICE_MANAGEMENT:
				return this.accountService.hasAnyAuthority(CONFIGURATION_ROLES);
			case LOCATION_MANAGEMENT_MENU_TITLES.SITE_CREATION_ADMIN:
			case LOCATION_MANAGEMENT_MENU_TITLES.FEATURE_FLAGS:
			case LOCATION_MANAGEMENT_MENU_TITLES.USER_GUIDE:
				return this.accountService.hasEveryAuthority(FEATURE_ACCESS_ROLES);
			case LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_LAYOUT:
				return this.accountService.hasAnyAuthority(LOCATION_LAYOUT_ROLES);
			case LOCATION_MANAGEMENT_MENU_TITLES.ORGANIC_GROWTH:
				return this.accountService.hasAnyAuthority(ORGANIC_GROWTH_ROLES);
			case LOCATION_MANAGEMENT_MENU_TITLES.SITE_CREATION:
				return this.siteCreationEnabled() && this.accountService.hasAnyAuthority(SITE_CREATION_ROLES);
			case LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_LOYALTY:
				return this.accountService.hasAnyAuthority(LOYALTY_ROLES);
		}
		return false;
	}

	showNotification(link): boolean {
		return (
			link.label === LOCATION_MANAGEMENT_MENU_TITLES.SELF_SERVICE_REPORTING &&
			this.selfService.isNotification
		);
	}

	listenToNotificationAlert(): void {
		this.alertSubscription$?.unsubscribe();
		this.initialReportCheckDone = false;
		const param = { timeInSeconds: 30 };
		this.alertSubscription$ = merge(timer(0, 0.5 * 60 * 1000), this.selfService.resumePendingPolling$)
			.pipe(
				filter(() => this.accountService.hasAnyAuthority(REPORT_ROLES)),
				filter(() => !this.initialReportCheckDone || this.selfService.hasPendingReports),
				switchMap(() => {
					const hadPendingReports = this.selfService.hasPendingReports;
					return this.selfService
						.getNotificationIfReportsPending(param)
						.pipe(map(res => ({ res, hadPendingReports })));
				}),
			)
			.subscribe(({ res, hadPendingReports }) => {
				const wasInitialCheck = !this.initialReportCheckDone;
				this.initialReportCheckDone = true;
				const stillPending = this.selfService.hasPendingReports;

				if (this.isOnDownloadableReportsRoute()) {
					if (res?.body || (!wasInitialCheck && (stillPending || hadPendingReports))) {
						this.selfService.refreshDownloadableReportsTable();
					}
					return;
				}

				if (!res) {
					return;
				}

				if (!this.selfService.isNotification && res.body) {
					this.selfService.setNotificationOn();
				}
			});
	}

	private isOnDownloadableReportsRoute(): boolean {
		return this.router.url.includes('downloadable-reports');
	}

	onTabClick() {
		blurActiveElement();
		this.overviewPageSessionStorageService.clearObjectFromSessionStorage();
	}

	ngOnDestroy() {
		this.alertSubscription$?.unsubscribe();
	}
}
