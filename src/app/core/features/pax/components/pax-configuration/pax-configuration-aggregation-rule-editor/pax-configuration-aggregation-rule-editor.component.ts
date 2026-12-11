import { ChangeDetectorRef, Component, DestroyRef, ElementRef, EnvironmentInjector, EventEmitter, HostListener, inject, Input, OnInit, Output, ViewChild, ViewContainerRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ILocationGeneralInfo } from 'app/shared/models/location-general-info.model';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { PAX_AGGREGATION_OPTIONS } from 'app/shared/constants/pax-aggregation-options.constants';
import { IPaxConfigurationSelection } from 'app/shared/models/pax-configuration-selection.model';
import { PaxPermissionsService } from 'app/core/features/pax/services/pax-permissions.service';
import { IRuleAggregation } from 'app/shared/models/rule-aggregation.model';
import { IVersion } from 'app/shared/models/version.model';
import { BINARY_OPTIONS } from 'app/shared/constants/binary-options.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import {IGridColumn} from 'app/shared/models/grid-column.model';
import { HelperService } from 'app/core/services/helper.service';
import { LazyLoadEvent, PrimeTemplate } from 'primeng/api';
import { Table, TableModule } from 'primeng/table';
import { BehaviorSubject, fromEvent } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { PaxConfigurationService } from '../../../services/pax-configuration.service';
import { AGGREGATION_TABLE_ALL_COLUMNS } from 'app/shared/constants/pax-configuration-aggregation-rule.table.constants';
import { PaxConfigurationMainStoreSelectionDialogComponent } from './pax-configuration-main-store-selection-dialog/pax-configuration-main-store-selection-dialog.component';
import { PaxConfigurationSaveRuleDialogComponent } from './pax-configuration-save-rule-dialog/pax-configuration-save-rule-dialog.component';
import { _cloneDeep, _isEmpty, _isEqual } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { blurActiveElement } from 'app/shared/utils/focus.util';
import { DiscardChangesDialogComponent } from 'app/shared/components/discard-changes-dialog/discard-changes-dialog.component';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { NgClass, AsyncPipe } from '@angular/common';
import { MatRadioGroup, MatRadioButton } from '@angular/material/radio';
import { PaxRuleChangePipe } from 'app/shared/pipes/pax-rule-change.pipe';

@Component({
    selector: 'jhi-aggregation-rule-editor',
    templateUrl: './pax-configuration-aggregation-rule-editor.component.html',
    styleUrls: ['../../../pax-management.scss'],
    standalone: true,
    imports: [
        FormsModule,
        MatButton,
        MatTooltip,
        FaIconComponent,
        TableModule,
        PrimeTemplate,
        NgClass,
        MatRadioGroup,
        MatRadioButton,
        AsyncPipe,
        PaxRuleChangePipe,
    ],
})
export class PaxConfigurationAggregationRuleEditorComponent implements OnInit {
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    paxConfigService = inject(PaxConfigurationService);
    paxPermissionsService = inject(PaxPermissionsService);
    helperService = inject(HelperService);
    cdr = inject(ChangeDetectorRef);
    dialog = inject(MatDialog);
    private readonly viewContainerRef = inject(ViewContainerRef);
    private readonly environmentInjector = inject(EnvironmentInjector);

    @ViewChild('aggregationsTable', { static: true }) aggregationsTable: Table;
    @ViewChild('searchInput') searchInput: ElementRef;

    private readonly destroyRef = inject(DestroyRef);

    @Input() paxConfiguration: IPaxConfigurationSelection;

    @Input() set version(ver: IVersion) {
        this.selectedVersion = ver;
        this.isNewRule = _isEmpty(this.selectedVersion);
        this.isNewRule ? this.getNewRuleData() : this.initializeAggregationEditor();
        this.updateTableColumns();
        this.getTooltipForSave();
        this.isEditable = this.isVersionEditable();
    }

    @Input() previousVersion: IVersion;

    @Output() editorClosed: EventEmitter<boolean> = new EventEmitter();

    aggregationOptions = PAX_AGGREGATION_OPTIONS;
    selectedVersion: IVersion;
    aggregation: string;
    currentSearch: string;
    tableRows: IRuleAggregation[] = [];
    gridAllCols: IGridColumn[] = [];
    rowsPerPage = ITEMS_PER_PAGE;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    yesNoOptions = BINARY_OPTIONS;
    lazyLoadEvent: LazyLoadEvent;
    requestParams: any;
    isSearchFilter: boolean;
    changedAggregations: IRuleAggregation[] = [];
    discardDialogWidth = '500px';
    saveRuleDialogWidth = '600px';
    mainStoreDialogWidth = '750px';
    originalRows: IRuleAggregation[];
    isNewRule: boolean;
    innerWidth: number;
    isEditable: boolean;
    enableSave: boolean;
    tooltip: string;
    loading$ = new BehaviorSubject<boolean>(false);

    ngOnInit() {
        this.onResize();
        if (!this.isNewRule) {
            this.handleSearchInput();
        }
    }

    @HostListener('window:resize', ['$event']) onResize() {
        this.innerWidth = window.innerWidth;
    }

    initializeAggregationEditor(): void {
        this.aggregationsTable.reset();
        this.aggregation = PAX_AGGREGATION_OPTIONS.find(option => option.value === 'STORE').value;
        this.changedAggregations = [];
        this.currentSearch = null;
    }

    private updateTableColumns(): void {
        this.setTableColumns();

    }

    private setTableColumns(): void {
        this.gridAllCols = AGGREGATION_TABLE_ALL_COLUMNS.filter(col => this.isColumnVisible(col));
    }


    lazyLoad(event: LazyLoadEvent): void {
        this.lazyLoadEvent = event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populateAggregationsTable();
    }

    getRequestParams(event: LazyLoadEvent) {
        const params: any = {
            size: event.rows,
            page: this.isSearchFilter ? 0 : event.first / event.rows,
            ...(this.currentSearch ? { query: this.currentSearch } : {}),
        };

        if (!event.sortField) {
            event.sortOrder = -1;
        }

        params.sort = this.helperService.sort(event.sortField, event.sortOrder, 'id');

        if (this.isSearchFilter) {
            this.aggregationsTable.first = 0;
            this.isSearchFilter = false;
        }

        return params;
    }

    populateAggregationsTable(): void {
        queueMicrotask(() => this.loading$.next(true));
        const versionId = this.selectedVersion.id;

        this.paxConfigService
            .getRuleAggregations(this.requestParams, versionId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
            {
                next: resp => {
                    this.tableRows = resp.body['content'].map(row => this.setLabels(row));
                    this.originalRows = _cloneDeep(this.tableRows);

                    this.tableRows = this.tableRows.map(row => {
                        if (this.ruleHasChanges(row)) {
                            return this.changedAggregations.find(agg => this.isTheSameAggregation(agg, row));
                        } else {
                            return row;
                        }
                    });
                    this.totalRecords = resp.body['totalElements'];
                    this.firstRecord = this.aggregationsTable.first + 1;
                    this.lastRecord = this.firstRecord + this.tableRows.length - 1;
                    this.loading$.next(false);
                    this.helperService.detectChanges(this.cdr);
                },
                error: () => {this.loading$.next(false);}
            }
        );
    }

    getNewRuleData(): void {
        this.requestParams = {
            ...this.requestParams,
            subregionId: this.paxConfiguration.subregion.id,
            countryId: this.paxConfiguration.country.id,
            ...(this.paxConfiguration.company ? { companyId: this.paxConfiguration.company.id } : {}),
            ...(this.paxConfiguration.operation ? { operationId: this.paxConfiguration.operation.id } : {}),
        };

        this.paxConfigService.getNewRuleAggregations(this.requestParams).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.tableRows = resp.body.map(row => this.setLabels(row));

            this.changedAggregations = this.tableRows;
            this.getTooltipForSave();
            this.helperService.detectChanges(this.cdr);
            this.aggregation = PAX_AGGREGATION_OPTIONS.find(option => option.value === 'STORE').value;
        });
    }

    setLabels(row: IRuleAggregation): IRuleAggregation {
        return {
            ...row,
            company: row.company
                ? {
                      ...row.company,
                      label: this.helperService.setLabelOnEntity(row.company, ['code', 'name']),
                  }
                : null,
            operation: {
                ...row.operation,
                label: this.helperService.setLabelOnEntity(row.operation, ['code', 'name']),
            },
            terminal: {
                ...row.terminal,
                label: this.helperService.setLabelOnEntity(row.terminal, ['code', 'name']),
            },
            includedInAggregation: this.isNewRule ? true : row.includedInAggregation,
        };
    }

    handleSearchInput(): void {
        setTimeout(() => {
            fromEvent(this.searchInput.nativeElement, 'keyup')
                .pipe(
                    debounceTime(1000),
                )
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe(() => this.emitCurrentSearch());
        });
    }

    emitCurrentSearch(): void {
        this.isSearchFilter = true;
        this.lazyLoad(this.lazyLoadEvent);
    }

    rowTrackById = (item: any) => item.id;

    ruleHasChanges(aggregationRule: IRuleAggregation): boolean {
        return (
            !!this.changedAggregations &&
            this.changedAggregations.length &&
            this.changedAggregations.some(agg => this.isTheSameAggregation(agg, aggregationRule))
        );
    }

    isColumnVisible(col: IGridColumn): boolean {
        if (!col.visibleIf) {
            return true;
        }
        return col.visibleIf.every(condition => !!this[condition]());
    }

    isVersionEditable(): boolean {
        const mostPermissiveRole = this.paxPermissionsService.getMostPermissiveRoleAvailable();
        return (
            this.endDateIsMissing() && [USER_ROLE_TYPES.PAX_CONTRIBUTOR, USER_ROLE_TYPES.PAX_SUPERVISOR].includes(mostPermissiveRole.value)
        );
    }

    private endDateIsMissing(): boolean {
        return !!this.selectedVersion && !this.selectedVersion.endDate;
    }

    isConfigurationLevelOnCountry(): boolean {
        return !this.paxConfiguration.company && !this.paxConfiguration.operation;
    }

    isConfigurationDifferentFromOperation(): boolean {
        return !this.paxConfiguration.operation;
    }

    isConfigurationOnOperation(): boolean {
        return !this.isConfigurationDifferentFromOperation();
    }

    onAggregationChange(): void {
        this.updateTableColumns();
        this.helperService.detectChanges(this.cdr);
    }

    onIncludeInAggregationChange(aggregationRule: IRuleAggregation): void {
        if (this.isNewRule) {
            return;
        }
        this.addOrRemoveFromChangedAggregations(aggregationRule);
    }

    private addOrRemoveFromChangedAggregations(aggregationRule: IRuleAggregation): void {
        const originalAggregation = this.originalRows.find(agg => this.isTheSameAggregation(agg, aggregationRule));
        if (_isEqual(aggregationRule, originalAggregation)) {
            this.removeFromChangedAggregations(aggregationRule);
        } else {
            this.addToChangedAggregations(aggregationRule);
        }
        this.getTooltipForSave();
    }

    private addToChangedAggregations(aggregationRule: IRuleAggregation): void {
        if (this.changedAggregations.some(agg => this.isTheSameAggregation(agg, aggregationRule))) {
            return;
        }
        this.changedAggregations.push(aggregationRule);
    }

    private removeFromChangedAggregations(aggregationRule: IRuleAggregation): void {
        this.changedAggregations = this.changedAggregations.filter(agg => !this.isTheSameAggregation(agg, aggregationRule));
    }

    isTheSameAggregation(agg: IRuleAggregation, aggregationRule: IRuleAggregation): boolean {
        const sameOperationSameTerminalSameTerminalPassengerType: boolean =
            agg.operation.id === aggregationRule.operation.id &&
            agg.terminal.id === aggregationRule.terminal.id &&
            agg.terminalPassengerType === aggregationRule.terminalPassengerType;

        if (!!aggregationRule.company && !!aggregationRule.company.id) {
            return agg.company.id === aggregationRule.company.id && sameOperationSameTerminalSameTerminalPassengerType;
        } else {
            return agg.company === null && aggregationRule.company === null && sameOperationSameTerminalSameTerminalPassengerType;
        }
    }

    clearSearch(): void {
        this.currentSearch = null;
        this.isSearchFilter = true;
        this.emitCurrentSearch();
    }

    openMainStoreSelectionPopUp(rule: IRuleAggregation): void {
        blurActiveElement();
        this.dialog
            .open(PaxConfigurationMainStoreSelectionDialogComponent, {
                panelClass: 'main-store-dialog',
                data: {
                    rule,
                    configuration: this.paxConfiguration,
                    mainStore: {
                        id: rule.mainShopId,
                        localStoreName: rule.localStoreName,
                        name: rule.name,
                    },
                },
                width: this.mainStoreDialogWidth,
                autoFocus: false,
                restoreFocus: false,
                viewContainerRef: this.viewContainerRef,
                injector: this.environmentInjector
            })
            .afterClosed()
            .subscribe((resp: ILocationGeneralInfo) => {
                if (resp) {
                    rule.name = resp.globalName;
                    rule.localStoreName = resp.localStoreName;
                    rule.mainShopId = resp.id;
                    if (!this.isNewRule) {
                        this.addOrRemoveFromChangedAggregations(rule);
                    }
                }
            });
    }

    getTooltipForSave(): void {
        if (!this.atLeastOneRuleChanged()) {
            this.tooltip = 'No changes to be saved.';
        } else if (!this.allRulesAreEitherIncludedOrNotInAggregation()) {
            this.tooltip = 'All changed aggregations rules must be either included or excluded from aggregation.';
        }
        this.enableSave = this.isSaveEnabled();
    }

    isSaveEnabled(): boolean {
        return this.atLeastOneRuleChanged() && this.allRulesAreEitherIncludedOrNotInAggregation();
    }

    allRulesAreEitherIncludedOrNotInAggregation(): boolean {
        return this.changedAggregations.every(agg => [true, false].includes(agg.includedInAggregation));
    }

    private atLeastOneRuleChanged(): boolean {
        return !!this.changedAggregations && !!this.changedAggregations.length;
    }

    openSaveRulePopUp(): void {
        blurActiveElement();
        this.dialog
            .open(PaxConfigurationSaveRuleDialogComponent, {
                data: {
                    configuration: this.paxConfiguration,
                    changedAggregations: this.changedAggregations,
                    aggregation: this.aggregation,
                    version: this.selectedVersion,
                    previousVersion: this.previousVersion,
                    isNewRule: this.isNewRule,
                },
                width: this.saveRuleDialogWidth,
                autoFocus: false,
                restoreFocus: false,
                viewContainerRef: this.viewContainerRef,
                injector: this.environmentInjector
            })
            .afterClosed()
            .subscribe(resp => {
                if (resp) {
                    this.closeEditor(true);
                }
            });
    }

    closeAccordingToEditability(): void {
        this.isVersionEditable() && this.isSaveEnabled() ? this.triggerDiscardDialog() : this.closeEditor();
    }

    triggerDiscardDialog(): void {
        blurActiveElement();
        this.dialog
            .open(DiscardChangesDialogComponent, {
                width: this.discardDialogWidth,
                autoFocus: false,
                restoreFocus: false,
                viewContainerRef: this.viewContainerRef,
                injector: this.environmentInjector
            })
            .afterClosed()
            .subscribe(resp => {
                if (resp) {
                    this.closeEditor();
                }
            });
    }

    closeEditor(shouldRefreshVersions?: boolean): void {
        this.editorClosed.emit(shouldRefreshVersions);
    }
}
