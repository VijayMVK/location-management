import { HttpErrorResponse } from '@angular/common/http';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { HttpLocationCustomError } from 'app/core/features/location-layout/models/http-location-custom-error.model';

export const ARCHIVE_VERSIONS_NODE_NAME = 'Archive Versions';

export type LayoutStatus = 'NOT_APPROVED' | 'PENDING_APPROVAL' | 'APPROVED';
export const LAYOUT_STATUS: { [key in LayoutStatus]: LayoutStatus } = {
    NOT_APPROVED: 'NOT_APPROVED',
    PENDING_APPROVAL: 'PENDING_APPROVAL',
    APPROVED: 'APPROVED'
};

export async function extractCustomErrorMessageFromBlob(err: HttpErrorResponse): Promise<HttpLocationCustomError> {
    if (!err.error.size) {
        return;
    }
    const error = await err.error.text();
    const customErrorMessage: HttpLocationCustomError = JSON.parse(error);
    return customErrorMessage;
}

export function isLayoutArchived(layoutVersion: ILayoutVersion): boolean {
    return !!layoutVersion && !!layoutVersion.endDate;
}
