import { Component, DestroyRef, EnvironmentInjector, HostListener, inject, OnDestroy, OnInit, ViewContainerRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { blurActiveElement } from 'app/shared/utils/focus.util';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { moment } from 'app/shared/services/moment-util';

import { DatePipe, NgClass, DecimalPipe } from '@angular/common';
import { isScheduleDisabledByIs24Hours } from 'app/shared/constants/binary-options.constants';
import { LOCATION_LAYOUT_ROLES, USER_ROLE_TYPES, ORGANIC_GROWTH_ROLES } from 'app/shared/constants/user-types.constants';
import { LocationFormSection } from 'app/shared/models/form-section.model';
import { forkJoin, Observable, Subscription } from 'rxjs';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { LocationManagementAddEditService } from '../../services/location-management-add-edit.service';
import { LocationManagementFieldsOptionsService } from '../../services/location-management-fields-options.service';
import { LocationManagementHistoryDialogService } from '../../services/location-management-history-dialog.service';
import { LocationManagementOverviewService } from '../../services/location-management-overview.service';
import { LocationManagementReasonsDialogComponent } from '../location-management-reasons-dialog/location-management-reasons-dialog.component';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { UnitsOfMeasureBroadcastService } from 'app/shared/components/units-of-measure/units-of-measure-broadcast.service';
import { SQM_VALUE } from 'app/shared/constants/units-of-measure.constants';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import { WORKING_DAYS_DEFAULT_VALUES } from 'app/shared/constants/location-management-form-fields.constants';
import { REQUEST_STATUS } from 'app/shared/constants/location-management-general.constants';
import { CHANGED_FROM_SIZE_MODULE } from 'app/shared/constants/location-management-messages.constants';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { LocationManagementVisibilityService } from 'app/core/features/location-management/services/location-management-visibility.service';
import { IShopSize } from 'app/shared/models/shop-size.model';
import { formatShopSizeDisplay, pickShopSizeDisplayValue } from 'app/shared/utils/shop-size-unit.utils';
import { LocationManagementViewBrandsDialogComponent } from './location-management-view-brands-dialog/location-management-view-brands-dialog.component';
import { HelperService } from 'app/core/services/helper.service';
import { ClipboardService } from 'ngx-clipboard';
import { StateStorageService } from 'app/core/services/state-storage.service';
import { AccountService } from 'app/core/services/account.service';
import { ILocationHistory } from 'app/shared/models/location-management-response-models';
import { LocationManagementFormDataService } from '../../services/location-management-form-data.service';
import { IViewBrandsDialogData, viewBrandsField } from 'app/shared/models/view-brands-dialog-data.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BUSINESS_TYPE } from 'app/shared/constants/location-management-form.constants';
import { LocationSizePanelService } from 'app/core/features/location-size/services/location-size-panel.service';
import { StickyHeaderService } from 'app/shared/services/sticky-header.service';
import { LocationManagementApplicabilityService } from 'app/core/features/location-management/services/location-management-applicability.service';
import { MatIconButton, MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatIcon } from '@angular/material/icon';
import { MatAccordion, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle } from '@angular/material/expansion';
import { YesNoPipe } from '../../../../../shared/pipes/yes-no.pipe';
import { UnitSymbolPipe } from '../../../../../shared/pipes/unit-symbol.pipe';
import { StatusPipe } from '../../../../../shared/pipes/status.pipe';
import { GetFieldValueViewPipe } from 'app/shared/pipes/get-field-value-view.pipe';
import { SelectedDayPipe } from 'app/shared/pipes/selected-day.pipe';
import { FormatTime12Pipe } from 'app/shared/pipes/format-time12.pipe';
import { LocationHiddenForRolesDirective } from 'app/shared/directives/location-hidden-for-roles.directive';
import { OrganicGrowthCommonService } from 'app/core/services';
import { LOCATION_NOT_AVAILABLE_ORGANIC_GROWTH, OPERATION_NOT_AVAILABLE } from 'app/shared/constants/organic-growth-messages.constants';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { IPanel } from 'app/shared/models/organic-growth-general-info.model';
import { LocationRelationDisplayPipe } from 'app/shared/pipes/location-relation-display.pipe';
import { LocationHistoryClassPipe } from 'app/shared/pipes/location-history-class.pipe';
import { ShouldDisplayWorkingHoursFieldPipe } from 'app/shared/pipes/should-display-working-hours-field.pipe';

@Component({
    selector: 'jhi-location-management-view',
    templateUrl: './location-management-view.component.html',
    styleUrls: ['../../../../../location-management.scss'],
    standalone: true,
    imports: [NgClass, MatIconButton, MatTooltip, FaIconComponent, MatButton, RouterLink, MatIcon, MatAccordion, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle, DecimalPipe, DatePipe, YesNoPipe, UnitSymbolPipe, StatusPipe, GetFieldValueViewPipe, SelectedDayPipe, FormatTime12Pipe, LocationHiddenForRolesDirective, LocationRelationDisplayPipe, LocationHistoryClassPipe, ShouldDisplayWorkingHoursFieldPipe]
})
export class LocationManagementViewComponent implements OnInit, OnDestroy {
    readonly LocationFormService = LocationFormService;

    helperService = inject(HelperService);
    protected activatedRoute = inject(ActivatedRoute);
    protected locationManagementOverviewService = inject(LocationManagementOverviewService);
    locationFormService = inject(LocationFormService);
    readonly locationManagementFieldsOptionsService = inject(LocationManagementFieldsOptionsService);
    protected locationManagementAddEditService = inject(LocationManagementAddEditService);
    readonly locationManagementPermissionsService = inject(LocationManagementPermissionsService);
    locationManagementFormDataService = inject(LocationManagementFormDataService);
    readonly clipboardService = inject(ClipboardService);
    locationManagementHistoryDialogService = inject(LocationManagementHistoryDialogService);
    locationManagementApplicabilityService = inject(LocationManagementApplicabilityService);
    locationManagementVisibilityService = inject(LocationManagementVisibilityService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    stickyHeaderService = inject(StickyHeaderService);
    unitsOfMeasureBroadcastService = inject(UnitsOfMeasureBroadcastService);
    private readonly organicGrowthCommonService = inject(OrganicGrowthCommonService);
    locationSizePanelService = inject(LocationSizePanelService);
    unitsOfMeasureService = inject(UnitsOfMeasureService);
    readonly router = inject(Router);
    dialog = inject(MatDialog);
    private readonly environmentInjector = inject(EnvironmentInjector);
    private readonly viewContainerRef = inject(ViewContainerRef);
    datePipe = inject(DatePipe);
    readonly accountService = inject(AccountService);
    readonly stateStorageService = inject(StateStorageService);

    private readonly destroyRef = inject(DestroyRef);

    USER_ROLE_TYPES = USER_ROLE_TYPES;
    locationId: number;
    sections: LocationFormSection[];
    fields: LocationAddEditFormField[];
    expandedTabs: boolean[] = [];
    locationDetails: ILocationDetails;
    reasonsList: any[] = [];
    selectedField: LocationAddEditFormField;
    dialogWidth = '700px';
    viewBrandsDialogWidth = '800px';
    locationSizeDialogWidth = '1000px';
    headers = [{ id: 1, name: 'stickyHeader' }, { id: 2, name: 'nonStickyHeader' }];
    WORKING_DAYS_DEFAULT_VALUES = WORKING_DAYS_DEFAULT_VALUES;
    CHANGED_FROM_SIZE_MODULE = CHANGED_FROM_SIZE_MODULE;
    displayedDifference: string;
    displayedDifferenceClass: string;
    navigationFromSizePanel: boolean;
    period: Date;
    unitOfMeasure: string;
    /** Original SQM/SQF pairs from BE — never converted on unit toggle. */
    private shopSizeSource: IShopSize;
    hasBeenCopied: boolean;
    hasOGAccess: boolean;
    hasLayoutAccess: boolean;
    organicGrowthSubscription: Subscription;

    @HostListener('window:scroll', ['$event'])
    onWindowScroll($event) {
        this.stickyHeaderService.switchBetweenStickyAndNonStickyHeader();
    }

    constructor() {
        this.extractCurrentNavigation();
    }

    ngOnInit() {
        this.listenToUnitOfMeasureChanges();
        this.sections = this.locationFormService.getFormSections();
        this.fields = this.sections.flatMap(s => s.fields);
        this.expandedTabs = this.helperService.initializeExpandedTabs(this.sections.length);
        this.activatedRoute.params.subscribe((data: any) => {
            if (data?.id) {
                const getLocationDetails: Observable<ILocationDetails> = this.locationManagementAddEditService.getLocationDetails(data.id);

                const getHistoryDetails: Observable<ILocationHistory[]> = this.locationManagementAddEditService
                    .getHistory({
                        fieldName: 'locationStatus',
                        locationId: data.id
                    });


                forkJoin([getLocationDetails, getHistoryDetails])
                    .pipe(takeUntilDestroyed(this.destroyRef))
                    .subscribe({
                        next: (resp) => {
                            const [locationResponse, historyResponse] = [...resp];
                            this.locationDetails = this.locationFormService.mapLocationDetailsToForm(locationResponse, true);
                            this.shopSizeSource = { ...this.locationDetails?.shopSize };
                            this.locationFormService.setLatestLocationStatusFromHistory(this.locationDetails, historyResponse);
                            if (!this.locationDetails?.workingDays) {
                                this.locationDetails.workingDays = this.locationDetails?.locationWorkingDays
                            }
                            this.locationManagementFormDataService.loadInitialData(this.locationDetails);
                            this.locationId = this.locationDetails.id;
                            this.setOGAccess();
                            this.setLayoutAccess();
                            this.setReasonsList();
                            this.getUnitOfMeasure();
                        },
                        error: () => {
                            this.router.navigate(['/locations/overview']);
                        }
                    });
            }
        });
    }

    listenToUnitOfMeasureChanges() {
        this.unitsOfMeasureBroadcastService
            .onUnitOfMeasureChanged()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                this.getUnitOfMeasure();
            });
    }

    private getUnitOfMeasure(): void {
        this.unitsOfMeasureService.getUnitOfMeasure().subscribe(unitOfMeasureResponse => {
            this.unitOfMeasure = unitOfMeasureResponse.body;
            this.projectShopSizeForDisplay();
            this.updateDifference();
        });
    }

    /** Shows the BE-provided SQM or SQF value for the active unit. No conversion. */
    private projectShopSizeForDisplay(): void {
        if (!this.locationDetails || !this.shopSizeSource) {
            return;
        }

        const unit = this.unitOfMeasure || SQM_VALUE;
        const shopSizeMainField: LocationAddEditFormField = this.fields.find(f => f.field === 'shopSize');
        const totalSqmDigits = shopSizeMainField?.subFields?.find(f => f.field === 'totalSqm')?.numberOfDigits ?? 2;
        const commercialDigits =
            shopSizeMainField?.subFields?.find(f => f.field === 'totalCommercialSpace')?.numberOfDigits ?? 2;
        const contractualDigits =
            shopSizeMainField?.subFields?.find(f => f.field === 'totalContractualSpace')?.numberOfDigits ?? 2;

        this.locationDetails.shopSize = {
            ...this.shopSizeSource,
            totalCommercialSpace: this.formatPickedShopSizeValue(
                this.shopSizeSource.totalCommercialSpace,
                this.shopSizeSource.totalCommercialSpaceSqf,
                unit,
                commercialDigits,
            ),
            totalContractualSpace: this.formatPickedShopSizeValue(
                this.shopSizeSource.totalContractualSpace,
                this.shopSizeSource.totalContractualSpaceSqf,
                unit,
                contractualDigits,
            ),
            totalSqm: this.formatPickedShopSizeValue(
                this.shopSizeSource.totalSqm,
                this.shopSizeSource.totalSqmSqf,
                unit,
                totalSqmDigits,
            ),
        };
    }

    private formatPickedShopSizeValue(
        sqm: number,
        sqf: number,
        unit: string,
        digits: number,
    ): number {
        const picked = pickShopSizeDisplayValue(sqm, sqf, unit);
        return Number(formatShopSizeDisplay(picked, digits));
    }

    private extractCurrentNavigation(): void {
        const currentNavigation = this.router.getCurrentNavigation();
        if (currentNavigation?.extras?.state) {
            const state = this.router.getCurrentNavigation().extras.state;
            this.navigationFromSizePanel = state.navigationFromLocationSizePanel;
            this.period = state.period;
        }
    }


    getOrganicGrowthDataForNavigation(): void {
        this.organicGrowthSubscription = this.getOrganicGrowthDataSubscription(this.locationId);
    }

    setOGAccess(): void {
        this.hasOGAccess =
            !!this.locationDetails?.id &&
            this.accountService.hasAnyAuthority(ORGANIC_GROWTH_ROLES);
    }

    setLayoutAccess(): void {
        this.hasLayoutAccess = this.locationDetails?.id && this.accountService.hasAnyAuthority(LOCATION_LAYOUT_ROLES);
    }

    copyCodeToClipboard() {
        const globalCodeField = this.fields.find(f => f.field === 'globalCode');
        this.copyToClipboard(globalCodeField);
    }

    copyToClipboard(field: LocationAddEditFormField): void {
        this.hasBeenCopied = true;
        const value = this.locationDetails[field.field];
        this.clipboardService.copy(value);
        setTimeout(() => {
            this.hasBeenCopied = false;
        }, 1500);
    }

    hasMoreThanOneReason(): boolean {
        return this.reasonsList && this.reasonsList.length >= 1;
    }

    showAllReasons(): void {
        if (!this.hasMoreThanOneReason()) {
            return;
        }
        blurActiveElement();
        this.dialog.open(LocationManagementReasonsDialogComponent, {
            data: { reasonsList: this.reasonsList },
            width: this.dialogWidth,
            autoFocus: false,
            restoreFocus: false
        });
    }

    isReasonDisplayed(): boolean {
        return this.locationDetails && [REQUEST_STATUS.RETURNED, REQUEST_STATUS.REJECTED].includes(this.locationDetails.requestStatus);
    }

    is24HoursOpen(): boolean {
        if (!this.locationDetails) {
            return false;
        }
        return isScheduleDisabledByIs24Hours(this.locationDetails.is24HoursValue);
    }

    isEditDisabled(): boolean {
        return this.locationManagementPermissionsService.isEditDisabled(this.locationDetails.requestStatus);
    }

    isHistoryVisible(field: LocationAddEditFormField): boolean {
        if (field.field === 'shopSize') {
            return false;
        }

        return (
            this.locationManagementHistoryDialogService.hasHistoryAuthority() &&
            LocationFormService.isFormInFinalStatus(this.locationDetails)
        );
    }

    openLocationSizeDataDialog(): void {
        const isBusinessTypeFB = this.locationDetails?.businessType === BUSINESS_TYPE.FB;
        this.locationFormService.openLocationSizeDataDialog(this.dialog, {
            locationId: this.locationId,
            isBusinessTypeFB,
            dialogWidth: this.locationSizeDialogWidth,
            unitOfMeasure: this.unitOfMeasure,
            environmentInjector: this.environmentInjector,
            viewContainerRef: this.viewContainerRef
        });
    }

    private updateDifference(): void {
        this.displayedDifference = this.locationSizePanelService.computeDifference(
            this.locationDetails.shopSize.totalCommercialSpace,
            this.locationDetails.shopSize.totalSqm
        );

        this.displayedDifferenceClass = this.locationSizePanelService.getDisplayClass(
            this.locationDetails.shopSize.totalCommercialSpace,
            this.locationDetails.shopSize.totalSqm
        );
    }

    private setReasonsList(): void {
        const reversedReasons = this.locationDetails?.reasonMessages?.slice()?.reverse() || [];
        this.reasonsList = reversedReasons?.map(reason => ({
            ...reason,
            label: `${reason.createdBy} on ${moment(reason.createdDate).format('DD/MM/YYYY')}`
        }));
    }

    openViewBrandsDialog(field: LocationAddEditFormField): void {
        let brandIds: number[];
        switch(field.field){
            case viewBrandsField.multiBrand:
                brandIds = this.locationDetails?.multiBrand;
                break;
            case viewBrandsField.fbMultiBrand:
                brandIds = this.locationDetails?.fbMultiBrand;
                break;
            default:
                brandIds = [];
                break;
        }
        const brandsDialogData: IViewBrandsDialogData = {
            field,
            brandIds
        };

        blurActiveElement();
        this.dialog.open(LocationManagementViewBrandsDialogComponent, {
            data: brandsDialogData,
            width: this.viewBrandsDialogWidth,
            autoFocus: false,
            restoreFocus: false
        });
    }

    navigateBack(): void {
        const navigationFromLayoutPanel = this.stateStorageService.getLayoutState();
        const previousState = this.stateStorageService.getPreviousState();
        if (this.navigationFromSizePanel) {
            this.router.navigate(['/location-size/overview'], {
                state: { location: this.locationDetails, period: this.period }
            });
        } else if (navigationFromLayoutPanel?.url) {
            const url = navigationFromLayoutPanel.url;
            this.stateStorageService.resetLayoutState();
            this.router.navigate([url]);
        } else if (previousState?.name) {
            this.stateStorageService.resetPreviousState();
            this.router.navigate([previousState?.name], {state: { locationId: previousState?.params}});
        } else {
            this.locationFormService.navigateBack();
        }
    }

    closeOrganicGrowthSubscription(): void {
        if (!this.organicGrowthSubscription) {
            return;
        }
        this.organicGrowthSubscription.unsubscribe();
    }

    ngOnDestroy(): void {
        this.closeOrganicGrowthSubscription();
    }

    private getOrganicGrowthDataSubscription(locationId: number): Subscription {

        return this.organicGrowthCommonService.getOrganicGrowthIdByLocation({ locationId })
		  .pipe(takeUntilDestroyed(this.destroyRef))
		  .subscribe({
		    next: (resp) => {
		      if (resp) {
		        const organicGrowthPanelData : IPanel = {
		          id: resp,
		          mode: RIGHT_PANEL_OPENING_MODS.VIEW
		        };
                this.router.navigate(['organic-growth/overview'], {
                    state: { organicGrowthPanelData  },
                });
		      } else {
		        this.helperService.triggerSnackBar(LOCATION_NOT_AVAILABLE_ORGANIC_GROWTH, 5, 'dismissable');
		      }
		    },
		    error: () => {
		      this.helperService.triggerSnackBar(OPERATION_NOT_AVAILABLE, 5, 'dismissable');
		    }
		  });
	}
}
