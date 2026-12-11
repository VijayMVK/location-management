import { DatePipe, NgClass, DecimalPipe } from '@angular/common';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Component, DestroyRef, EventEmitter, HostListener, inject, Input, OnInit, Output, ViewChild, ViewContainerRef, EnvironmentInjector } from '@angular/core';
import { NgForm, FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router, RouterLink } from '@angular/router';
import { ILocationSizeGeneralInfo } from 'app/shared/models/location-size-general-info.model';
import { BOH_FIELDS } from 'app/shared/constants/boh-fields.constants';
import { BUSINESS_TYPE, LOCATION_STATUS, LOCATION_TYPES } from 'app/shared/constants/location-management-form.constants';
import {
    UNMAPPED_SPACE_FORMULA_TOOLTIP
} from 'app/shared/constants/location-management-messages.constants';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { ILocationSizeReasonData, ILocationSqmInfo, ILocationSizeValue } from 'app/shared/models/location-sqm-info.model';
import { OTHER_FOH_FIELDS } from 'app/shared/constants/other-foh-sqm-fields.constants';
import { IOtherFohSqm } from 'app/shared/models/other-foh-sqm.model';
import { IBohSqm } from 'app/shared/models/boh-sqm.model';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { REASON_RGB_VALUE, LOCATION_SIZE_PROPERTY_TYPES } from 'app/shared/constants/right-panel-reasons.constants';
import { UNMAPPED_SPACE_FIELDS } from 'app/shared/constants/unmapped-space-fields.constants';
import { LOCATION_LAYOUT_ROLES, USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ILocationSizeRightPanelField } from 'app/shared/models/form-field.model';
import { AlertService } from 'app/core/services/alert.service';
import { moment } from 'app/shared/services/moment-util';
import { forkJoin, Observable } from 'rxjs';
import { LocationSizeOverviewDataService } from 'app/core/features/location-size/services/location-size-overview-data.service';
import { LocationSizeOverviewService } from 'app/core/features/location-size/services/location-size-overview.service';
import { LocationSizeDataMappingService } from 'app/core/features/location-size/services/location-size-data-mapping.service';
import { LocationSizePanelService } from 'app/core/features/location-size/services/location-size-panel.service';
import { LocationSizeReasonDialogComponent } from './location-size-reason-dialog/location-size-reason-dialog.component';
import { SaveConfirmationDialogComponent } from './save-confirmation-dialog/save-confirmation-dialog.component';
import { HelperService } from 'app/core/services/helper.service';
import { StateStorageService } from 'app/core/services/state-storage.service';
import { AccountService } from 'app/core/services/account.service';
import { LocationSizeOverviewEditableInputService } from 'app/core/features/location-size/services/location-size-overview-editable-input.service';
import {
    LocationManagementPermissionsService
} from 'app/core/features/location-management/services/location-management-permissions.service';
import { IRowError } from 'app/shared/models/row-error.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ILocationSqmCategory } from 'app/shared/models/location-sqm-category.model';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { LOCATION_SIZE_CAROUSEL_ITEMS } from 'app/shared/constants/location-size-carousel-items.constants';
import { LockService } from 'app/shared/services/lock.service';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { IDeactivateLockParams } from 'app/shared/models/activate-lock-params.model';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { DiscardChangesDialogComponent } from 'app/shared/components/discard-changes-dialog/discard-changes-dialog.component';
import { blurActiveElement } from 'app/shared/utils/focus.util';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { _isEqual } from 'app/shared/services/lodash-utils/utils';
import { MatTooltip } from '@angular/material/tooltip';
import { MatIcon } from '@angular/material/icon';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { LocationSizeHeaderOverviewComponent } from '../location-size-overview-header/location-size-overview-header.component';
import { LocationSizePanelFbComponent } from '../location-size-panel-fb/location-size-panel-fb.component';
import { LocationSizeOverviewEditableInputComponent } from '../location-size-overview-editable-input/location-size-overview-editable-input.component';
import { LocationSizeOverviewUnmappedSpaceEditComponent } from '../location-size-overview-unmapped-space-edit/location-size-overview-unmapped-space-edit.component';
import { LocationSizeRightPanelDataContentComponent } from './location-size-right-panel-data-content/location-size-right-panel-data-content.component';
import { UnitSymbolPipe } from '../../../../../shared/pipes/unit-symbol.pipe';
import { IsTradingOrNonTradingAreaPipe } from '../../../../../shared/pipes/is-trading-or-non-trading-area.pipe';
import { HasLayoutAccessPipe } from 'app/shared/pipes/has-layout-access.pipe';
import { GetEditTooltipPipe } from 'app/shared/pipes/get-edit-tooltip.pipe';
import { IsEditDisabledPipe } from 'app/shared/pipes/is-edit-disabled.pipe';
import { HasAnyFormChangesPipe } from 'app/shared/pipes/has-any-form-changes.pipe';
import { SizeHiddenForRolesDirective } from '../../directives/size-hidden-for-roles.directive';

@Component({
    selector: 'jhi-location-size-overview-right-panel',
    templateUrl: './location-size-overview-right-panel.component.html',
    styleUrls: ['./../../location-size.scss'],
    standalone: true,
    imports: [MatTooltip, MatIcon, MatButton, SizeHiddenForRolesDirective, FaIconComponent, RouterLink, LocationSizeHeaderOverviewComponent, LocationSizePanelFbComponent, FormsModule, LocationSizeOverviewEditableInputComponent, LocationSizeOverviewUnmappedSpaceEditComponent, LocationSizeRightPanelDataContentComponent, NgClass, DecimalPipe, UnitSymbolPipe, IsTradingOrNonTradingAreaPipe, HasLayoutAccessPipe, GetEditTooltipPipe, IsEditDisabledPipe, HasAnyFormChangesPipe]
})
export class LocationSizeOverviewRightPanelComponent implements OnInit {
    private readonly locationSizeOverviewDataService = inject(LocationSizeOverviewDataService);
    locationManagementPermissionsService = inject(LocationManagementPermissionsService);
    locationSizeOverviewService = inject(LocationSizeOverviewService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    locationSizeDataMappingService = inject(LocationSizeDataMappingService);
    locationSizePanelService = inject(LocationSizePanelService);
    private readonly alertService = inject(AlertService);
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    helperService = inject(HelperService);
    datePipe = inject(DatePipe);
    unitConversionPipe = inject(UnitConversionPipe);
    private readonly dialog = inject(MatDialog);
    private readonly router = inject(Router);
    accountService = inject(AccountService);
    private readonly stateStorageService = inject(StateStorageService);
    private readonly editableInputService = inject(LocationSizeOverviewEditableInputService);
    private readonly lockService = inject(LockService);
    private readonly lockUtilsService = inject(LockUtilsService);
    private readonly viewContainerRef = inject(ViewContainerRef);
    private readonly environmentInjector = inject(EnvironmentInjector);

    @Input() period: Date;
    @Input() set unitOfMeasure(unitOfMeasureValue: any) {
        this.currentUnitOfMeasure = unitOfMeasureValue;
        this.getRightPanelData();
    }
    @Input() set openingMode(openingModeValue: any) {
        this.currentOpeningMode = openingModeValue;
        setTimeout(() => {
            if (this.isPanelInEditMode()) {
                this.listenToFormChanges();
            }
        });
    }
    @Input() set location(locationValue: ILocationSizeGeneralInfo) {
        this.selectedLocation = locationValue;
        if (this.isPanelInEditMode() && !!this.selectedLocation.sizeId) {
            this.lockUtilsService.listenToLockExtension(this.selectedLocation.sizeId, RESOURCE_TYPE.LOCATION_SIZE);
        }
        this.getRightPanelData();
    }

    @Output() rightPanelClosed = new EventEmitter<void>();
    @Output() editRequested = new EventEmitter<ILocationSizeGeneralInfo>();


    @ViewChild('rightPanelForm') rightPanelForm: NgForm;

    private readonly destroyRef = inject(DestroyRef);

    REASON_RGB_VALUE = REASON_RGB_VALUE;
    UNMAPPED_SPACE_FORMULA_TOOLTIP = UNMAPPED_SPACE_FORMULA_TOOLTIP;
    RIGHT_PANEL_OPENING_MODS = RIGHT_PANEL_OPENING_MODS;
    USER_ROLE_TYPES = USER_ROLE_TYPES;
    locationSqmData: ILocationSqmInfo;
    initialSqmData: ILocationSqmInfo;
    previousPeriodLocationSqmData: ILocationSqmInfo;
    currentOpeningMode: string;
    selectedLocation: ILocationSizeGeneralInfo;
    locationSizeOtherFohFields: ILocationSizeRightPanelField[];
    locationSizeBohFields: ILocationSizeRightPanelField[];
    locationSizeUnmappedSpaceFields: ILocationSizeRightPanelField[];
    unmappedSpaceReasonsOptions: string[];
    dialogWidth = '500px';
    reasonDialogWidth = '900px';
    displayedDifference: string;
    differenceIsZero: boolean;
    displayedDifferenceClass: string;
    currentUnitOfMeasure: string;
    isCheckingInProgress: boolean;
    formErrors: IRowError[] = [];
    formChangeCounter: number = 1;
    fieldErrors: Record<string, string> = {};
    isBusinessTypeFB = false;
    defaultErrorMessage = 'Location could not be updated!';

    @HostListener('window:beforeunload', ['$event'])
    handlePageClose($event) {
        this.deactivateLock(false);
    }

    ngOnInit() {
        this.locationSizeOtherFohFields = OTHER_FOH_FIELDS;
        this.locationSizeBohFields = BOH_FIELDS;
        this.locationSizeUnmappedSpaceFields = UNMAPPED_SPACE_FIELDS;
        this.listenToCloseRightPanelEvent();
    }

    listenToCloseRightPanelEvent(): void {
        this.locationSizeOverviewDataService
            .getCloseRightPanel()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                this.deactivateLock(true);
            });
    }

    getRightPanelData(): void {
        forkJoin([this.getCurrentPeriodLocationSizeData(), this.getPreviousPeriodLocationSizeData()]).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(
            ([currentPeriodResp, previousPeriodResp]: HttpResponse<ILocationSqmInfo>[]) => {
                if(!currentPeriodResp?.body?.sizeValues) {
                    currentPeriodResp.body.sizeValues = [];
                }
                if (!previousPeriodResp?.body?.sizeValues) {
                    previousPeriodResp.body.sizeValues = [];
                }
                this.isBusinessTypeFB = currentPeriodResp?.body?.location?.businessType === BUSINESS_TYPE.FB;
                this.locationSqmData = this.locationSizeDataMappingService.mapLocationSqmDataOnReceive(currentPeriodResp.body, this.isBusinessTypeFB, this.currentUnitOfMeasure);
                this.initialSqmData = this.locationSizeDataMappingService.mapLocationSqmDataOnReceive(currentPeriodResp.body, this.isBusinessTypeFB, this.currentUnitOfMeasure);
                this.previousPeriodLocationSqmData = this.locationSizeDataMappingService.mapLocationSqmDataOnReceive(previousPeriodResp.body, this.isBusinessTypeFB, this.currentUnitOfMeasure);
                this.updateDifference();
                this.updateTotals();
                setTimeout(() => {
                    if (this.isPanelInEditMode()) {
                        this.listenToFormChanges();
                    }
                });
            }
        );
    }

    listenToFormChanges(): void {
        if (!this.rightPanelForm) {
            return;
        }
        this.rightPanelForm.valueChanges.subscribe((resp) => {
            setTimeout(() => {
                this.updateTotals();
            });
        });
    }

    updateTotals(): void {
        queueMicrotask(() => {
        if (this.isBusinessTypeFB) {
            this.locationSizeDataMappingService.updateFbTotals(this.locationSqmData);
        } else {
            this.locationSizeDataMappingService.updateRetailTotals(this.locationSqmData);
        }

        this.updateDifference();
        });
    }


    onFieldFocus(field: ILocationSizeRightPanelField, $event: any): void {
        if (field.onFocus) {
            this.isCheckingInProgress = true;
            this[field.onFocus]($event);
        }
    }

    getUnmappedSpaceReasons(event: any = ''): void {
        const params = { query: event ? event.target.value : event };
        this.locationSizeOverviewService.getUnmappedSpaceReasons(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.unmappedSpaceReasonsOptions = resp.body;
        });
    }

    getCurrentPeriodLocationSizeData(): Observable<HttpResponse<ILocationSqmInfo>> {
        const id = this.selectedLocation.locationId;
        const params = {
            effectiveDate: this.datePipe.transform(this.locationSizeDataMappingService.getLastDayOfCurrentMonth(this.period), 'dd/MM/yyyy')
        };
        return this.locationSizeOverviewService.getLocationSize(id, params);
    }

    getPreviousPeriodLocationSizeData(): Observable<HttpResponse<ILocationSqmInfo>> {
        const id = this.selectedLocation.locationId;
        const previousMonthPeriod = this.locationSizeDataMappingService.getLastDayOfCurrentMonth(moment(this.period).subtract(1, 'month').toDate());
        const params = {
            effectiveDate: this.datePipe.transform(previousMonthPeriod, 'dd/MM/yyyy')
        };
        return this.locationSizeOverviewService.getLocationSize(id, params);
    }

    onFieldBlur(field: ILocationSizeRightPanelField, event: any): void {
        if (field.onBlur) {
            this.isCheckingInProgress = false;
            this[field.onBlur](field, event);
        }
    }

    onAutocompleteBlur(field: ILocationSizeRightPanelField, event: any): void {
        let options;
        if (field.field === 'unmappedSpace') {
            options = this.unmappedSpaceReasonsOptions;
        }
        if (field.hasStringOptions && !options.includes(this.locationSqmData[field.reasonField])) {
            this.locationSqmData[field.reasonField] = null;
        }

        if (typeof this.locationSqmData[field.reasonField] === 'string' && !field.hasStringOptions) {
            this.locationSqmData[field.reasonField] = null;
        }
    }

    save(): void {
        if (this.requestsReason()) {
            this.displayReasonDialog();
        } else {
            this.displayDifferenceDialog();
        }
    }

    displayReasonDialog() {
        blurActiveElement();
        this.dialog
            .open(LocationSizeReasonDialogComponent, {
                width: this.reasonDialogWidth,
                data: this.locationSqmData,
                autoFocus: false,
                restoreFocus: false,
                viewContainerRef: this.viewContainerRef,
                injector: this.environmentInjector
            })
            .afterClosed()
            .pipe()
            .subscribe((resp: ILocationSizeReasonData) => {
                if (resp) {
                    this.locationSqmData.changeReason = resp?.reason;
                    this.locationSqmData.effectiveDate = resp?.effectiveDate ? this.datePipe.transform(resp?.effectiveDate, 'yyyy-MM-dd') : null;
                    this.locationSqmData.location.dataAccuracyStatus = resp?.dataValidation;
                    this.displayDifferenceDialog();
                }
            });
    }

    displayDifferenceDialog(): void {
        if (this.isNewTotalSqmDifferentFromTotalCommercialSpace()) {
            this.triggerSaveConfirmation();
        } else {
            this.saveLocationSizeData();
        }

    }

    isNewTotalSqmDifferentFromTotalCommercialSpace(): boolean {
        const operationalDisplay = this.locationSizeDataMappingService.getOperationalDisplayValue(
            this.locationSqmData?.location,
            this.currentUnitOfMeasure,
        );
        return this.locationSqmData?.totalSqm !== operationalDisplay;
    }

    triggerSaveConfirmation(): void {
        blurActiveElement();
        this.dialog
            .open(SaveConfirmationDialogComponent, {
                width: this.dialogWidth,
                autoFocus: false,
                restoreFocus: false
            })
            .afterClosed()
            .subscribe(resp => {
                if (resp) {
                    this.saveLocationSizeData();
                }
            });
    }

    saveLocationSizeData(): void {
        const skipReasonCheck = !this.requestsReason();
        if (!(this.locationSqmData?.location && [LOCATION_TYPES.TRADING_AREA, LOCATION_TYPES.NON_TRADING_AREA].includes(this.locationSqmData?.location?.locationType))) {
            delete this.locationSqmData.otherFohSqm;
        }
        this.parsingInProgressService.openParsingInProgressDialog(LOCATION_SIZE_CAROUSEL_ITEMS);
        this.locationSizeOverviewService.saveLocationSize(this.mapLocationSqmDataOnSave(this.locationSqmData), { skipReasonCheck }).subscribe({
            next: () => {
                this.refreshTableRows();
                this.refreshKpis();
                this.onSuccess();
                this.deactivateLock(true);
                this.parsingInProgressService.closeParsingInProgressDialog();
            },
            error: (err: HttpErrorResponse) => {
                this.parsingInProgressService.closeParsingInProgressDialog();
                this.triggerOnError(err);
            }
        });
    }

    triggerOnError(err: HttpErrorResponse): void {
        if (err?.status === 400 && err?.error) {
            if (err?.error?.fieldsWithErrors) {
                const errorMessage: string = Object.values(err.error.fieldsWithErrors)[0] as string;
                this.onError(errorMessage);
            } else {
                this.onError(err?.error?.message || this.defaultErrorMessage);
            }
        } else {
            this.onError(this.defaultErrorMessage);
        }
    }

    mapLocationSqmDataOnSave(locationSqmData: ILocationSqmInfo): ILocationSqmInfo {
        if (this.isBusinessTypeFB) {
            return this.mapNewStructureOnSave(locationSqmData);
        } else {
            return this.convertLegacyToNewStructureOnSave(locationSqmData);
        }
    }

    private mapNewStructureOnSave(locationSqmData: ILocationSqmInfo): ILocationSqmInfo {
        const mappedSizeValues = locationSqmData.sizeValues?.map(sizeValue => {
            const pair = this.locationSizeDataMappingService.mapDualValueOnSave(
                sizeValue?.editedIn ?? null,
                this.currentUnitOfMeasure,
                sizeValue?.editedIn === 'SQF' ? sizeValue?.propertyValueSqf : sizeValue?.propertyValue,
                sizeValue?.propertyValue,
                sizeValue?.propertyValueSqf,
            );
            return {
                ...sizeValue,
                propertyValue: pair.sqm,
                propertyValueSqf: pair.sqf,
                editedIn: undefined,
            };
        });
        return this.getPayload(locationSqmData, mappedSizeValues);
    }

    private getPayload(locationSqmData: ILocationSqmInfo, mappedSizeValues: ILocationSizeValue[]): ILocationSqmInfo {
        const anyEdited = this.hasAnySizeEdit(locationSqmData);
        const totalsUnit = anyEdited ? (this.currentUnitOfMeasure as 'SQM' | 'SQF') : null;
        const totalPair = this.locationSizeDataMappingService.mapDualValueOnSave(
            totalsUnit,
            this.currentUnitOfMeasure,
            locationSqmData?.totalSqm,
            this.initialSqmData?.totalSqm ?? locationSqmData?.totalSqm,
            this.initialSqmData?.totalSqf ?? locationSqmData?.totalSqf,
        );
        const fohPair = this.locationSizeDataMappingService.mapDualValueOnSave(
            totalsUnit,
            this.currentUnitOfMeasure,
            locationSqmData?.totalFrontOfHouseSqm,
            this.initialSqmData?.totalFohSqm ?? locationSqmData?.totalFohSqm,
            this.initialSqmData?.totalFohSqf ?? locationSqmData?.totalFohSqf,
        );
        const bohPair = this.locationSizeDataMappingService.mapDualValueOnSave(
            totalsUnit,
            this.currentUnitOfMeasure,
            locationSqmData?.totalBackOfHouseSqm,
            this.initialSqmData?.totalBohSqm ?? locationSqmData?.totalBohSqm,
            this.initialSqmData?.totalBohSqf ?? locationSqmData?.totalBohSqf,
        );
        const unmappedPair = this.locationSizeDataMappingService.mapDualValueOnSave(
            locationSqmData?.unmappedSpaceEditedIn ?? null,
            this.currentUnitOfMeasure,
            locationSqmData?.unmappedSpaceEditedIn === 'SQF'
                ? locationSqmData?.unmappedSpaceSqf
                : locationSqmData?.unmappedSpace,
            this.initialSqmData?.unmappedSpace ?? locationSqmData?.unmappedSpace,
            this.initialSqmData?.unmappedSpaceSqf ?? locationSqmData?.unmappedSpaceSqf,
        );

        return {
            id: locationSqmData?.id,
            location: this.locationSizeDataMappingService.mapLocationDetailsOnSave(
                locationSqmData.location,
                this.currentUnitOfMeasure,
            ),
            effectiveDate: locationSqmData?.effectiveDate || locationSqmData?.period,
            totalSqm: totalPair.sqm,
            totalSqf: totalPair.sqf,
            totalBohSqm: bohPair.sqm,
            totalBohSqf: bohPair.sqf,
            totalFohSqm: fohPair.sqm,
            totalFohSqf: fohPair.sqf,
            unmappedSpace: unmappedPair.sqm,
            unmappedSpaceSqf: unmappedPair.sqf,
            unmappedSpaceReason: locationSqmData?.unmappedSpaceReason,
            changeReason: locationSqmData?.changeReason,
            dataAccuracyStatus: locationSqmData?.dataAccuracyStatus,
            sizeValues: mappedSizeValues,
        };
    }

    private hasAnySizeEdit(locationSqmData: ILocationSqmInfo): boolean {
        if (locationSqmData?.unmappedSpaceEditedIn) return true;
        if (locationSqmData?.sizeValues?.some(v => v?.editedIn)) return true;
        if (locationSqmData?.locationSqmCategories?.some(c => c?.editedIn)) return true;
        const other = locationSqmData?.otherFohSqm;
        if (
            other?.marketingPromotionsEditedIn ||
            other?.cashPosEditedIn ||
            other?.walkwayEditedIn
        ) {
            return true;
        }
        return !!locationSqmData?.bohSqm?.storageEditedIn;
    }

    private convertLegacyToNewStructureOnSave(locationSqmData: ILocationSqmInfo): ILocationSqmInfo {
        const sizeValues: ILocationSizeValue[] = [];
        for (const category of locationSqmData.locationSqmCategories) {
            const pair = this.locationSizeDataMappingService.mapDualValueOnSave(
                category?.editedIn ?? null,
                this.currentUnitOfMeasure,
                category?.editedIn === 'SQF' ? category?.areaSqf : category?.area,
                category?.area,
                category?.areaSqf,
            );
            sizeValues.push({
                id: category?.id,
                property: {
                    ...category.category,
                    id: category?.category?.id,
                    name: category?.category?.description,
                    type: LOCATION_SIZE_PROPERTY_TYPES.CATEGORY,
                    connectionFk: category?.category?.id,
                },
                propertyValue: pair.sqm,
                propertyValueSqf: pair.sqf,
            });
        }
        if (locationSqmData?.otherFohSqm) {
            this.convertOtherFohToSizeValues(locationSqmData.otherFohSqm, sizeValues);
        }
        if (locationSqmData?.bohSqm) {
            this.convertBohToSizeValues(locationSqmData.bohSqm, sizeValues);
        }
        return this.getPayload(locationSqmData, sizeValues);
    }

    updateDifference(): void {
        const operationalDisplay = this.locationSizeDataMappingService.getOperationalDisplayValue(
            this.locationSqmData?.location,
            this.currentUnitOfMeasure,
        );
        this.displayedDifference = this.locationSizePanelService.computeDifference(
            operationalDisplay,
            this.locationSqmData?.totalSqm,
        );

        this.displayedDifferenceClass = this.locationSizePanelService.getDisplayClass(
            operationalDisplay,
            this.locationSqmData?.totalSqm,
        );
    }

    refreshTableRows(): void {
        const successMessage = `Location with id: ${this.locationSqmData.location.id} was successfully updated!`;
        this.locationSizeOverviewDataService.setTableRowsRefresh(successMessage);
    }

    refreshKpis(): void {
        this.locationSizeOverviewDataService.setKpisRefresh();
    }

    onSuccess(): void {
        const successMessage = `Location with id: ${this.locationSqmData.location.id} was successfully updated!`;
        this.alertService.success(successMessage, null, null);
    }

    onError(specificErrorMessage: string): void {
        this.alertService.error(specificErrorMessage, null, null);
    }

    handleFieldError(event: { field: ILocationSizeRightPanelField | ILocationSqmCategory; error: string }) {
        let fieldKey: string;
        if (this.editableInputService.isCategory(event.field)) {
            fieldKey = event?.field?.category?.code;
        } else if ('field' in event.field) {
            fieldKey = event?.field?.field;
        } else {
            fieldKey = 'unknown';
        }
        if (event?.error) {
            this.fieldErrors[fieldKey] = event.error;
        } else {
            delete this.fieldErrors[fieldKey];
        }
    }

    updateValue(): void {
        this.formChangeCounter++;
        this.updateTotals();
    }

    isPanelInEditMode(): boolean {
        return this.currentOpeningMode === RIGHT_PANEL_OPENING_MODS.EDIT;
    }

    private requestsReason(): boolean {
        if (this.isBusinessTypeFB) {
            const initialValues = (this.initialSqmData.sizeValues ?? []).map(
                s => s.displayedValue ?? s.propertyValueSqf ?? s.propertyValue,
            );
            const actualValues = (this.locationSqmData.sizeValues ?? []).map(
                s => s.displayedValue ?? s.propertyValueSqf ?? s.propertyValue,
            );
            return (
                !_isEqual(initialValues, actualValues) ||
                !!(this.locationSqmData.sizeValues ?? []).some(s => s?.editedIn)
            );
        }
        return this.hasChangeInCategories() || this.hasChangeOtherFoh() || this.hasChangeBackOfHouse();
    }

    private hasChangeBackOfHouse(): boolean {
        const initialBackOfHouse = BOH_FIELDS.map(
            f => this.initialSqmData?.bohSqm?.[f.displayedField] ?? this.initialSqmData?.bohSqm?.[f.field],
        );
        const actualBackOfHouse = BOH_FIELDS.map(
            f => this.locationSqmData?.bohSqm?.[f.displayedField] ?? this.locationSqmData?.bohSqm?.[f.field],
        );
        return (
            !_isEqual(initialBackOfHouse, actualBackOfHouse) ||
            !!this.locationSqmData?.bohSqm?.storageEditedIn
        );
    }

    private hasChangeOtherFoh(): boolean {
        const initialOtherFoh = OTHER_FOH_FIELDS.map(
            f =>
                this.initialSqmData?.otherFohSqm?.[f.displayedField] ??
                this.initialSqmData?.otherFohSqm?.[f.field],
        );
        const actualOtherFoh = OTHER_FOH_FIELDS.map(
            f =>
                this.locationSqmData?.otherFohSqm?.[f.displayedField] ??
                this.locationSqmData?.otherFohSqm?.[f.field],
        );
        return (
            !_isEqual(initialOtherFoh, actualOtherFoh) ||
            !!this.locationSqmData?.otherFohSqm?.marketingPromotionsEditedIn ||
            !!this.locationSqmData?.otherFohSqm?.cashPosEditedIn ||
            !!this.locationSqmData?.otherFohSqm?.walkwayEditedIn
        );
    }

    private hasChangeInCategories(): boolean {
        const initialCategories = this.initialSqmData?.locationSqmCategories?.map(
            c => c?.displayedArea ?? c?.area,
        );
        const actualCategories = this.locationSqmData?.locationSqmCategories?.map(
            c => c?.displayedArea ?? c?.area,
        );
        return (
            !_isEqual(initialCategories, actualCategories) ||
            !!this.locationSqmData?.locationSqmCategories?.some(c => c?.editedIn)
        );
    }

    navigateToLocationView(): void {
        this.stateStorageService.resetLayoutState();
        this.router.navigate([`/locations/view/${this.locationSqmData.location.id}`], {
            state: { navigationFromLocationSizePanel: true, period: moment(this.period).toDate() }
        });
    }

    deactivateLock(shouldClosePanel: boolean): void {
        const params: IDeactivateLockParams = {
            resourceType: RESOURCE_TYPE.LOCATION_SIZE
        };
        this.lockService.deactivateLock(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: () => {
                if (shouldClosePanel) {
                    this.rightPanelClosed.emit();
                }
            }
        });
    }

    close(): void {
        if (this.isPanelInEditMode()) {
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
                        this.deactivateLock(true);
                    }
                });
        } else {
            this.rightPanelClosed.emit();
        }
    }

    hasLayoutAccess(): boolean {
        return (
            this.locationSqmData?.location?.id &&
            this.accountService.hasAnyAuthority(LOCATION_LAYOUT_ROLES)
        );
    }

    isLocationStatusClosed(): boolean {
        let locationStatus = this.locationSqmData?.location ? this.locationSqmData.location.locationStatus : '';
        locationStatus = locationStatus && typeof locationStatus === 'object' ? this.helperService.getCode(locationStatus) : locationStatus;
        return locationStatus === LOCATION_STATUS.CLOSED;
    }


    isLocationSupervisor(): boolean {
        const userRole = this.locationManagementPermissionsService.getMostPermissiveRoleAvailable().value;
        const isSupervisor = userRole === USER_ROLE_TYPES.LOCATION_SUPERVISOR;
        return isSupervisor;
    }


    onEditClick(): void {
        if (this.selectedLocation) {
            this.editRequested.emit(this.selectedLocation);
        }
    }

    private convertOtherFohToSizeValues(otherFohSqm: IOtherFohSqm, sizeValues: ILocationSizeValue[]): void {
        for (const field of OTHER_FOH_FIELDS) {
            if (otherFohSqm[field?.field] !== undefined || otherFohSqm[`${field.field}Sqf`] !== undefined) {
                const editedIn = otherFohSqm[`${field.field}EditedIn`] ?? null;
                const pair = this.locationSizeDataMappingService.mapDualValueOnSave(
                    editedIn,
                    this.currentUnitOfMeasure,
                    editedIn === 'SQF' ? otherFohSqm[`${field.field}Sqf`] : otherFohSqm[field.field],
                    otherFohSqm[field.field],
                    otherFohSqm[`${field.field}Sqf`],
                );
                sizeValues.push({
                    property: {
                        ...otherFohSqm[`${field.field}Property`],
                        name: field?.fieldLabel,
                        type: LOCATION_SIZE_PROPERTY_TYPES.OTHER,
                    },
                    propertyValue: pair.sqm,
                    propertyValueSqf: pair.sqf,
                });
            }
        }
    }

    private convertBohToSizeValues(bohSqm: IBohSqm, sizeValues: ILocationSizeValue[]): void {
        for (const field of BOH_FIELDS) {
            if (bohSqm[field?.field] !== undefined || bohSqm[`${field.field}Sqf`] !== undefined) {
                const editedIn = bohSqm[`${field.field}EditedIn`] ?? null;
                const pair = this.locationSizeDataMappingService.mapDualValueOnSave(
                    editedIn,
                    this.currentUnitOfMeasure,
                    editedIn === 'SQF' ? bohSqm[`${field.field}Sqf`] : bohSqm[field.field],
                    bohSqm[field.field],
                    bohSqm[`${field.field}Sqf`],
                );
                sizeValues.push({
                    property: {
                        ...bohSqm[`${field.field}Property`],
                        name: field?.fieldLabel,
                        type: LOCATION_SIZE_PROPERTY_TYPES.BOH,
                    },
                    propertyValue: pair.sqm,
                    propertyValueSqf: pair.sqf,
                });
            }
        }
    }
}
