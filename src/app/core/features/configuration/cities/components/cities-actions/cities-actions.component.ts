import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CitiesDataService } from '../../services/cities-data.service';
import { CitiesService } from '../../services/cities.service';
import { CONFIGURATION_CAROUSEL_ITEMS } from 'app/core/features/configuration/shared/constants/configuration-carousel-items.constants';
import { CitiesLockService } from 'app/core/features/configuration/cities/services/cities-lock.service';
import { SelectionService } from 'app/shared/services/selection.service';
import { MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ConfigurationHiddenForRolesDirective } from 'app/core/features/configuration/shared/directives/configuration-hidden-for-roles.directive';

@Component({
    selector: 'jhi-cities-actions',
    templateUrl: './cities-actions.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [MatButton, MatTooltip, FaIconComponent, ConfigurationHiddenForRolesDirective]
})
export class CitiesActionsComponent implements OnInit {
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    private readonly citiesDataService = inject(CitiesDataService);
    private readonly citiesLockService = inject(CitiesLockService);
    private readonly citiesService = inject(CitiesService);

    selectionService = inject(SelectionService);
    private readonly destroyRef = inject(DestroyRef);

    exportParams: any;
    gridHasRows: boolean;
    LM_CONFIGURATION_GUEST = USER_ROLE_TYPES.LM_CONFIGURATION_GUEST;

    ngOnInit() {
        this.listenToExportParamsChange();
    }

    openAddEditDialog() {
        this.citiesLockService.openAddEditDialog();
    }

    listenToExportParamsChange() {
        this.citiesDataService
            .getTableData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.exportParams = resp.exportParams;
                this.gridHasRows = resp.gridHasRows;
            });
    }

    exportExcel(): void {
        const requestParams = this.exportParams;
        if (this.selectionService?.selectedIds) {
            requestParams.ids = this.selectionService.selectedIds;
        }
        this.parsingInProgressService.openParsingInProgressDialog(CONFIGURATION_CAROUSEL_ITEMS);
        this.citiesService
            .exportExcel(requestParams)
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















