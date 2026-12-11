import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {ParsingInProgressService} from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BranchDataService } from '../../services/branch-data.service';
import { BranchService } from '../../services/branch.service';
import { CONFIGURATION_CAROUSEL_ITEMS } from 'app/core/features/configuration/shared/constants/configuration-carousel-items.constants';
import { BranchLockService } from 'app/core/features/configuration/branch/services/branch-lock.service';
import { MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ConfigurationHiddenForRolesDirective } from 'app/core/features/configuration/shared/directives/configuration-hidden-for-roles.directive';

@Component({
    selector: 'jhi-branch-actions',
    templateUrl: './branch-actions.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [MatButton, MatTooltip, FaIconComponent, ConfigurationHiddenForRolesDirective]
})
export class BranchActionsComponent implements OnInit {
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    private readonly branchLockService = inject(BranchLockService);
    private readonly branchDataService = inject(BranchDataService);
    private readonly branchService = inject(BranchService);

    private readonly destroyRef = inject(DestroyRef);

    exportParams: any;
    gridHasRows: boolean;
    LM_CONFIGURATION_GUEST = USER_ROLE_TYPES.LM_CONFIGURATION_GUEST;

    ngOnInit() {
        this.listenToExportParamsChange();
    }

    openAddEditDialog() {
        this.branchLockService.openAddEditDialog();
    }

    listenToExportParamsChange() {
        this.branchDataService
            .getTableData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.exportParams = resp.exportParams;
                this.gridHasRows = resp.gridHasRows;
            });
    }

    exportExcel(): void {
        const { locationIds, ...requestParams } = this.exportParams;

        this.parsingInProgressService.openParsingInProgressDialog(CONFIGURATION_CAROUSEL_ITEMS);
        this.branchService
            .exportExcel(requestParams, locationIds)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                const blob = new Blob([resp.body], { type: 'octet/stream' });
                const filename = resp.headers.get('filename');
                const downloadFile = fileSaver.saveAs(blob, filename);
                window.open(downloadFile, '_self');
                this.parsingInProgressService.closeParsingInProgressDialog();
            });
    }
}















