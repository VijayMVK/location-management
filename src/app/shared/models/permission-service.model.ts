import { UserOptions } from './user-selection.model';

export interface IPermissionService {
    getMostPermissiveRoleAvailable(): UserOptions;
}