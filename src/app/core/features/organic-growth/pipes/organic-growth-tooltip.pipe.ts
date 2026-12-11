import { Pipe, PipeTransform, inject } from '@angular/core';
import {
  CURRENT_MONTH_CLOSED_TOOLTIP,
  EDIT_DISABLED_GENERAL_TOOLTIP,
  EDIT_TOOLTIP,
  OG_EXCLUDED
} from 'app/shared/constants/organic-growth-messages.constants';
import { OrganicGrowthUtilsService } from 'app/core/features/organic-growth/services/organic-growth-utils.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { IOrganicGrowthGeneralInfo } from 'app/shared/models/organic-growth-general-info.model';
import { ORGANIC_GROWTH_STATUSES } from 'app/core/features/organic-growth/constants/organic-growth-general.constants';
import { OrganicGrowthPermissionsService } from 'app/core/features/organic-growth/services/organic-growth-permissions.service';

@Pipe({
    name: 'organicGrowthTooltip',
    standalone: true
})
export class OrganicGrowthTooltipPipe implements PipeTransform {
  private readonly organicGrowthPermissionsService = inject(OrganicGrowthPermissionsService);
  private readonly organicGrowthUtilsService = inject(OrganicGrowthUtilsService);


  transform(organicGrowth: IOrganicGrowthGeneralInfo): string {
    if (!organicGrowth?.isIncluded) {
      return OG_EXCLUDED;
    }
    const ogRole = this.organicGrowthPermissionsService.getMostPermissiveRoleAvailable()?.value;
    if (ogRole === USER_ROLE_TYPES.ORGANIC_GROWTH_SUPERVISOR) {
      return EDIT_TOOLTIP;
    }
    if (ogRole === USER_ROLE_TYPES.ORGANIC_GROWTH_GUEST) {
      return EDIT_DISABLED_GENERAL_TOOLTIP;
    }
    if (organicGrowth.ogStatus === ORGANIC_GROWTH_STATUSES.REVIEW_COMPLETE) {
      return CURRENT_MONTH_CLOSED_TOOLTIP;
    }
    if (!organicGrowth.period) {
      return EDIT_DISABLED_GENERAL_TOOLTIP;
    }
    if (this.organicGrowthUtilsService.isAfterCutOffDate(organicGrowth.period)) {
      return EDIT_DISABLED_GENERAL_TOOLTIP;
    }

    return EDIT_TOOLTIP;
  }
}
