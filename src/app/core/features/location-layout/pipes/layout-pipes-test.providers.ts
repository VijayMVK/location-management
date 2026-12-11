import { HasCADFilesSelectedPipe } from 'app/core/features/location-layout/pipes/has-cad-files-selected.pipe';
import { HasLayoutApprovalAccessPipe } from 'app/core/features/location-layout/pipes/has-layout-approval-access.pipe';
import { IsArchiveVersionsNodeSelectedPipe } from 'app/core/features/location-layout/pipes/is-archive-versions-node-selected.pipe';
import { IsLayoutApproveVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-approve-visible.pipe';
import { IsLayoutArchiveLayoutVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-archive-layout-visible.pipe';
import { IsLayoutArchivedPipe } from 'app/core/features/location-layout/pipes/is-layout-archived.pipe';
import { IsLayoutContributorAtMostPipe } from 'app/core/features/location-layout/pipes/is-layout-contributor-at-most.pipe';
import { IsLayoutDetailsClearVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-details-clear-visible.pipe';
import { IsLayoutDetailsFieldDisabledPipe } from 'app/core/features/location-layout/pipes/is-layout-details-field-disabled.pipe';
import { IsLayoutDetailsValidPipe } from 'app/core/features/location-layout/pipes/is-layout-details-valid.pipe';
import { IsLayoutFilePdfPipe } from 'app/core/features/location-layout/pipes/is-layout-file-pdf.pipe';
import { IsLayoutGuestAtMostPipe } from 'app/core/features/location-layout/pipes/is-layout-guest-at-most.pipe';
import { IsLayoutManagerAtMostPipe } from 'app/core/features/location-layout/pipes/is-layout-manager-at-most.pipe';
import { IsLayoutMarkForDeletionVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-mark-for-deletion-visible.pipe';
import { IsLayoutMenuOptionVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-menu-option-visible.pipe';
import { IsLayoutNewLayoutVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-new-layout-visible.pipe';
import { IsLayoutRequestForApprovalVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-request-for-approval-visible.pipe';
import { IsLayoutReturnVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-return-visible.pipe';
import { IsLayoutSaveVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-save-visible.pipe';
import { IsLayoutSelectionDisabledPipe } from 'app/core/features/location-layout/pipes/is-layout-selection-disabled.pipe';
import { IsLayoutUploadVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-upload-visible.pipe';
import { NoAvailableLayoutSelectionsPipe } from 'app/core/features/location-layout/pipes/no-available-layout-selections.pipe';

export const LAYOUT_PIPES_TEST_PROVIDERS = [
    HasCADFilesSelectedPipe,
    HasLayoutApprovalAccessPipe,
    IsArchiveVersionsNodeSelectedPipe,
    IsLayoutApproveVisiblePipe,
    IsLayoutArchiveLayoutVisiblePipe,
    IsLayoutArchivedPipe,
    IsLayoutContributorAtMostPipe,
    IsLayoutDetailsClearVisiblePipe,
    IsLayoutDetailsFieldDisabledPipe,
    IsLayoutDetailsValidPipe,
    IsLayoutFilePdfPipe,
    IsLayoutGuestAtMostPipe,
    IsLayoutManagerAtMostPipe,
    IsLayoutMarkForDeletionVisiblePipe,
    IsLayoutMenuOptionVisiblePipe,
    IsLayoutNewLayoutVisiblePipe,
    IsLayoutRequestForApprovalVisiblePipe,
    IsLayoutReturnVisiblePipe,
    IsLayoutSaveVisiblePipe,
    IsLayoutSelectionDisabledPipe,
    IsLayoutUploadVisiblePipe,
    NoAvailableLayoutSelectionsPipe
];
