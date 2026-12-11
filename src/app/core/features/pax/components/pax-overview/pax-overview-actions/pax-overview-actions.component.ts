import { DatePipe, NgClass } from '@angular/common';
import { Component, DestroyRef, EnvironmentInjector, EventEmitter, inject, Input, OnInit, Output, ViewContainerRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PAX_FULL_EXPORT_TOOLTIP, PAX_SUMMARY_EXPORT_TOOLTIP } from 'app/shared/constants/location-management-messages.constants';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { PaxOverviewService } from '../../../services/pax-overview.service';
import { PaxDataUploadIndicatorDialogComponent } from './pax-data-upload-indicator-dialog/pax-data-upload-indicator-dialog.component';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import * as fileSaver from 'file-saver';
import { _uniqBy } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { PAX_CAROUSEL_ITEMS } from 'app/shared/constants/pax-carousel-items.constants';
import { PaxPermissionsService } from '../../../services/pax-permissions.service';
import { PaxOverviewParamsService } from '../../../services/pax-overview-params.service';
import { MatTooltip } from '@angular/material/tooltip';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatMenuTrigger, MatMenu, MatMenuItem } from '@angular/material/menu';
import { blurActiveElement } from 'app/shared/utils/focus.util';
import { PAX_BY_DESTINATION_BY_TERMINAL } from 'app/shared/constants/pax-data-type-options.constants';

@Component({
    selector: 'jhi-overview-actions',
    templateUrl: './pax-overview-actions.component.html',
    styleUrls: ['../../../pax-management.scss'],
    standalone: true,
    imports: [NgClass, MatTooltip, MatButton, FaIconComponent, MatMenuTrigger, MatMenu, MatMenuItem]
})
export class PaxOverviewActionsComponent implements OnInit{
    private readonly paxOverviewService = inject(PaxOverviewService);
    dialog = inject(MatDialog);
    private readonly viewContainerRef = inject(ViewContainerRef);
    private readonly environmentInjector = inject(EnvironmentInjector);
    datePipe = inject(DatePipe);
    paxOverviewParamsService = inject(PaxOverviewParamsService);
    private readonly paxPermissionsService = inject(PaxPermissionsService);
    private readonly parsingInProgressService = inject(ParsingInProgressService);

    private readonly destroyRef = inject(DestroyRef);
    
    @Input() configuration: IPaxOverviewSelection;
    @Input() paxDataType: any;
    @Input() period: IPaxPeriod;
    @Input() granularity;
    @Output() gridRefreshed: EventEmitter<void> = new EventEmitter();

    dialogWidth = '900px';
    canExportByMainShop: boolean;
    hasUploadAccess: boolean;
    PAX_SUMMARY_EXPORT_TOOLTIP = PAX_SUMMARY_EXPORT_TOOLTIP;
    PAX_FULL_EXPORT_TOOLTIP = PAX_FULL_EXPORT_TOOLTIP;

    ngOnInit() {
        this.canExportByMainShop = this.paxOverviewParamsService.shouldExportByMainShop(this.paxDataType);
        this.hasUploadAccess = this.isUploadDisplayed();
    }

    isUploadDisplayed(): boolean {
        const mostPermissiveRole = this.paxPermissionsService.getMostPermissiveRoleAvailable();
        const canUpload = !PaxOverviewParamsService.getIsPaxByDestinationByTerminalParam(this.paxDataType);
        return canUpload && [USER_ROLE_TYPES.PAX_CONTRIBUTOR, USER_ROLE_TYPES.PAX_SUPERVISOR].includes(mostPermissiveRole.value);
    }

    openUploadDialog(): void {
        blurActiveElement();
        this.dialog
            .open(PaxDataUploadIndicatorDialogComponent, {
                data: {
                    configuration: this.configuration,
                    paxDataType: this.paxDataType,
                    dataGranularity: this.granularity
                },
                panelClass: 'update-dialog-panel',
                width: this.dialogWidth,
                autoFocus: false,
                restoreFocus: false,
                disableClose: true,
                viewContainerRef: this.viewContainerRef,
                injector: this.environmentInjector
            })
            .afterClosed()
            .subscribe(atLeastOneSuccessfulFile => {
                if (atLeastOneSuccessfulFile) {
                    this.gridRefreshed.emit();
                }
            });
    }

    exportExcel(isMainShop: boolean): void {
        const params = {
            isMainShop,
            subregionIds: this.configuration.subregions.map(subregion => subregion.id),
            countryIds: _uniqBy(this.configuration.countries, 'id').map(c => c.id),
            companyIds: this.configuration.companies.map(comp => comp.id),
            period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
            isTerminalShop: this.paxOverviewParamsService.getIsPaxByTerminalParam(this.paxDataType),
            isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity),
            isDestinationByTerminal: this.paxDataType?.value === PAX_BY_DESTINATION_BY_TERMINAL.value
        };

        this.parsingInProgressService.openParsingInProgressDialog(PAX_CAROUSEL_ITEMS);
        this.paxOverviewService.exportExcel(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            const blob = new Blob([resp.body], { type: 'octet/stream' });
            const filename = resp.headers.get('filename');
            const downloadFile = fileSaver.saveAs(blob, filename);
            window.open(downloadFile, '_self');
            this.parsingInProgressService.closeParsingInProgressDialog();
        });
    }
}
