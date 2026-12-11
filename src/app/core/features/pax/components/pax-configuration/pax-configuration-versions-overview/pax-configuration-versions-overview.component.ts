import { AsyncPipe, DatePipe, NgClass, NgStyle } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, EnvironmentInjector, EventEmitter, inject, Input, OnInit, Output, ViewChild, ViewContainerRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatTooltip } from '@angular/material/tooltip';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { PaxPermissionsService } from 'app/core/features/pax/services/pax-permissions.service';
import { HelperService } from 'app/core/services/helper.service';
import { DiscardChangesDialogComponent } from 'app/shared/components/discard-changes-dialog/discard-changes-dialog.component';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { PAX_CONFIGURATION_VERSIONS_OVERVIEW_COLUMNS } from 'app/shared/constants/pax-configuration-versions-overview-table.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { IPaxConfigurationSelection } from 'app/shared/models/pax-configuration-selection.model';
import { IVersion } from 'app/shared/models/version.model';
import { PaxScrollbarPipe } from 'app/shared/pipes/pax-scrollbar.pipe';
import { LazyLoadEvent, PrimeTemplate } from 'primeng/api';
import { Table, TableModule } from 'primeng/table';
import { BehaviorSubject } from 'rxjs';
import { blurActiveElement } from 'app/shared/utils/focus.util';
import { PaxConfigurationService } from '../../../services/pax-configuration.service';

@Component({
    selector: 'jhi-versions-overview',
    templateUrl: './pax-configuration-versions-overview.component.html',
    styleUrls: ['../../../pax-management.scss'],
    standalone: true,
    imports: [TableModule, PrimeTemplate, NgStyle, NgClass, MatTooltip, MatButton, FaIconComponent, AsyncPipe, DatePipe, PaxScrollbarPipe]
})
export class PaxConfigurationVersionsOverviewComponent implements OnInit {
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    helperService = inject(HelperService);
    cdr = inject(ChangeDetectorRef);
    paxConfigService = inject(PaxConfigurationService);
    paxPermissionsService = inject(PaxPermissionsService);
    dialog = inject(MatDialog);
    private readonly viewContainerRef = inject(ViewContainerRef);
    private readonly environmentInjector = inject(EnvironmentInjector);

    @ViewChild('versionsTable') versionsTable: Table;
    private readonly destroyRef = inject(DestroyRef);

    @Input() set paxConfiguration(config: IPaxConfigurationSelection) {
        this.configuration = config;
        delete this.selectedVersion;
        this.checkForVersions();
    }

    @Output() versionSelected = new EventEmitter<IVersion>();
    @Output() previousVersionDetected = new EventEmitter<IVersion>();

    configuration: IPaxConfigurationSelection;
    tableColumns = PAX_CONFIGURATION_VERSIONS_OVERVIEW_COLUMNS;
    rowsPerPage = ITEMS_PER_PAGE;
    rows: IVersion[] = [];
    lazyLoadEvent: LazyLoadEvent;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    selectedVersion: IVersion;
    requestParams: any;
    hasVersions: boolean;
    wasFetched: boolean;
    isEditorOpen: boolean;
    dialogWidth = '500px';
    isPaxContributorOrSupervisor: boolean;
    loading$ = new BehaviorSubject<boolean>(false);

    ngOnInit() {
        this.isPaxContributorOrSupervisor = this.getPaxContributorOrSupervisor();
    }

    checkForVersions(): void {
        const params: any = {
            subregionId: this.configuration.subregion.id,
            countryId: this.configuration.country.id,
            ...(this.configuration?.company ? { companyId: this.configuration?.company?.id } : {}),
            ...(this.configuration?.operation ? { operationId: this.configuration?.operation?.id } : {})
        };

        this.paxConfigService.checkForVersions(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.hasVersions = resp;
            this.wasFetched = true;
        });
    }

    lazyLoad($event: LazyLoadEvent): void {
        this.lazyLoadEvent = $event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populateVersionsTable();
    }

    getRequestParams(event: LazyLoadEvent): void {
        const params: any = {
            subregionId: this.configuration.subregion.id,
            countryId: this.configuration.country.id,
            ...(this.configuration?.company ? { companyId: this.configuration?.company?.id } : {}),
            ...(this.configuration?.operation ? { operationId: this.configuration?.operation?.id } : {}),
            page: event.first / event.rows,
            size: event.rows
        };

        if (!event.sortField) {
            event.sortOrder = -1;
        }
        params.sort = this.helperService.sort(event.sortField, event.sortOrder, 'id');

        return params;
    }

    private populateVersionsTable() {
        queueMicrotask(() => this.loading$.next(true));
        this.paxConfigService
            .getVersions(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
            {
                next: resp => {
                    this.rows = resp.body['content'];
                    this.totalRecords = resp.body['totalElements'];
                    this.firstRecord = this.versionsTable.first + 1;
                    this.lastRecord = this.firstRecord + this.rows.length - 1;
                    this.loading$.next(false);
                    this.helperService.detectChanges(this.cdr);
                },
                error: () => {this.loading$.next(false);}
            }
        );
    }

    endDateIsMissing(): boolean {
        return this.selectedVersion && !this.selectedVersion.endDate;
    }

    conditionallySelectVersion(version: IVersion): void {
        this.endDateIsMissing() && this.isPaxContributorOrSupervisor ? this.triggerDiscardDialog(version) : this.selectVersion(version);
    }

    getPaxContributorOrSupervisor(): boolean {
        const mostPermissiveRole = this.paxPermissionsService.getMostPermissiveRoleAvailable();
        return [USER_ROLE_TYPES.PAX_CONTRIBUTOR, USER_ROLE_TYPES.PAX_SUPERVISOR].includes(mostPermissiveRole.value);
    }

    triggerDiscardDialog(version: IVersion): void {
        blurActiveElement();
        this.dialog
            .open(DiscardChangesDialogComponent, {
                width: this.dialogWidth,
                autoFocus: false,
                restoreFocus: false,
                viewContainerRef: this.viewContainerRef,
                injector: this.environmentInjector
            })
            .afterClosed()
            .subscribe(resp => {
                if (resp) {
                    this.selectVersion(version);
                }
            });
    }

    selectVersion(version: IVersion): void {
        this.selectedVersion = version;
        this.versionSelected.emit(this.selectedVersion);

        const previousVersion = this.getPreviousVersion(version);
        this.previousVersionDetected.emit(previousVersion);
    }

    getPreviousVersion(version: IVersion): IVersion {
        const indexForPrevious = this.rows.findIndex(v => v.id === version.id) + 1;
        const previousVersion = this.rows[indexForPrevious];
        return previousVersion;
    }

    addFirstVersion(): void {
        this.isEditorOpen = true;
        this.versionSelected.emit({});
    }

    rowTrackById = (item: any) => item.id;
}
