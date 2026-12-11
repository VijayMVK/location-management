import { Component, DestroyRef, EnvironmentInjector, EventEmitter, inject, Input, OnInit, Output, ViewContainerRef } from '@angular/core';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { LAYOUT_STATUS } from 'app/core/features/location-layout/constants/location-layout-general.constants';
import { AlertService } from 'app/core/services/alert.service';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { EndDateDialogComponent } from './end-date-dialog/end-date-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP } from 'app/shared/constants/location-management-messages.constants';
import { ReturnDialogComponent } from './return-dialog/return-dialog.component';
import { LocationLayoutOverviewService } from '../../location-layout-overview/location-layout-overview.service';
import { ILayoutHistory } from 'app/core/features/location-layout/models/layout-history.model';
import { DatePipe } from '@angular/common';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IsLayoutApproveVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-approve-visible.pipe';
import { IsLayoutArchiveLayoutVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-archive-layout-visible.pipe';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import {
    isLayoutContributorAtMost,
    isLayoutGuestAtMost,
    isLayoutManagerAtMost
} from 'app/core/features/location-layout/pipes/layout-pipes.utils';
import { IsLayoutRequestForApprovalVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-request-for-approval-visible.pipe';
import { IsLayoutReturnVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-return-visible.pipe';
import { NgbPopover } from '@ng-bootstrap/ng-bootstrap';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { StatusPipe } from '../../../../../../shared/pipes/status.pipe';
import { UpdateStatusParams } from '../../../constants/UpdateStatusParams';

@Component({
    selector: 'jhi-location-layout-header-bar',
    templateUrl: './location-layout-header-bar.component.html',
    styleUrls: ['../../../location-layout.scss'],
    standalone: true,
    imports: [NgbPopover, MatButton, MatIcon, FaIconComponent, StatusPipe, IsLayoutApproveVisiblePipe, IsLayoutRequestForApprovalVisiblePipe, IsLayoutReturnVisiblePipe, IsLayoutArchiveLayoutVisiblePipe]
})
export class LocationLayoutHeaderBarComponent implements OnInit {
    private readonly alertService = inject(AlertService);
    private readonly viewContainerRef = inject(ViewContainerRef);
    private readonly environmentInjector = inject(EnvironmentInjector);
    private readonly locationLayoutOverviewService = inject(LocationLayoutOverviewService);
    private readonly locationLayoutEditViewService = inject(LocationLayoutEditViewService);
    private readonly dialog = inject(MatDialog);
    locationLayoutEditViewDataService = inject(LocationLayoutEditViewDataService);
    private readonly locationLayoutPermissionsService = inject(LocationLayoutPermissionsService);
    private readonly datePipe = inject(DatePipe);

    @Input() set layout(newValue: ILayoutVersion) {
        this.currentLayout = newValue;
        this.getHistory();
    }
    @Input() locationDetails: ILocationDetails;
    @Input() isPageInEditMode: boolean;
    @Input() layoutDetails: ILayoutVersion;

    @Output() viewModeChanged: EventEmitter<string> = new EventEmitter();
    @Output() layoutDetailsOpened: EventEmitter<void> = new EventEmitter();
    @Output() previewOpened: EventEmitter<void> = new EventEmitter();
    hasFiles: boolean;
    layoutHistoryTooltip: string;
    currentLayout: ILayoutVersion;
    LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP = LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP;
    private readonly destroyRef = inject(DestroyRef);

    ngOnInit() {
        this.listenToDataChanges();
    }

    listenToDataChanges(): void {
        this.locationLayoutEditViewDataService
            .getHasFiles()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.hasFiles = resp;
            });
    }

    detailsSaved(): boolean {
        return !!this.layoutDetails && !!this.layoutDetails.layoutYN;
    }

    getHistory(): void {
        if (!this.currentLayout) {
            return;
        }
        this.locationLayoutEditViewService.getHistory(this.currentLayout.id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(resp => {
            this.setHistoryTooltip(resp.body);
        });
    }

    setHistoryTooltip(layoutHistories: ILayoutHistory[]) {
        this.layoutHistoryTooltip = '';
        for (const history of layoutHistories) {
            let historyString = '';

            switch (history.changeToStatus) {
                case LAYOUT_STATUS.PENDING_APPROVAL:
                    historyString = 'Requested for approval';
                    break;
                case LAYOUT_STATUS.NOT_APPROVED:
                    historyString = 'Returned for review';
                    break;
            }

            historyString = historyString.concat(
                ` by ${history.modifiedBy} on ${this.datePipe.transform(history.modifiedDate, 'dd/MM/yyyy')}`
            );

            this.layoutHistoryTooltip = this.layoutHistoryTooltip.concat(`<li>${historyString}</li>`);

            if (history.returnReason) {
                this.layoutHistoryTooltip = this.layoutHistoryTooltip.concat(`<span>Sent Feedback: ${history.returnReason}</span>`);
            }
        }
    }

    approve(): void {
        if (!isLayoutManagerAtMost(this.locationLayoutPermissionsService) || this.isApproved()) return;

        const params = {
            newStatus: LAYOUT_STATUS.APPROVED,
            layoutIds: [this.currentLayout.id]
        };
        this.updateStatus(params);
    }

    requestForApproval(): void {
        if (!isLayoutContributorAtMost(this.locationLayoutPermissionsService) || !this.isNotApproved()) return;

        const params = {
            newStatus: LAYOUT_STATUS.PENDING_APPROVAL,
            layoutIds: [this.currentLayout.id]
        };
        this.updateStatus(params);
    }

    openReturnDialog(): void {
        this.dialog.open(ReturnDialogComponent, {
            data: this.currentLayout,
            width: '600px',
            autoFocus: false,
            restoreFocus: false,
            viewContainerRef: this.viewContainerRef,
            injector: this.environmentInjector
        });
    }

    onSuccess(): void {
        const successMessage =
            this.currentLayout.approvalStatus === LAYOUT_STATUS.APPROVED
                ? 'Layout has been successfully approved!'
                : 'The approval request was successfully sent!';
        this.alertService.success(successMessage, null, null);
    }

    onError(errorMessage = 'Layout could not be approved.'): void {
        this.alertService.error(errorMessage, null, null);
    }

    openDialog(): void {
        this.dialog.open(EndDateDialogComponent, {
            data: { layout: this.currentLayout, locationDetails: this.locationDetails },
            width: '600px',
            autoFocus: false,
            restoreFocus: false,
            viewContainerRef: this.viewContainerRef,
            injector: this.environmentInjector
        });
    }

    isApproveDisabled(): boolean {
        return (
            !this.hasFiles ||
            !this.isPageInEditMode ||
            !this.detailsSaved() ||
            isLayoutGuestAtMost(this.locationLayoutPermissionsService) ||
            (
                isLayoutContributorAtMost(this.locationLayoutPermissionsService) &&
                this.isPendingApproval()
            )
        );
    }

    private isApproved(): boolean {
        return this.currentLayout?.approvalStatus == LAYOUT_STATUS.APPROVED;
    }

    private isPendingApproval(): boolean {
        return this.currentLayout?.approvalStatus?.includes(LAYOUT_STATUS.PENDING_APPROVAL);
    }

    private isNotApproved(): boolean {
        return this.currentLayout?.approvalStatus?.includes(LAYOUT_STATUS.NOT_APPROVED);
    }

    private updateStatus(params: UpdateStatusParams): void {
        this.locationLayoutOverviewService.updateStatus(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.currentLayout.approvalStatus
                        = resp.body.find(layout => layout.id === this.currentLayout.id).approvalStatus;
                    this.locationLayoutEditViewDataService.setVersionsTreeRefresh();
                    this.onSuccess();
                },
                error: (err) => {
                    if (err?.error?.message) {
                        this.onError(err.error.message);
                    }
                }
            });
    }
}
