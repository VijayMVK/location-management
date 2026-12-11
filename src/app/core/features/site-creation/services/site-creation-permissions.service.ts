import { SITE_CREATION_PERMISSION_PRIORITY } from 'app/shared/constants/user-options.constants';
import { RoleChecker } from 'app/shared/interfaces';
import { UserOptions } from 'app/shared/models/user-selection.model';

export class SiteCreationPermissionsService {
    static getMostPermissiveRoleAvailableBy(roleChecker: RoleChecker): UserOptions {
        return SITE_CREATION_PERMISSION_PRIORITY.find(authority => authority.value && roleChecker.hasAuthority(authority.value));
    }
}