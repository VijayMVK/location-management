import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {ParsingInProgressService} from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BackOfficeService } from '../../services/back-office.service';
import { BackOfficeDataService } from '../../services/back-office-data.service';
import { CONFIGURATION_CAROUSEL_ITEMS } from 'app/core/features/configuration/shared/constants/configuration-carousel-items.constants';
import { MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ConfigurationHiddenForRolesDirective } from 'app/core/features/configuration/shared/directives/configuration-hidden-for-roles.directive';

@Component({
    selector: 'jhi-back-office-actions',
    templateUrl: './back-office-actions.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [MatButton, MatTooltip, RouterLink, FaIconComponent, ConfigurationHiddenForRolesDirective]
})
export class BackOfficeActionsComponent implements OnInit {
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    private readonly backOfficeService = inject(BackOfficeService);
    private readonly backOfficeDataService = inject(BackOfficeDataService);

    private readonly destroyRef = inject(DestroyRef);

    exportParams: any;
    gridHasRows: boolean;
    LM_CONFIGURATION_GUEST = USER_ROLE_TYPES.LM_CONFIGURATION_GUEST;

    ngOnInit() {
        this.listenToExportParamsChange();
    }

    listenToExportParamsChange() {
        this.backOfficeDataService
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
        this.backOfficeService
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















