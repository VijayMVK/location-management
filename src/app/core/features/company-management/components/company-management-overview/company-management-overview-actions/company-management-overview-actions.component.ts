import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {CompanyManagementOverviewDataService} from '../../../services/company-management-overview-data.service';
import {CompanyManagementOverviewService} from '../../../services/company-management-overview.service';
import {ParsingInProgressService} from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { COMPANY_CAROUSEL_ITEMS } from 'app/core/features/company-management/costants/company-carousel-items.constants';
import { SelectionService } from 'app/shared/services/selection.service';
import { MatTooltip } from '@angular/material/tooltip';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatMenuTrigger, MatMenu, MatMenuItem } from '@angular/material/menu';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { CompanyHiddenForRolesDirective } from '../../../directives/company-hidden-for-roles.directive';

@Component({
    selector: 'jhi-company-management-overview-actions',
    templateUrl: './company-management-overview-actions.component.html',
    styleUrls: ['../../../company-management.scss'],
    standalone: true,
    imports: [MatTooltip, MatButton, RouterLink, FaIconComponent, MatMenuTrigger, MatMenu, MatMenuItem, CompanyHiddenForRolesDirective]
})
export class CompanyManagementOverviewActionsComponent implements OnInit {
    private readonly companyManagementOverviewDataService = inject(CompanyManagementOverviewDataService);
    private readonly companyManagementOverviewService = inject(CompanyManagementOverviewService);
    private readonly parsingInProgressService = inject(ParsingInProgressService);

    USER_ROLE_TYPES = USER_ROLE_TYPES;
    selectionService = inject(SelectionService);
    private readonly destroyRef = inject(DestroyRef);

    exportStandardView = 'exportStandardView';
    exportDetailedView = 'exportDetailedView';

    gridHasRows: boolean;
    exportParams: any;

    ngOnInit() {
        this.listenToExportParamsChange();
    }

    listenToExportParamsChange() {
        this.companyManagementOverviewDataService
            .getTableData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.exportParams = resp.exportParams;
                this.gridHasRows = resp.gridHasRows;
            });
    }

    exportExcel(exportMethod: string): void {
        this.parsingInProgressService.openParsingInProgressDialog(COMPANY_CAROUSEL_ITEMS);
        const exportParams = this.exportParams;
        if (this.selectionService?.selectedIds) {
            exportParams.ids = this.selectionService.selectedIds;
        }
        this.companyManagementOverviewService[exportMethod](exportParams).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            const blob = new Blob([resp.body], { type: 'octet/stream' });
            const filename = resp.headers.get('filename');
            const downloadFile = fileSaver.saveAs(blob, filename);
            window.open(downloadFile, '_self');
            this.parsingInProgressService.closeParsingInProgressDialog();
        });
    }
}
