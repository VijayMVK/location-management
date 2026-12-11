import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { OrganicGrowthOverviewService } from '../../services/organic-growth-overview.service';
import { IHeaderAction, IOrganicGrowthPeriod, IOrganicGrowthStatusParameter, IOrganicGrowthWarningsParameter } from 'app/core/features/organic-growth/models/organic-growth.model';
import { CLOSE_ACTION, ORGANIC_GROWTH_PERIOD_STATUS, REOPEN_ACTION } from 'app/core/features/organic-growth/constants/organic-growth-general.constants';
import { CLOSED_STATUS_TOOLTIP } from 'app/shared/constants/organic-growth-messages.constants';
import { ReopenConfirmationDialogComponent } from '../reopen-confirmation-dialog/reopen-confirmation-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { OrganicGrowthOverviewDataService } from '../../services/organic-growth-overview-data.service';
import { AlertService } from 'app/core/services/alert.service';
import { MessageService } from 'primeng/api';
import { OrganicGrowthUtilsService } from '../../services/organic-growth-utils.service';
import { BulkCloseWarningDialogComponent } from '../bulk-close-warning-dialog/bulk-close-warning-dialog.component';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SelectionService } from 'app/shared/services/selection.service';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { MatButton } from '@angular/material/button';
import { DatePipe } from '@angular/common';
import { ActionVisibilityPipe } from 'app/core/features/organic-growth/pipes/organic-growth-visibility.pipe';

@Component({
    selector: 'jhi-organic-growth-header',
    templateUrl: './organic-growth-header.component.html',
    styleUrls: ['../../organic-growth.scss'],
    providers: [MessageService],
    standalone: true,
    imports: [ToastModule, TooltipModule, MatButton, DatePipe, ActionVisibilityPipe]
})
export class OrganicGrowthHeaderComponent implements OnInit {
    dialog = inject(MatDialog);
    private readonly alertService = inject(AlertService);
    private readonly organicGrowthOverviewService = inject(OrganicGrowthOverviewService);
    private readonly organicGrowthOverviewDataService = inject(OrganicGrowthOverviewDataService);
    private readonly organicGrowthUtilsService = inject(OrganicGrowthUtilsService);
    private readonly messageService = inject(MessageService);

    periods: IOrganicGrowthPeriod[] = [];
    currentPeriod: IOrganicGrowthPeriod;
    CLOSED_STATUS_TOOLTIP: string;
    ORGANIC_GROWTH_PERIOD_STATUS = ORGANIC_GROWTH_PERIOD_STATUS;
    CLOSE_ACTION = CLOSE_ACTION;
    REOPEN_ACTION = REOPEN_ACTION;
    statusByEntries: string;
    private readonly selectionService: SelectionService = inject(SelectionService);
    private readonly destroyRef = inject(DestroyRef);

    ngOnInit() {
        this.listenToPeriodChanges();
    }

    listenToPeriodChanges(): void {
        this.organicGrowthOverviewDataService
            .getCurrentPeriod()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentPeriod = resp;
                this.getStatusForEntries();
            });
    }

    performBulkUpdate(action: IHeaderAction): void {
        if (action === CLOSE_ACTION) {
            this.triggerWarningDialog(action);
            return;
        }
        this.updateStatusByConfirmationDialogIfNecessary(action);
    }

    updateStatusByConfirmationDialogIfNecessary(action: IHeaderAction): void {
        if (this.organicGrowthUtilsService.isAfterHardCutOffDate(this.currentPeriod)) {
            this.triggerConfirmationDialog(action);
        } else {
            this.updateStatus(action);
         }
    }

    triggerWarningDialog(action:IHeaderAction): void {
        this.dialog
            .open(BulkCloseWarningDialogComponent, {
                width: '500px',
                autoFocus: false,
                restoreFocus: false,
            })
            .afterClosed()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                if (resp) {
                    this.updateStatusByConfirmationDialogIfNecessary(action);
                }
            });
    }

    triggerConfirmationDialog(action: IHeaderAction): void {
        this.dialog
            .open(ReopenConfirmationDialogComponent, {
                width: '500px',
                autoFocus: false,
                restoreFocus: false
            })
            .afterClosed()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                if (resp) {
                    this.updateStatus(action);
                }
            });
    }

    updateStatus(action: IHeaderAction) {
        const param: IOrganicGrowthStatusParameter = {
            periodId: this.currentPeriod.id,
            status: action.status
        };

        this.organicGrowthOverviewService
            .updateStatus(param, this.selectionService.selectedIds)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next:() => {
                    this.organicGrowthOverviewDataService.setTableRowsRefresh();
                    if (action === CLOSE_ACTION) {
                        this.getWarnings();
                    }
                    this.getStatusForEntries();
                    this.onSuccess();
                },
                error: (error) => {
                    this.onError(error);
                }
            }
            );
    }

    getWarnings(): void {
        const params: IOrganicGrowthWarningsParameter = {
            periodId: this.currentPeriod.id
        };

        this.organicGrowthOverviewService.getWarnings(params, this.selectionService.selectedIds).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            if (!resp.body) {
                return;
            }
            const warnings: string[] = String.raw`${resp.body}`.split('\n');
            this.messageService.addAll(warnings.map(w => ({severity: 'warn', summary: 'Warning', detail: w.trim(), life: 10000})));
        });
    }

    getStatusForEntries(): void {
        const params = {
            periodId: this.currentPeriod.id
        };
        this.organicGrowthOverviewService.getStatusForEntries(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.statusByEntries = resp.body;
            this.CLOSED_STATUS_TOOLTIP = this.statusByEntries === ORGANIC_GROWTH_PERIOD_STATUS.CLOSED ? CLOSED_STATUS_TOOLTIP : '';
        });
    }

    onSuccess() {
        this.alertService.success(`The status has been successfully updated!`, null, null);
    }

    onError(error: HttpErrorResponse) {
        const defaultMessage = `The status could not be updated!`;
        this.alertService.error(error?.error?.message ?? defaultMessage, null, null);
    }
}