import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { OrganicGrowthOverviewDataService } from '../../services/organic-growth-overview-data.service';
import { OrganicGrowthOverviewService } from '../../services/organic-growth-overview.service';
import { IOrganicGrowthFilterType } from 'app/core/features/organic-growth/models/organic-growth-filter-type.model';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { IOrganicGrowthPeriod } from 'app/core/features/organic-growth/models/organic-growth.model';
import { IRequestParameter } from 'app/shared/models/organic-growth-general-info.model';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { HttpErrorResponse } from '@angular/common/http';
import { AlertService } from 'app/core/services/alert.service';
import { REPORT_DOWNLOAD_ERROR_MESSAGE } from 'app/shared/constants/location-management-messages.constants';
import { OrganicGrowthUtilsService } from '../../services/organic-growth-utils.service';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ORGANIC_GROWTH_CAROUSEL_ITEMS } from 'app/core/features/organic-growth/constants/organic-growth-carousel-items.constants';
import { SelectionService } from 'app/shared/services/selection.service';
import { MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatFormField } from '@angular/material/form-field';
import { MatSelect } from '@angular/material/select';
import { MatOption } from '@angular/material/core';
import { PeriodPipe } from 'app/core/features/organic-growth/pipes/organic-growth-period.pipe';

@Component({
    selector: 'jhi-organic-growth-overview-actions',
    templateUrl: './organic-growth-overview-actions.component.html',
    styleUrls: ['../../organic-growth.scss'],
    standalone: true,
    imports: [MatButton, MatTooltip, FaIconComponent, MatFormField, MatSelect, FormsModule, ReactiveFormsModule, MatOption, PeriodPipe]
})
export class OrganicGrowthOverviewActionsComponent implements OnInit {
    private readonly organicGrowthOverviewDataService = inject(OrganicGrowthOverviewDataService);
    private readonly alertService = inject(AlertService);
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    private readonly organicGrowthOverviewService = inject(OrganicGrowthOverviewService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    private readonly organicGrowthUtilsService = inject(OrganicGrowthUtilsService);

    selectedPeriodControl: FormControl;
    filterTypeControl: FormControl;
    periods: IOrganicGrowthPeriod[] = [];
    filterTypes: IOrganicGrowthFilterType[];
    defaultOptionName = 'All Locations';
    requestParam: IRequestParameter = <IRequestParameter>{};

    selectionService = inject(SelectionService);
    private readonly destroyRef = inject(DestroyRef);

    ngOnInit() {
        this.instantiateControls();
        this.listenToPeriodChanges();
        this.listenToFilterTypeChanges();
        this.listenToExportParamsChange();
        this.listenToPeriodRefreshChanges();
        this.getOGPeriods();
        this.getFilterTypeOptions();
    }

    private instantiateControls(): void {
        this.filterTypeControl = new FormControl();
        this.selectedPeriodControl = new FormControl();
    }

    private listenToFilterTypeChanges(): void {
        this.filterTypeControl.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((resp: number) => {
            this.organicGrowthOverviewDataService.setCurrentFilterType(resp);
        });
    }

    private listenToPeriodChanges(): void {
        this.selectedPeriodControl.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((resp: IOrganicGrowthPeriod) => {
            this.selectionService.clearSelections();
            this.organicGrowthOverviewDataService.setCurrentPeriod(resp);
        });
    }

    listenToPeriodRefreshChanges(): void {
        this.organicGrowthOverviewDataService
            .getRefreshedPeriod()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(periodId => {
                this.getOGPeriods(periodId);
            });
    }

    listenToExportParamsChange() {
        this.organicGrowthOverviewDataService
            .getTableData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.requestParam = resp ?? <IRequestParameter>{};
            });
    }

    exportExcel(): void {
        this.parsingInProgressService.openParsingInProgressDialog(ORGANIC_GROWTH_CAROUSEL_ITEMS);
        const exportParams: IRequestParameter = this.requestParam.exportParams;
        let ids;
        if (this.selectionService?.selectedIds) {
            ids = this.selectionService.selectedIds;
        }

        this.organicGrowthOverviewService
            .exportExcel(exportParams, ids)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    const blob = new Blob([resp.body], { type: 'octet/stream' });
                    const filename = resp.headers.get('filename');
                    fileSaver.saveAs(blob, filename);
                    this.parsingInProgressService.closeParsingInProgressDialog();
                },
                error: (error: HttpErrorResponse) => {
                    this.parsingInProgressService.closeParsingInProgressDialog();
                    error?.error?.text()
                        .then((text: string) => this.displayAlertByReaderText(text))
                        .catch((err) => {
                            console.error(err);
                            this.alertService.error(REPORT_DOWNLOAD_ERROR_MESSAGE, null, null);
                        });
                }
            });
    }

    displayAlertByReaderText(errText: string): void {
        this.alertService.error(errText ?? REPORT_DOWNLOAD_ERROR_MESSAGE, null, null);
    }

    private getFilterTypeOptions(): void {
        this.organicGrowthOverviewService
            .getFilterTypes()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.filterTypes = resp.body;
                const defaultValue = resp.body.find(filter => filter.name === this.defaultOptionName).id;
                this.filterTypeControl.setValue(defaultValue);
            });
    }

    private getOGPeriods(periodId?: number) {
        this.periods = [];
        this.organicGrowthOverviewService
            .getPeriods()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.periods = this.organicGrowthUtilsService.sortPeriods(resp);
                this.setDefaultPeriod(periodId);
            });
    }

    private setDefaultPeriod(periodId?: number) {
        const selectedPeriod = this.organicGrowthUtilsService.getDefaultPeriod(this.periods, periodId);
        this.selectedPeriodControl.setValue(selectedPeriod);
    }
}