import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { OperationsService } from '../../services/operations.service';
import { OperationsDataService } from '../../services/operations-data.service';
import { CONFIGURATION_CAROUSEL_ITEMS } from 'app/core/features/configuration/shared/constants/configuration-carousel-items.constants';
import { SelectionService } from 'app/shared/services/selection.service';
import { MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatMenuTrigger, MatMenu, MatMenuItem } from '@angular/material/menu';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ConfigurationHiddenForRolesDirective } from 'app/core/features/configuration/shared/directives/configuration-hidden-for-roles.directive';

@Component({
    selector: 'jhi-operations-actions',
    templateUrl: './operations-actions.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [MatButton, MatTooltip, RouterLink, FaIconComponent, MatMenuTrigger, MatMenu, MatMenuItem, ConfigurationHiddenForRolesDirective]
})
export class OperationsActionsComponent implements OnInit {
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    private readonly operationsService = inject(OperationsService);
    private readonly operationsDataService = inject(OperationsDataService);

    selectionService = inject(SelectionService);
    private readonly destroyRef = inject(DestroyRef);

    exportParams: any;
    gridHasRows: boolean;
    LM_CONFIGURATION_GUEST = USER_ROLE_TYPES.LM_CONFIGURATION_GUEST;

    ngOnInit() {
        this.listenToExportParamsChange();
    }

    listenToExportParamsChange() {
        this.operationsDataService
            .getTableData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.exportParams = resp.exportParams;
                this.gridHasRows = resp.gridHasRows;
            });
    }

    exportExcelOperations(): void {
        this.parsingInProgressService.openParsingInProgressDialog(CONFIGURATION_CAROUSEL_ITEMS);
        const exportParams = this.exportParams;
        if (this.selectionService?.selectedIds) {
            exportParams.ids = this.selectionService.selectedIds;
        }
        this.operationsService
            .exportExcelOperations(exportParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                const blob = new Blob([resp.body], { type: 'octet/stream' });
                const filename = resp.headers.get('filename');
                const downloadFile = fileSaver.saveAs(blob, filename);
                window.open(downloadFile, '_self');
                this.parsingInProgressService.closeParsingInProgressDialog();
            });
    }

    exportExcelOperationsTransitLocations(): void {
        this.parsingInProgressService.openParsingInProgressDialog(CONFIGURATION_CAROUSEL_ITEMS);
        const exportParams = this.exportParams;
        if (this.selectionService?.selectedIds) {
            exportParams.ids = this.selectionService.selectedIds;
        }
        this.operationsService
            .exportExcelOperationsTransitLocations(exportParams)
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















