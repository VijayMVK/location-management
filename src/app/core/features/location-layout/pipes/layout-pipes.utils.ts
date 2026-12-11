import { ARCHIVE_VERSIONS_NODE_NAME, LAYOUT_STATUS, isLayoutArchived } from 'app/core/features/location-layout/constants/location-layout-general.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';

export function isLayoutGuestAtMost(permissionsService: LocationLayoutPermissionsService): boolean {
    return permissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.LOCATION_MEDIA_GUEST;
}

export function isLayoutContributorAtMost(permissionsService: LocationLayoutPermissionsService): boolean {
    return permissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.LOCATION_MEDIA_CONTRIBUTOR;
}

export function isLayoutManagerAtMost(permissionsService: LocationLayoutPermissionsService): boolean {
    return permissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER;
}

export function hasLayoutApprovalAccess(permissionsService: LocationLayoutPermissionsService): boolean {
    return permissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.LOCATION_MEDIA_MANAGER;
}

export function isLayoutDetailsValid(layoutCad: string, versionLayoutStatus: string): boolean {
    return !!layoutCad && !!versionLayoutStatus;
}

export function isArchiveVersionsNodeSelected(layoutVersion: ILayoutVersion): boolean {
    return !!layoutVersion && layoutVersion.versionName === ARCHIVE_VERSIONS_NODE_NAME;
}

export function isLayoutMarkForDeletionVisible(
    isPageInEditMode: boolean,
    currentLayout: ILayoutVersion,
    permissionsService: LocationLayoutPermissionsService
): boolean {
    return (
        !isLayoutGuestAtMost(permissionsService) &&
        isPageInEditMode &&
        !isLayoutArchived(currentLayout)
    );
}

export function isLayoutUploadVisible(
    isPageInEditMode: boolean,
    currentLayout: ILayoutVersion,
    permissionsService: LocationLayoutPermissionsService
): boolean {
    return (
        !isArchiveVersionsNodeSelected(currentLayout) &&
        !isLayoutGuestAtMost(permissionsService) &&
        !isLayoutArchived(currentLayout) &&
        isPageInEditMode
    );
}

export function isLayoutNewLayoutVisible(
    isPageInEditMode: boolean,
    currentLayout: ILayoutVersion,
    permissionsService: LocationLayoutPermissionsService
): boolean {
    return (
        !isLayoutGuestAtMost(permissionsService) &&
        isPageInEditMode &&
        !isArchiveVersionsNodeSelected(currentLayout)
    );
}

export function isLayoutSaveVisible(
    isPageInEditMode: boolean,
    layoutDetails: ILayoutVersion,
    permissionsService: LocationLayoutPermissionsService
): boolean {
    return (
        !isArchiveVersionsNodeSelected(layoutDetails) &&
        !isLayoutArchived(layoutDetails) &&
        !isLayoutGuestAtMost(permissionsService) &&
        isPageInEditMode
    );
}

export function isLayoutMenuOptionVisible(
    isPageInEditMode: boolean,
    layout: ILayoutVersion,
    permissionsService: LocationLayoutPermissionsService
): boolean {
    return !isLayoutGuestAtMost(permissionsService) && isPageInEditMode && !isLayoutArchived(layout);
}

export function isLayoutApproveVisible(
    hasFiles: boolean,
    isPageInEditMode: boolean,
    currentLayout: ILayoutVersion,
    permissionsService: LocationLayoutPermissionsService
): boolean {
    const isNotApproved = currentLayout?.approvalStatus?.includes(LAYOUT_STATUS.NOT_APPROVED);
    const isPendingApproval = currentLayout?.approvalStatus?.includes(LAYOUT_STATUS.PENDING_APPROVAL);

    return (
        hasFiles &&
        isPageInEditMode &&
        !isLayoutArchived(currentLayout) &&
        isLayoutManagerAtMost(permissionsService) &&
        (isNotApproved || isPendingApproval) &&
        isLayoutDetailsValid(currentLayout?.cad, currentLayout?.versionLayoutStatus)
    );
}

export function isLayoutRequestForApprovalVisible(
    hasFiles: boolean,
    isPageInEditMode: boolean,
    currentLayout: ILayoutVersion,
    permissionsService: LocationLayoutPermissionsService
): boolean {
    const isNotApproved = currentLayout?.approvalStatus?.includes(LAYOUT_STATUS.NOT_APPROVED);

    return (
        hasFiles &&
        isPageInEditMode &&
        !isLayoutArchived(currentLayout) &&
        isLayoutContributorAtMost(permissionsService) &&
        isNotApproved &&
        isLayoutDetailsValid(currentLayout?.cad, currentLayout?.versionLayoutStatus)
    );
}

export function isLayoutReturnVisible(
    hasFiles: boolean,
    isPageInEditMode: boolean,
    currentLayout: ILayoutVersion,
    permissionsService: LocationLayoutPermissionsService
): boolean {
    const isPendingApproval = currentLayout?.approvalStatus?.includes(LAYOUT_STATUS.PENDING_APPROVAL);

    return (
        hasFiles &&
        isPageInEditMode &&
        !isLayoutArchived(currentLayout) &&
        isLayoutManagerAtMost(permissionsService) &&
        isPendingApproval &&
        isLayoutDetailsValid(currentLayout?.cad, currentLayout?.versionLayoutStatus)
    );
}

export function isLayoutArchiveLayoutVisible(
    hasFiles: boolean,
    isPageInEditMode: boolean,
    currentLayout: ILayoutVersion,
    permissionsService: LocationLayoutPermissionsService
): boolean {
    return (
        hasFiles &&
        !isLayoutGuestAtMost(permissionsService) &&
        isPageInEditMode &&
        !isLayoutArchived(currentLayout) &&
        isLayoutDetailsValid(currentLayout?.cad, currentLayout?.versionLayoutStatus)
    );
}

export function isLayoutDetailsFieldDisabled(
    isPageInEditMode: boolean,
    layoutDetails: ILayoutVersion,
    permissionsService: LocationLayoutPermissionsService
): boolean {
    return (
        isLayoutArchived(layoutDetails) ||
        isLayoutGuestAtMost(permissionsService) ||
        !isPageInEditMode ||
        isArchiveVersionsNodeSelected(layoutDetails)
    );
}

export function isLayoutDetailsClearVisible(
    fieldValue: unknown,
    isPageInEditMode: boolean,
    layoutDetails: ILayoutVersion,
    permissionsService: LocationLayoutPermissionsService
): boolean {
    return (
        !!fieldValue &&
        !isLayoutArchived(layoutDetails) &&
        !isArchiveVersionsNodeSelected(layoutDetails) &&
        !isLayoutGuestAtMost(permissionsService) &&
        isPageInEditMode
    );
}
