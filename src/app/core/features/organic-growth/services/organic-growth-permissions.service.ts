import { inject, Injectable } from '@angular/core';
import { AccountService } from 'app/core/services/account.service';
import { ORGANIC_GROWTH_PERMISSION_PRIORITY } from 'app/shared/constants/user-options.constants';
import { RoleChecker } from 'app/shared/interfaces';
import { UserOptions } from 'app/shared/models/user-selection.model';

@Injectable()
export class OrganicGrowthPermissionsService {
	private readonly accountService: AccountService = inject(AccountService);

	static getMostPermissiveRoleAvailableBy(roleChecker: RoleChecker): UserOptions {
		return ORGANIC_GROWTH_PERMISSION_PRIORITY.find(
			authority => authority.value && roleChecker.hasAuthority(authority.value),
		);
	}

	getMostPermissiveRoleAvailable(): UserOptions {
		return OrganicGrowthPermissionsService.getMostPermissiveRoleAvailableBy(this.accountService) ?? null;
	}

	mostPermissiveRoleIs(role: string): boolean {
		return this.getMostPermissiveRoleAvailable()?.value === role;
	}
}
