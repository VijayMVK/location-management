import { Component, DestroyRef, EnvironmentInjector, inject, Input, OnInit, ViewContainerRef } from '@angular/core';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatDatepicker, MatDatepickerInput, MatDatepickerToggle } from '@angular/material/datepicker';
import { MatDialog } from '@angular/material/dialog';
import { MONTH_YEAR_FORMAT } from 'app/shared/constants/datepicker-formats.constants';
import { LocationSizeOverviewDataService } from 'app/core/features/location-size/services/location-size-overview-data.service';
import { LocationSizeOverviewService } from 'app/core/features/location-size/services/location-size-overview.service';
import { LocationSizeOverviewMassUpdateDialogComponent } from '../location-size-overview-mass-update-dialog/location-size-overview-mass-update-dialog.component';
import { LocationSizeIncludePaxDialogComponent } from './location-size-include-pax-dialog/location-size-include-pax-dialog.component';
import { LocationSizeSpecificFiltersService } from 'app/core/features/location-size/services/location-size-specific-filters.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import {
    LOCATION_SIZE_DETAILED_VIEW_TOOLTIP,
    LOCATION_SIZE_FILTERED_VIEW_TOOLTIP
} from 'app/shared/constants/location-management-messages.constants';
import { Router } from '@angular/router';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { DayjsDateAdapter, MAT_DAYJS_DATE_ADAPTER_OPTIONS } from 'app/core/components/dayjs-date-adapter/dayjs-date-adapter';
import { LocationSizeDataMappingService } from 'app/core/features/location-size/services/location-size-data-mapping.service';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AlertService } from 'app/core/services/alert.service';
import { LOCATION_SIZE_CAROUSEL_ITEMS } from 'app/shared/constants/location-size-carousel-items.constants';
import { LOCATION_SIZE_ALL_COLS } from 'app/shared/constants/location-size-overview-table.constants';
import { SelectionService } from 'app/shared/services/selection.service';
import { MatTooltip } from '@angular/material/tooltip';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatMenuTrigger, MatMenu, MatMenuItem } from '@angular/material/menu';
import { MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { SizeHiddenForRolesDirective } from '../../directives/size-hidden-for-roles.directive';
import { blurActiveElement, blurActiveElementDeferred } from 'app/shared/utils/focus.util';
import { AccountService } from 'app/core/services/account.service';
import { PaxPermissionsService } from 'app/core/features/pax/services/pax-permissions.service';

@Component({
    selector: 'jhi-location-size-overview-actions',
    templateUrl: './location-size-overview-actions.component.html',
    styleUrls: ['./../../location-size.scss'],
    providers: [
        {
            provide: DateAdapter,
            useClass: DayjsDateAdapter,
            deps: [MAT_DATE_LOCALE, MAT_DAYJS_DATE_ADAPTER_OPTIONS]
        },
        { provide: MAT_DATE_FORMATS, useValue: MONTH_YEAR_FORMAT }
    ],
    standalone: true,
    imports: [MatTooltip, MatButton, FaIconComponent, SizeHiddenForRolesDirective, MatMenuTrigger, MatMenu, MatMenuItem, MatFormField, MatLabel, MatInput, MatDatepickerInput, FormsModule, MatDatepickerToggle, MatSuffix, MatDatepicker]
})
export class LocationSizeOverviewActionsComponent implements OnInit {
    locationSizeOverviewDataService = inject(LocationSizeOverviewDataService);
    locationSizeSpecificFiltersService = inject(LocationSizeSpecificFiltersService);
    locationSizeOverviewService = inject(LocationSizeOverviewService);
    private readonly locationSizeDataMappingService = inject(LocationSizeDataMappingService);
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    private readonly accountService = inject(AccountService);
    private readonly alertService = inject(AlertService);
    dialog = inject(MatDialog);
    private readonly router = inject(Router);
    private readonly viewContainerRef = inject(ViewContainerRef);
    private readonly environmentInjector = inject(EnvironmentInjector);

    @Input() unitOfMeasure: string;

    selectionService = inject(SelectionService);
    private readonly destroyRef = inject(DestroyRef);

    LOCATION_SIZE_FILTERED_VIEW_TOOLTIP = LOCATION_SIZE_FILTERED_VIEW_TOOLTIP;
    LOCATION_SIZE_DETAILED_VIEW_TOOLTIP = LOCATION_SIZE_DETAILED_VIEW_TOOLTIP;
    USER_ROLE_TYPES = USER_ROLE_TYPES;
    selectedPeriod: Date;
    gridHasRows: boolean;
    exportParams: any;
    dialogWidth = '700px';
    paxIncludedDialogWidth = '500px';
    showInactive: boolean;

    constructor() {
        this.extractCurrentNavigation();
    }

    private extractCurrentNavigation(): void {
        const currentNavigation = this.router.getCurrentNavigation();
        if (currentNavigation?.extras?.state) {
            const state = this.router.getCurrentNavigation().extras.state;
            this.selectedPeriod = this.locationSizeDataMappingService.getLastDayOfCurrentMonth(state.period);
        }
    }

    ngOnInit() {
        this.listenToExportParamsChange();
        this.setSelectedPeriod();
    }

    listenToExportParamsChange() {
        this.locationSizeOverviewDataService
            .getExportDataSubject()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.exportParams = resp.exportParams;
                this.gridHasRows = resp.gridHasRows;
                this.showInactive = resp.showInactive;
            });
    }

    setSelectedPeriod() {
        if (this.selectedPeriod) {
            return;
        }
        this.selectedPeriod = this.locationSizeDataMappingService.getLastDayOfCurrentMonth(new Date());
    }

    exportExcel(filtersEnabled: boolean): void {
        const requestParams = this.exportParams;

        requestParams.filtersEnabled = filtersEnabled;
        requestParams.uom = this.unitOfMeasure;
        const displayPaxDialog = !!PaxPermissionsService.getMostPermissiveRoleAvailableBy(this.accountService);
        if (!this.showInactive) {
            requestParams.specificFilters = this.locationSizeSpecificFiltersService.addSpecificFilters();
        }
        if (this.selectionService?.selectedIds) {
            requestParams.ids = this.selectionService.selectedIds;
        }

        if (displayPaxDialog) {
            blurActiveElementDeferred(() => {
                this.dialog
                    .open(LocationSizeIncludePaxDialogComponent, {
                        width: this.paxIncludedDialogWidth,
                        autoFocus: false,
                        restoreFocus: false
                    })
                    .afterClosed()
                    .subscribe(resp => {
                        if (resp !== undefined) {
                            requestParams.paxIncluded = resp;
                            this.parsingInProgressService.openParsingInProgressDialog(LOCATION_SIZE_CAROUSEL_ITEMS);
                            this.launchExport(requestParams, fileSaver);
                        }
                    });
            });
        } else {
            this.parsingInProgressService.openParsingInProgressDialog(LOCATION_SIZE_CAROUSEL_ITEMS);
            this.launchExport(requestParams, fileSaver);
        }
    }

    private launchExport(requestParams: any, fileSaver: any) {
        if (!requestParams?.filtersEnabled) {
            const filterFields = LOCATION_SIZE_ALL_COLS?.map(col => col.filterField)?.filter(Boolean);

            for (const key of Object.keys(requestParams)) {
                if (key?.toLowerCase()?.includes('ids') || filterFields?.includes(key)) {
                    delete requestParams[key];
                }
            }
        }

        this.locationSizeOverviewService.exportExcel(requestParams).subscribe(resp => {
            const blob = new Blob([resp.body], { type: 'octet/stream' });
            const filename = resp.headers.get('filename');
            const downloadFile = fileSaver.saveAs(blob, filename);
            window.open(downloadFile, '_self');
            this.parsingInProgressService.closeParsingInProgressDialog();
        });
    }

    updateModel(eventValue, datepicker: MatDatepicker<Date>) {
        this.selectedPeriod = this.locationSizeDataMappingService.getLastDayOfCurrentMonth(eventValue?.$d);
        datepicker.close();
        this.locationSizeOverviewDataService.setSelectedPeriod(this.selectedPeriod);
    }

    openMassUpdateDialog(): void {
        blurActiveElement();
        this.dialog.open(LocationSizeOverviewMassUpdateDialogComponent, {
            panelClass: 'update-dialog-panel',
            width: this.dialogWidth,
            disableClose: true,
            data: { unitOfMeasure: this.unitOfMeasure },
            autoFocus: false,
            restoreFocus: false,
            viewContainerRef: this.viewContainerRef,
            injector: this.environmentInjector
        }).afterClosed().subscribe(() => {
            this.alertService.clear();
        });
        this.alertService.clear();
    }
}
