import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { CountriesDataService } from '../../services/countries-data.service';
import { CountriesService } from '../../services/countries.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CONFIGURATION_CAROUSEL_ITEMS } from 'app/core/features/configuration/shared/constants/configuration-carousel-items.constants';
import { SelectionService } from 'app/shared/services/selection.service';
import { MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ConfigurationHiddenForRolesDirective } from 'app/core/features/configuration/shared/directives/configuration-hidden-for-roles.directive';

@Component({
    selector: 'jhi-countries-actions',
    templateUrl: './countries-actions.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [MatButton, MatTooltip, RouterLink, FaIconComponent, ConfigurationHiddenForRolesDirective]
})
export class CountriesActionsComponent implements OnInit {
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    private readonly countriesService = inject(CountriesService);
    private readonly countriesDataService = inject(CountriesDataService);

    selectionService = inject(SelectionService);
    private readonly destroyRef = inject(DestroyRef);
    
    exportParams: any;
    gridHasRows: boolean;
    LM_CONFIGURATION_GUEST = USER_ROLE_TYPES.LM_CONFIGURATION_GUEST;

    ngOnInit() {
        this.listenToExportParamsChange();
    }

    listenToExportParamsChange() {
        this.countriesDataService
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
        this.countriesService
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















