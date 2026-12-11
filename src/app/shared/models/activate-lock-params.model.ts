import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
export interface IActivateLockParams {
    resourceType: RESOURCE_TYPE,
    resourceId: number
}

export interface IDeactivateLockParams {
    resourceType: RESOURCE_TYPE
}