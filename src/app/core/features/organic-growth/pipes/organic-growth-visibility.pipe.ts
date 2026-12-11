import { Pipe, PipeTransform, inject } from '@angular/core';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { OrganicGrowthUtilsService } from 'app/core/features/organic-growth/services/organic-growth-utils.service';
import { IHeaderAction, IOrganicGrowthPeriod } from 'app/core/features/organic-growth/models/organic-growth.model';
import { CLOSE_ACTION, REOPEN_ACTION } from 'app/core/features/organic-growth/constants/organic-growth-general.constants';
import { OrganicGrowthPermissionsService } from 'app/core/features/organic-growth/services/organic-growth-permissions.service';

@Pipe({
    name: 'actionVisibility',
    standalone: true
})
export class ActionVisibilityPipe implements PipeTransform {
    private readonly organicGrowthPermissionsService = inject(OrganicGrowthPermissionsService);
    private readonly organicGrowthUtilsService = inject(OrganicGrowthUtilsService);


    transform(action: IHeaderAction, period: IOrganicGrowthPeriod): boolean {
        const ogRole = this.organicGrowthPermissionsService.getMostPermissiveRoleAvailable()?.value;
        if (ogRole === USER_ROLE_TYPES.ORGANIC_GROWTH_GUEST) {
            return false;
        }

        const isOgSupervisor = ogRole === USER_ROLE_TYPES.ORGANIC_GROWTH_SUPERVISOR;

        switch (action) {
            case CLOSE_ACTION:
                return this.organicGrowthUtilsService.isAfterCutOffDate(period) ? isOgSupervisor : true;
            case REOPEN_ACTION:
                return isOgSupervisor;
            default:
                return false;
        }
    }
}
