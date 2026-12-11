import { Component, DestroyRef, EnvironmentInjector, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { LocationBrandDataService } from 'app/core/features/configuration/location-brands/services/location-brand-data.service';
import { LocationBrandService } from 'app/core/features/configuration/location-brands/services/location-brand.service';
import { blurActiveElement } from 'app/shared/utils/focus.util';
import { AlertService } from 'app/core/services/alert.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { CONFIGURATION_CAROUSEL_ITEMS } from 'app/core/features/configuration/shared/constants/configuration-carousel-items.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ConfigurationHiddenForRolesDirective } from 'app/core/features/configuration/shared/directives/configuration-hidden-for-roles.directive';
import { ILocationBrandTableData } from 'app/core/features/configuration/location-brands/models/location-brand-association.model';
import { SelectionService } from 'app/shared/services/selection.service';
import * as fileSaver from 'file-saver';
import { LocationBrandAddEditDialogComponent } from '../location-brand-add-edit-dialog/location-brand-add-edit-dialog.component';

@Component({
    selector: 'jhi-location-brand-actions',
    standalone: true,
    imports: [MatButtonModule, MatTooltipModule, FontAwesomeModule, ConfigurationHiddenForRolesDirective],
    templateUrl: './location-brand-actions.component.html',
    styleUrl: './location-brand-actions.component.scss'
})
export class LocationBrandActionsComponent {
    private readonly selectionService = inject(SelectionService);
    private readonly locationBrandDataService = inject(LocationBrandDataService);
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    private readonly locationBrandService = inject(LocationBrandService);
    private readonly alertService = inject(AlertService);
    private readonly dialog = inject(MatDialog);
    private readonly environmentInjector = inject(EnvironmentInjector);
    private readonly DIALOG_WIDTH = '600px';

    private readonly destroyRef = inject(DestroyRef);

    exportParams: ILocationBrandTableData;
    gridHasRows: boolean;

    LM_CONFIGURATION_GUEST = USER_ROLE_TYPES.LM_CONFIGURATION_GUEST;

    constructor() {
        this.listenToTableDataChanges();
    }

    private listenToTableDataChanges(): void {
        this.locationBrandDataService
            .getTableData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.exportParams = resp.exportParams;
                this.gridHasRows = resp.gridHasRows;
            });
    }

    exportExcel(): void {
        const requestParams: ILocationBrandTableData = this.exportParams;
        if (this.selectionService?.selectedIds?.length) {
            requestParams.ids = this.selectionService.selectedIds;
        }
        this.parsingInProgressService.openParsingInProgressDialog(CONFIGURATION_CAROUSEL_ITEMS);
        this.locationBrandService
            .exportExcel(requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
                {
                    next: (resp) => {
                        const filename = resp.headers.get('filename');
                        fileSaver.saveAs(resp.body, filename);
                        this.parsingInProgressService.closeParsingInProgressDialog();

                    },
                    error: () => {
                        this.parsingInProgressService.closeParsingInProgressDialog();
                        this.onError();
                    }
                }
            );
    }

    private onError(): void {
        this.alertService.error('Download could not be performed. Please try again later.');
    }

    openAddEditDialog(): void {
        blurActiveElement();
        this.dialog.open(LocationBrandAddEditDialogComponent, {
            width: this.DIALOG_WIDTH,
            autoFocus: false,
            restoreFocus: false,
            injector: this.environmentInjector,
        });
    }
}

