import { Pipe, PipeTransform, inject } from '@angular/core';
import { OrganicGrowthUtilsService } from 'app/core/features/organic-growth/services/organic-growth-utils.service';
import { IOrganicGrowthGeneralInfo } from 'app/shared/models/organic-growth-general-info.model';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ORGANIC_GROWTH_STATUSES } from 'app/core/features/organic-growth/constants/organic-growth-general.constants';
import { OrganicGrowthPermissionsService } from 'app/core/features/organic-growth/services/organic-growth-permissions.service';

@Pipe({
    name: 'OGEditable',
    standalone: true
})
export class OGEditablePipe implements PipeTransform {
    private readonly organicGrowthPermissionsService = inject(OrganicGrowthPermissionsService);
    private readonly organicGrowthUtilsService = inject(OrganicGrowthUtilsService);


    transform(organicGrowth: IOrganicGrowthGeneralInfo): boolean {
        if (!organicGrowth?.isIncluded) {
            return false;
        }
        if (this.organicGrowthPermissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.ORGANIC_GROWTH_SUPERVISOR) {
            return true;
        }
        if (organicGrowth.ogStatus === ORGANIC_GROWTH_STATUSES.REVIEW_COMPLETE) {
            return false;
        }
        if (!organicGrowth.period) {
            return false;
        }
        if (this.organicGrowthUtilsService.isAfterCutOffDate(organicGrowth.period)) {
            return  false;
        } else {
            return true;
        }
    }
}
