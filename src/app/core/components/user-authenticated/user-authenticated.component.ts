import { Component, inject } from '@angular/core';
import { Account } from 'app/shared/models/account.model';
import { AccountService } from 'app/core/services/account.service';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { UserOptions } from 'app/shared/models/user-selection.model';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { CompanyManagementPermissionsService } from 'app/core/features/company-management/services/company-management-permissions.service';
import { LocationSizePermissionsService } from 'app/core/features/location-size';
import { ConfigurationPermissionsService } from 'app/core/features/configuration/shared/services/configuration-permissions.service';
import { SelfServicePermissionsService } from 'app/core/features/self-service-reporting/services/self-service-permissions.service';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { LocationLoyaltyPermissionsService } from 'app/core/features/location-loyalty/services/location-loyalty-permissions.service';
import { OrganicGrowthPermissionsService } from 'app/core/features/organic-growth/services/organic-growth-permissions.service';
import { PaxPermissionsService } from 'app/core/features/pax/services/pax-permissions.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { SiteCreationPermissionsService } from 'app/core/features/site-creation/services';

@Component({
	selector: 'app-user-authenticated',
	templateUrl: './user-authenticated.component.html',
	styleUrl: './user-authenticated.component.scss',
	standalone: true,
})
export class UserAuthenticatedComponent {
	private readonly router = inject(Router);
	private readonly accountService = inject(AccountService);
	private readonly locationManagementPermissionsService = inject(LocationManagementPermissionsService);
	private readonly companyManagementPermissionsService = inject(CompanyManagementPermissionsService);
	private readonly configurationPermissionsService = inject(ConfigurationPermissionsService);
	private readonly locationLoyaltyPermissionsService = inject(LocationLoyaltyPermissionsService);

	account!: Account;
	selectedCredentials;

	constructor() {
		this.getUserIdentity();
	}

	getUserIdentity(): void {
		void this.accountService.identity().then((account: Account) => {
			this.account = account;
			this.listenToRouterEvents();
		});
	}

	listenToRouterEvents(): void {
		this.router.events
			.pipe(filter(event => event instanceof NavigationEnd))
			.subscribe((resp: NavigationEnd) => {
				this.selectedCredentials = {
					selectedUserRole: this.getLocationManagementRoleBySubModule(resp.url),
				};
			});
	}

	getLocationManagementRoleBySubModule(url: string): UserOptions | null {
		if (url.includes('/site-creation')) {
			return (
				SiteCreationPermissionsService.getMostPermissiveRoleAvailableBy(this.accountService) ?? null
			);
		}
		if (url.includes('/locations/')) {
			return this.locationManagementPermissionsService.getMostPermissiveRoleAvailable();
		}
		if (url.includes('/companies/')) {
			return this.companyManagementPermissionsService.getMostPermissiveRoleAvailable();
		}
		if (url.includes('/location-size')) {
			return (
				LocationSizePermissionsService.getMostPermissiveRoleAvailableBy(this.accountService) ?? null
			);
		}
		if (url.includes('/pax')) {
			return PaxPermissionsService.getMostPermissiveRoleAvailableBy(this.accountService) ?? null;
		}
		if (url.includes('/configuration')) {
			if (url.includes('/user-guides')) {
				return {
					label: 'Administrator',
					value: USER_ROLE_TYPES.ROLE_ADMIN,
				};
			}
			return this.configurationPermissionsService.getMostPermissiveRoleAvailable();
		}
		if (url.includes('/self-service')) {
			return (
				SelfServicePermissionsService.getMostPermissiveRoleAvailableBy(this.accountService) ?? null
			);
		}
		if (url.includes('/location-layout')) {
			return (
				LocationLayoutPermissionsService.getMostPermissiveRoleAvailableBy(this.accountService) ?? null
			);
		}
		if (url.includes('/organic-growth')) {
			return (
				OrganicGrowthPermissionsService.getMostPermissiveRoleAvailableBy(this.accountService) ?? null
			);
		}
		if (url.includes('/loyalty')) {
			return this.locationLoyaltyPermissionsService.getMostPermissiveRoleAvailable();
		}
		return null;
	}
}
