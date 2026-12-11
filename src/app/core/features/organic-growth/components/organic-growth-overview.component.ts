import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnDestroy, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IPanel } from 'app/shared/models/organic-growth-general-info.model';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { IActivateLockParams, IDeactivateLockParams } from 'app/shared/models/activate-lock-params.model';
import { LockService } from 'app/shared/services/lock.service';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { GeneralSearchComponent } from 'app/shared/components/general-search/general-search.component';
import { OrganicGrowthHeaderComponent } from './organic-growth-header/organic-growth-header.component';
import { OrganicGrowthOverviewActionsComponent } from './organic-growth-overview-actions/organic-growth-overview-actions.component';
import { NgClass } from '@angular/common';
import { OrganicGrowthOverviewTableComponent } from './organic-growth-overview-table/organic-growth-overview-table.component';
import { OrganicGrowthOverviewRightPanelComponent } from './organic-growth-overview-right-panel/organic-growth-overview-right-panel.component';

@Component({
    selector: 'jhi-organic-growth-overview',
    templateUrl: './organic-growth-overview.component.html',
    styleUrls: ['../organic-growth.scss'],
    standalone: true,
    imports: [OrganicGrowthHeaderComponent, GeneralSearchComponent, OrganicGrowthOverviewActionsComponent, NgClass, OrganicGrowthOverviewTableComponent, OrganicGrowthOverviewRightPanelComponent]
})
export class OrganicGrowthOverviewComponent implements OnDestroy {
    private readonly lockUtilsService = inject(LockUtilsService);
    private readonly lockService = inject(LockService);
    private readonly destroyRef = inject(DestroyRef);

    panelData: IPanel;
    private destroyed = false;

    togglePanel(panelData: IPanel) {
        if (panelData) {
            this.lockRightPanel(panelData);
        } else {
            this.unlockRightPanel();
        }
    }


    private lockRightPanel(panelData: IPanel): void {
        switch (panelData.mode) {
            case RIGHT_PANEL_OPENING_MODS.EDIT:
                this.activateLock(panelData);
                return;
            case RIGHT_PANEL_OPENING_MODS.VIEW:
                this.deactivatePrevious(panelData);
                return;
        }
    }

    private deactivatePrevious(panelData: IPanel) {
        const params: IDeactivateLockParams = { resourceType: RESOURCE_TYPE.ORGANIC_GROWTH };
        this.lockService.deactivateLock(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
            this.panelData = panelData;
        });
    }

    private activateLock(panelData: IPanel) {
        const params: IActivateLockParams = { resourceId: panelData.id, resourceType: RESOURCE_TYPE.ORGANIC_GROWTH };

        this.lockService.activateLock(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: () => {
                this.panelData = panelData;
            },
            error: (err: HttpErrorResponse) => {
                if (err?.status === 400) {
                    const errorMessage = err?.error?.message;
                    this.lockUtilsService.displayLockMessage(errorMessage);
                }
            }
        });
    }

    private unlockRightPanel(): void {
        if (this.destroyed) {
            return;
        }
        const params: IDeactivateLockParams = { resourceType: RESOURCE_TYPE.ORGANIC_GROWTH };
        this.lockService.deactivateLock(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
            this.panelData = null;
        });
    }

    ngOnDestroy(): void {
        this.destroyed = true;
        const params: IDeactivateLockParams = { resourceType: RESOURCE_TYPE.ORGANIC_GROWTH };
        this.lockService.deactivateLock(params).subscribe();
    }
}
