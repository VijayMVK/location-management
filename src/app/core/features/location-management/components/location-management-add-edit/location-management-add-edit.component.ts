import { Component, DestroyRef, HostListener, inject, OnDestroy, OnInit, QueryList, ViewChild, ViewChildren} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AbstractControl, FormControl, FormGroup, UntypedFormArray, UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Observable, ReplaySubject, Subject, combineLatest, forkJoin, firstValueFrom, filter, debounceTime } from 'rxjs';
import { MatCheckboxChange, MatCheckbox } from '@angular/material/checkbox';
import { MatDatepicker } from '@angular/material/datepicker';
import { MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';
import { MatSelect } from '@angular/material/select';
import { MatTableDataSource } from '@angular/material/table';
import { LocationManagementFormHelper as FormHelper } from '../../services/location-management-form.helper';
import { LocationManagementAddEditStoreService as Store } from './location-management-add-edit.store.service';
import { LocationManagementAddEditService } from '../../services/location-management-add-edit.service';
import { LocationManagementActionsDialogComponent } from '../location-management-actions-dialog/location-management-actions-dialog.component';
import { DUFRY_GROUP, GLOBAL_NAME_CONCATENATION_MAX_SIZE, GLOBAL_NAME_PREFIX_DEFAULT_VALUE, GLOBAL_NAME_SUFFIX_DEFAULT_VALUE, KEYS_ALLOWED_OVER_MAX_LIMIT, LOCATION_ACTIONS, REQUEST_STATUS, NOT_APPLICABLE } from 'app/shared/constants/location-management-general.constants';
import { LocationManagementReasonsDialogComponent } from '../location-management-reasons-dialog/location-management-reasons-dialog.component';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { BUSINESS_TYPE, LOCATION_BRANDS, LOCATION_STATUS, LOCATION_TYPES, GENERAL_SALES_TYPES, TAXATION_TYPE } from 'app/shared/constants/location-management-form.constants';
import { ILocationDataSubject } from 'app/shared/models/data-subject.model';
import { ICountry, IManagementCountry } from 'app/shared/models/country.model';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import {
    GLOBAL_SHOP_CODE_REQUIRED_FIELDS_DUFRY_GROUP,
    GLOBAL_SHOP_CODE_REQUIRED_FIELDS_NON_DUFRY_GROUP,
    TBC,
    TBC0,
    WORKING_DAYS_DEFAULT_VALUES
} from 'app/shared/constants/location-management-form-fields.constants';
import { LocationManagementHistoryDialogService } from '../../services/location-management-history-dialog.service';
import { LocationManagementApplicabilityService } from 'app/core/features/location-management/services/location-management-applicability.service';
import { StickyHeaderService } from 'app/shared/services/sticky-header.service';
import { LocationManagementVisibilityService } from 'app/core/features/location-management/services/location-management-visibility.service';
import {
    COMPANY_NOT_PRESENT,
    COUNTRY_HAS_NO_BRANCHES,
    FIELDS_CORRECTLY_FILLED_IN,
    VALIDATION_ERRORS_MESSAGE
} from 'app/shared/constants/location-management-messages.constants';
import { NgSelectComponent, NgHeaderTemplateDirective, NgOptionTemplateDirective, NgMultiLabelTemplateDirective } from '@ng-select/ng-select';
import { LocationManagementOptionsEditabilityService } from 'app/core/features/location-management/services/location-management-options-editability.service';
import { ClipboardService } from 'ngx-clipboard';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { LOCATION_PROFILES } from 'app/shared/constants/location-form-profiles.constants';
import { LocationManagementActionsService } from 'app/core/features/location-management/services/location-management-actions.service';
import { UnitsOfMeasureBroadcastService } from 'app/shared/components/units-of-measure/units-of-measure-broadcast.service';
import { AlertService } from 'app/core/services/alert.service';
import { CountryISO } from 'app/shared/enums/country-iso.enum';
import { IBranch } from 'app/shared/models/branch.model';
import { HttpResponse } from '@angular/common/http';
import { IGlobalShopCodeParams } from 'app/shared/models/global-shop-code-params.model';
import { IAirport } from 'app/shared/models/airport.model';
import { ILocationTransfer } from 'app/shared/models/location-transfer-model';
import { ILookup } from 'app/shared/models/lookup.model';
import { LocationManagementFormDataService } from '../../services/location-management-form-data.service';
import { LocationManagementTooltipService } from '../../services/location-management-tooltip.service';
import { ILocationHistory, ITransitLocationParams, ISaveMethodParams, ISaveObservables, ICustomEvent, ISearchEvent, ICityParams, IOperationParams, ILocationValidationErrors } from 'app/shared/models/location-management-response-models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LOCATION_CAROUSEL_ITEMS } from 'app/shared/constants/location-carousel.constants';
import { CompanyStatusWarningDialogComponent } from '../company-status-warning-dialog/company-status-warning-dialog.component';
import { _cloneDeep } from 'app/shared/services/lodash-utils/utils';
import { LocationSizePanelService } from 'app/core/features/location-size/services/location-size-panel.service';
import { GetAdjacentFieldPipe } from 'app/shared/pipes/get-adjacent-field.pipe';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { PreventUnwantedKeysDirective } from 'app/shared/directives/prevent-unwanted-keys.directive';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { SuccessfulSaveDialogComponent } from '../successful-save-dialog/successful-save-dialog.component';
import { LocationManagementMandatoryService } from '../../services/location-management-mandatory.service';
import { NgFor, NgClass, NgTemplateOutlet, NgStyle, NgSwitch, NgSwitchCase, NgSwitchDefault } from '@angular/common';
import { MatIconButton, MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatMenuTrigger, MatMenu, MatMenuItem } from '@angular/material/menu';
import { MatIcon } from '@angular/material/icon';
import { JhiAlertComponent } from '../../../../components/alert/alert.component';
import { MatAccordion, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle } from '@angular/material/expansion';
import { CheckboxModule } from 'primeng/checkbox';
import { MatFormField } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { LocationManagementGlobalNameOverlayComponent } from './location-management-global-name-overlay/location-management-global-name-overlay.component';
import { StatusPipe } from '../../../../../shared/pipes/status.pipe';
import { SaveAsDraftPipe } from '../../../../../shared/pipes/save-as-draft.pipe';
import { SaveAsDraftTooltipPipe } from 'app/shared/pipes/save-as-draft-tooltip.pipe';
import { PlaceholderPipe } from 'app/shared/pipes/placeholder.pipe';
import { HasLocationCellErrorPipe } from 'app/shared/pipes/has-location-cell-error.pipe';
import { HasLocationGroupErrorPipe } from 'app/shared/pipes/has-location-group-error.pipe';
import { LocationHistoryClassPipe } from 'app/shared/pipes/location-history-class.pipe';
import { FieldLabelWithMandatoryStarPipe } from 'app/shared/pipes/field-label-with-mandatory-star.pipe';
import { LocationFieldTooltipPipe } from 'app/shared/pipes/location-field-tooltip.pipe';
import { LocationAllOptionsSelectedPipe } from 'app/shared/pipes/location-all-options-selected.pipe';
import { LocationOptionSelectedPipe } from 'app/shared/pipes/location-option-selected.pipe';
import { ICompanyForLocation } from 'app/shared/models/company-for-location.model';
import { CompanyManagementAddEditService } from 'app/core/features/company-management/services/company-management-add-edit.service';
import { ICompanyDetails } from 'app/core/features/company-management/models/company-details.model';
import { LocationManagementCopyStoreService } from '../../services/location-management-copy-store.service';
import { ILocationRelation } from 'app/shared/models/location-relation.model';
import { UrlStateService } from 'app/shared/services/url-state.service';
import { LOCATION_SCHEDULE_SECTION_NAME, LOCATION_STATUS_FIELD } from '../../costants/location-management-form-sections/location-schedule-section';
import { LocationScheduleSectionComponent } from '../location-schedule-section/location-schedule-section.component';
import { RadioGroupFieldComponent } from '../field-components/radio-group-field/radio-group-field.component';
import { AutocompleteFieldComponent } from '../field-components/autocomplete-field/autocomplete-field.component';
import { DropdownFieldComponent } from '../field-components/dropdown-field/dropdown-field.component';
import { DefaultInputFieldComponent } from '../field-components/default-input-field/default-input-field.component';
import { LOCATION_CHARACTERISTICS_SECTION_NAME } from '../../costants/location-management-form-sections/location-characteristics-section';
import { LocationCharacteristicsSectionComponent } from '../location-characteristics-section/location-characteristics-section.component';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { FieldErrorMessageComponent } from '../field-components/field-error-message/field-error-message.component';
import { ComponentType } from '@angular/cdk/portal';
import { HelperService } from 'app/core/services/helper.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { LocationFormSection } from 'app/shared/models/form-section.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { IRegion } from 'app/shared/models/region.model';
import { blurActiveElement } from 'app/shared/utils/focus.util';
import { moment } from 'app/shared/services/moment-util';
import { GroupedAutocompleteFieldComponent } from '../field-components/grouped-autocomplete-field/grouped-autocomplete-field.component';
import { LOCATION_REPORTING_ATTRIBUTES_SECTION_NAME } from '../../costants/location-management-form-sections/location-reporting-attributes-section';
import { LmReportingAttributesComponent } from '../lm-reporting-attributes/lm-reporting-attributes.component';

export const WARNING_DIALOG_WIDTH = '700px';
export type LocationDetailsWithFlattenedRelations = ILocationDetails & {
    predecessor?: ILocationRelation[];
    successor?: ILocationRelation[];
    parent?: ILocationRelation[];
    children?: ILocationRelation[];
    copyActionId?: number;
};

@Component({
    selector: 'jhi-location-management-add-edit',
    templateUrl: './location-management-add-edit.component.html',
    styleUrl: 'location-management-add-edit.component.scss',
    standalone: true,
    imports: [LocationScheduleSectionComponent, LocationCharacteristicsSectionComponent, LmReportingAttributesComponent, RadioGroupFieldComponent, AutocompleteFieldComponent, GroupedAutocompleteFieldComponent, DropdownFieldComponent, DefaultInputFieldComponent, FieldErrorMessageComponent, NgFor, NgClass, MatIconButton, MatTooltip, FaIconComponent, MatButton, MatMenuTrigger, MatMenu, MatMenuItem, MatIcon, JhiAlertComponent, FormsModule, ReactiveFormsModule, NgTemplateOutlet, MatAccordion, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle, NgStyle, NgSwitch, NgSwitchCase, CheckboxModule, NgSwitchDefault, MatFormField, MatInput, NgSelectComponent, NgHeaderTemplateDirective, MatCheckbox, NgOptionTemplateDirective, NgMultiLabelTemplateDirective, OverlayPanelModule, LocationManagementGlobalNameOverlayComponent, StatusPipe, SaveAsDraftPipe, SaveAsDraftTooltipPipe, PlaceholderPipe, GetAdjacentFieldPipe, HasLocationCellErrorPipe, HasLocationGroupErrorPipe, LocationHistoryClassPipe, FieldLabelWithMandatoryStarPipe, LocationFieldTooltipPipe, LocationAllOptionsSelectedPipe, LocationOptionSelectedPipe],
    providers: [GetAdjacentFieldPipe]
})
export class LocationManagementAddEditComponent implements OnInit, OnDestroy {
    @ViewChild('locationScheduleSectionRef') locationScheduleSectionRef?: LocationScheduleSectionComponent;
    @ViewChild('locationCharacteristicsSectionRef') locationCharacteristicsSectionRef?: LocationCharacteristicsSectionComponent;
    @ViewChild('reportingAttributesSectionRef') reportingAttributesSectionRef?: LmReportingAttributesComponent;
    LOCATION_SCHEDULE_SECTION_NAME = LOCATION_SCHEDULE_SECTION_NAME;
    LOCATION_CHARACTERISTICS_SECTION_NAME = LOCATION_CHARACTERISTICS_SECTION_NAME;
    LOCATION_REPORTING_ATTRIBUTES_SECTION_NAME = LOCATION_REPORTING_ATTRIBUTES_SECTION_NAME;
    FormHelper = FormHelper;

    private readonly activatedRoute = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly locationManagementAddEditService = inject(LocationManagementAddEditService);
    locationFormService = inject(LocationFormService);
    locationManagementTooltipService = inject(LocationManagementTooltipService);
    locationManagementFormDataService = inject(LocationManagementFormDataService);
    locationManagementOptionsEditabilityService = inject(LocationManagementOptionsEditabilityService);
    locationManagementPermissionsService = inject(LocationManagementPermissionsService);
    locationManagementVisibilityService = inject(LocationManagementVisibilityService);
    private readonly locationManagementMandatoryService = inject(LocationManagementMandatoryService);
    private readonly locationManagementHistoryDialogService = inject(LocationManagementHistoryDialogService);
    locationManagementActionsService = inject(LocationManagementActionsService);
    private readonly locationManagementApplicabilityService = inject(LocationManagementApplicabilityService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    locationSizePanelService = inject(LocationSizePanelService);
    unitsOfMeasureBroadcastService = inject(UnitsOfMeasureBroadcastService);
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    stickyHeaderService = inject(StickyHeaderService);
    private readonly alertService = inject(AlertService);
    helperService = inject(HelperService);
    private readonly formBuilder = inject(UntypedFormBuilder);
    dialog = inject(MatDialog);
    readonly store: Store = inject(Store);
    private readonly clipboardService = inject(ClipboardService);
    private readonly getAdjacentFieldPipe = inject(GetAdjacentFieldPipe);
    private readonly lockUtilsService = inject(LockUtilsService);
    private readonly locationManagementCopyStoreService: LocationManagementCopyStoreService = inject(LocationManagementCopyStoreService);
    private readonly urlStateService: UrlStateService = inject(UrlStateService);
    private readonly unitsOfMeasureService = inject(UnitsOfMeasureService);

    @ViewChildren('dropdown') dropdownList: QueryList<MatSelect>;
    @ViewChildren('picker') pickerList: QueryList<MatDatepicker<Date>>;
    @ViewChildren('ngSelect') ngSelectList: QueryList<NgSelectComponent>;

    private readonly destroyRef = inject(DestroyRef);
    private readonly locationScheduleReady$ = new ReplaySubject<boolean>(1);
    private readonly locationCharacteristicsReady$ = new ReplaySubject<boolean>(1);
    private readonly reportingAttributesReady$ = new ReplaySubject<boolean>(1);
    private readonly updateAfterGetExistentLocation$ = new Subject<ILocationValidationErrors | null>();
    private dutyPaidBusinessTypeLvl2SuggestionApplied = false;

    COUNTRY_HAS_NO_BRANCHES = COUNTRY_HAS_NO_BRANCHES;
    COMPANY_NOT_PRESENT = COMPANY_NOT_PRESENT;
    FIELDS_CORRECTLY_FILLED_IN = FIELDS_CORRECTLY_FILLED_IN;
    BUSINESS_TYPE = BUSINESS_TYPE;

    requestStatus = REQUEST_STATUS.NEW;
    sections: LocationFormSection[];
    addEditForm: UntypedFormGroup = new UntypedFormGroup({});
    expandedTabs: boolean[] = [];
    reasonsList: any[] = [];
    historyDialogWidth = '700px';
    reasonsDialogWidth = '1000px';
    saveDialogWidth = '600px';
    LOCATION_ACTIONS = LOCATION_ACTIONS;
    headers = [{ id: 1, name: 'stickyHeader' }, { id: 2, name: 'nonStickyHeader' }];
    defaultPhoneCountry = '';
    workingDaysDataSource: MatTableDataSource<any> = new MatTableDataSource();

    leavePageAutomatically: boolean;
    hasBeenCopied: boolean;
    numberOfTotalBrands: number;
    numberOfTotalFbBrands: number;
    headerLabel: string;
    displayCopyIcon: boolean;
    isSaveVisible: boolean;
    isSubmitForApprovalVisible: boolean;
    isApproveVisible: boolean;
    isOtherActionsVisible: boolean;
    shouldLeaveEditPage: boolean;
    unitOfMeasure: string;
    globalShopCodeRequiredFields: string[];
    globalNamePrefix: string;
    globalNameSuffix: string;
    globalNameHint: string;
    isLengthExceeded: boolean;

    companyAddEditService: CompanyManagementAddEditService = inject(CompanyManagementAddEditService);
    copiedLocationId: number;
    copyTypeId: number;

    @HostListener('window:scroll', ['$event'])
    onWindowScroll($event) {
        this.locationFormService.closeSelectableFields(this.dropdownList, $event);
        this.locationFormService.closeSelectableFields(this.pickerList, $event);
        this.locationFormService.closeSelectableFields(this.ngSelectList, $event);
        this.stickyHeaderService.switchBetweenStickyAndNonStickyHeader();
    }

    constructor() {
        combineLatest([
            this.updateAfterGetExistentLocation$,
            this.locationScheduleReady$,
            this.locationCharacteristicsReady$,
            this.reportingAttributesReady$
            ])
            .pipe(
                filter(([, isScheduleReady, isCharacteristicsReady, isReportingAttributesReady]) => isScheduleReady && isCharacteristicsReady && isReportingAttributesReady),
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe(([validationErrors]) => {
                this.checkFormAfterInit(validationErrors);
            });

        this.extractCopyParamsFromState();

        this.unitsOfMeasureService.unitOfMeasureChanges$
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(unitOfMeasure => {
                this.unitOfMeasure = unitOfMeasure;
            });
    }

    private extractCopyParamsFromState(): void {
        const navigation = this.router.getCurrentNavigation();
        const state = navigation?.extras.state;
        if (state?.locationId) {
            this.copiedLocationId = state?.locationId;
        }
        if (state?.copyTypeId) {
            this.copyTypeId = state?.copyTypeId;
        }
    }

    ngOnInit() {
        this.store.setIsLocationSupervisor(this.locationManagementPermissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.LOCATION_SUPERVISOR);
        this.locationManagementFormDataService.dataSubject$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.listenToDataChanges(resp);
        });
        queueMicrotask(() => {
            this.forbidUnitOfMeasureChange(true);
        });
        this.activatedRoute.params.subscribe((data: any) => {
            if(this.copiedLocationId && this.copyTypeId) {
                this.locationManagementCopyStoreService.getCopy(this.copiedLocationId, this.copyTypeId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
                    next: resp => {
                        this.prepareFormAfterDetails(resp, []);

                        this.updateAfterGetExistentLocation$.next(null);
                    }
                });
            } else {
                if (data.id) {
                    this.store.setLocationId(data.id);
                }
                this.getLocationDetails();
            }
        });

    }

    getLocationDetails(): void {
        if (this.store.isLocationExistent()) {
            this.lockUtilsService.listenToLockExtension(this.store.locationId()!, RESOURCE_TYPE.LOCATION);
            const getLocationDetails: Observable<ILocationDetails> = this.locationManagementAddEditService.getLocationDetails(this.store.locationId()!);
            const getHistoryDetails: Observable<ILocationHistory[]> = this.locationManagementAddEditService
            .getHistory({
                fieldName: LOCATION_STATUS_FIELD,
                locationId: this.store.locationId()!
            });

            forkJoin([getLocationDetails, getHistoryDetails])
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe(resp => {
                    const [locationDetailsResponse, historyResponse] = [...resp];
                    this.updateAfterGetExistentLocation(locationDetailsResponse, historyResponse);
            });
        } else {
            this.updateAfterNewLocation();
        }
    }

    updateAfterNewLocation(): void {
        this.updateTitle();
        this.store.updateRequestData({
            workingDays: WORKING_DAYS_DEFAULT_VALUES,
            locationOperationalSize: { totalOperationalSpace: 0, effectiveDate: '' }
        });

        this.workingDaysDataSource = new MatTableDataSource<any>(this.store.requestData().workingDays);
        this.getSectionsAndFields();
        this.setFieldsEditability();
        this.locationScheduleSectionRef?.setFieldEditability();
        this.setSubcontractorDefaultValue();
        this.locationScheduleSectionRef?.setIs24HoursDefaultValue();
        this.setSapSiteGroupingRequiredDefaultValue();
        this.reportingAttributesSectionRef?.setFranchiseDefaultValue();
        this.mapCountryToContactPhoneNumber();
        this.setActionsVisibility();
        this.unitsOfMeasureService.getUnitOfMeasure().subscribe();
    }

    private updateAfterGetExistentLocation(locationDetailsResponse: ILocationTransfer, historyResponse: ILocationHistory[]): void {
        this.locationManagementAddEditService
            .getLocationValidations(this.store.locationId()!)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: validationErrors => {
                    this.prepareFormAfterDetails(locationDetailsResponse, historyResponse);
                    this.updateAfterGetExistentLocation$.next(validationErrors);
                },
                error: err => {
                    this.alertService.error(err?.error?.message ?? 'Validation request failed', null, null);
                    this.prepareFormAfterDetails(locationDetailsResponse, historyResponse);
                    this.triggerSnackbar();
                    this.setActionsVisibility();
                }
            });
    }

    onLocationScheduleReady(): void {
        this.locationScheduleReady$.next(true);
    }
    onLocationCharacteristicsReady(): void {
        this.locationCharacteristicsReady$.next(true);
    }
    onReportingAttributesReady(): void {
        this.reportingAttributesReady$.next(true);
    }

    private prepareFormAfterDetails(locationDetailsResponse: ILocationTransfer, historyResponse: ILocationHistory[]): void {
        const requestData = this.locationFormService.mapLocationDetailsToForm(locationDetailsResponse);
        this.store.setRequestData(requestData);
        this.getExternalMultiBrandsById();
        this.getExternalFbMultiBrandsById();

        this.workingDaysDataSource = new MatTableDataSource<any>(this.store.requestData().workingDays);
        this.requestStatus = this.store.requestData().requestStatus;
        this.locationFormService.setLatestLocationStatusFromHistory(this.store.requestData(), historyResponse);
        this.setLastLocationStatus();
        this.setReasonsList();
        this.getSectionsAndFields();
        this.updateTitle();
        this.setFieldValuesToBeUppercase();
        this.mapCountryToContactPhoneNumber();
        this.setFieldsEditability();
        this.locationScheduleSectionRef?.setFieldEditability();
        this.unitsOfMeasureService.getUnitOfMeasure().subscribe();
        this.disableCopiedFields();
        this.initializeGlobalShopCodeForCopiedLocation();
    }

    private initializeGlobalShopCodeForCopiedLocation(): void {
        if (!this.store.requestData()?.wasCopied) {
            return;
        }

        const currentGroup = this.addEditForm.get('group')?.value ?? this.store.requestData()?.group;
        if (currentGroup) {
            this.setGlobalShopCodeRequiredFields(currentGroup);
        }

        this.updateGlobalShopCode();
    }

    private disableCopiedFields(): void {
        if (this.store.isLocationSupervisor() || !this.store.requestData()?.fixedAttributes?.length) {
            return;
        }

        for (const attribute of this.store.requestData().fixedAttributes) {
            const control = FormHelper.resolveFixedAttributeControl(attribute, this.addEditForm, this.store.fields);
            control?.disable({ emitEvent: false });
        }
    }

    private filterValidationErrors(validationErrors: { [key: string]: string }): { [key: string]: string } {
        if (!validationErrors || !this.store.fields?.length) {
            return {};
        }

        const fieldNames = this.getVisibleFieldNames();
        const lowerToOriginal = FormHelper.createLowerToOriginalMap(fieldNames);

        return FormHelper.getFilteredValidationErrors(validationErrors, lowerToOriginal);
    }

    private getVisibleFieldNames(): string[] {
        return this.store.fields
            .filter(field=>
                this.locationManagementVisibilityService.isFieldVisible(
                    field,
                    this.store.requestData(),
                    this.store.isFormInFinalStatus(),
                    this.addEditForm
                )
            )
            .map(f => f.field)
            .filter(Boolean);
    }

    forbidUnitOfMeasureChange(shouldForbid: boolean): void {
        this.unitsOfMeasureBroadcastService.emitForbidUnitOfMeasureChange(shouldForbid);
    }

    private setActionsVisibility(): void {
        this.isSaveVisible = this.locationManagementActionsService.isSaveVisible(this.store.requestData());
        this.isSubmitForApprovalVisible = this.locationManagementActionsService.isSubmitForApprovalVisible(this.store.requestData());
        this.isApproveVisible = this.locationManagementActionsService.isApproveVisible(this.store.requestData());
        this.isOtherActionsVisible = this.locationManagementActionsService.isOtherActionsVisible(this.store.requestData());
    }

    copyCodeToClipboard() {
        const globalCodeField = this.store.fields.find(f => f.field === 'globalCode');
        this.copyToClipboard(globalCodeField);
    }

    private setFieldsEditability(): void {
        this.setBranchEditability();
        this.setBackOfficeEditability();
        this.setDistributionCenterEditability();
        this.setHudsonConceptEditability();
        this.setAirportEditability();
        this.setBusinessTypeLevel2Editability();
        this.setTerminalEditability();
        this.setSecurityZoneEditability();
        this.locationCharacteristicsSectionRef?.setTotalOperationalSpaceEditability();
        this.setBusinessTypeEditability();
        this.setServiceFormatEditability();
        this.setKitchenConceptEditability();
        this.setLocationBrandEditability();
        this.setAvoltaBrandEditability();
        this.setHybridFlagEditability();
        this.setHybridTypeEditability(false);
        this.setAvoltaFbBrandEditability();
        this.setRetailMonoBrandEditability();
        this.setFbMonoBrandEditability();
        this.setExternalMultiBrandEditability();
        this.setExternalFbMultiBrandEditability();
        this.reportingAttributesSectionRef?.setContractEndDateEditability();
        this.reportingAttributesSectionRef?.setFranchiseEditability();
        this.setLocalStoreCodeFBEditability();
        this.setSapSiteGroupingRequiredEditability();
        this.setTaxationTypeEditability();
        this.reportingAttributesSectionRef?.setWsrl1Editability();
        this.reportingAttributesSectionRef?.setWsrl2Editability();
        this.setGlobalNameEditability();
        this.setCFINEditability();
        this.setLocalSiteCodeEditability();
        this.setSapSiteCodeEditability();
        this.enforceDisabledStateForGreyedOutFields();
        this.enableKitchenFieldsForSupervisor();
    }

    onAdjacentFieldChange(fields: LocationAddEditFormField[], fieldName: string, adjacentFieldName: string): void {
        switch (fieldName) {
            case 'hfmShopCode':
                this.setCFINEditability(fields, adjacentFieldName);
                break;
            case 'localShopCode':
                this.setLocalSiteCodeEditability(fields, adjacentFieldName);
                break;
            case 'sapSiteCode':
                this.setSapSiteCodeEditability(fields, adjacentFieldName);
                break;
            default:
                break;
        }

        const mainField = fields?.find(field => field.field === fieldName);
        if (mainField) {
            this.removeFormError(mainField);
        }

        const adjacentField = fields?.find(field => field.field === adjacentFieldName);
        if (adjacentField) {
            this.removeFormError(adjacentField);
        }
    }

    private enforceDisabledStateForGreyedOutFields(): void {
        for (const field of this.store.fields) {
            if (!field || field.inputType === 'label') {
                continue;
            }

            if (this.isFieldDisabled(field)) {
                field.formControl?.disable({ emitEvent: false });
            }

            if (field.subFields?.length) {
                for (const subfield of field.subFields) {
                    if (this.isFieldDisabled(subfield)) {
                        subfield.formControl?.disable({ emitEvent: false });
                    }
                }
            }
        }
    }

    setBranchEditability(): void {
        const branchField = this.store.fields.find(f => f.field === 'branch');
        if (this.store.isFixedAttributeField(branchField)) {
            return;
        }
        const branchCtrl = this.addEditForm.controls['branch'];

        if (!this.locationManagementApplicabilityService.isBranchApplicable(this.store.requestData(), this.addEditForm) || this.hasOnlyOneBranchAvailable()) {
            branchCtrl.disable({ emitEvent: false });
        } else {
            branchCtrl.enable({ emitEvent: false });
        }
    }

    setBackOfficeEditability(): void {
        const backOfficeField = this.store.fields.find(f => f.field === 'backOffice');
        if (this.store.isFixedAttributeField(backOfficeField)) {
            return;
        }
        const backOfficeCtrl = this.addEditForm.controls['backOffice'];

        if (!this.locationManagementApplicabilityService.isBackOfficeApplicable(this.store.requestData(), this.addEditForm) || this.selectedBranchHasNoBackOffices() || this.hasOnlyOneBackOfficeAvailable()) {
            backOfficeCtrl.disable({ emitEvent: false });
        } else {
            backOfficeCtrl.enable({ emitEvent: false });
        }
    }

    setTaxationTypeEditability(): void {
        const taxationTypeCtrl = this.addEditForm.controls['taxationType'];
        const taxationTypeField = this.store.fields.find(f => f.field === 'taxationType');

        if (this.store.isFixedAttributeField(taxationTypeField)) {
            return;
        }

        if (this.store.isMarkedAsDisabledInProfile(taxationTypeField)) {
            taxationTypeCtrl.disable();
            return;
        }

        if (this.isKitchenLocationType()) {
            // Auto-default Not Applicable only when the field is locked for non-Supervisor roles.
            // Supervisor may clear/change these values; do not repopulate on editability refresh.
            if (this.isKitchenLockedField('taxationType')) {
                if (!taxationTypeCtrl.value) {
                    taxationTypeCtrl.setValue(TAXATION_TYPE.NOT_APPLICABLE, { emitEvent: false });
                }
                taxationTypeCtrl.disable({ emitEvent: false });
            } else {
                taxationTypeCtrl.enable({ emitEvent: false });
            }
            return;
        }

        if (this.parentFieldIsEmpty(taxationTypeField)) {
            this.setSapSiteGroupingRequiredDefaultValue();
            taxationTypeCtrl.reset(null, { emitEvent: false });
            taxationTypeCtrl.disable({ emitEvent: false });
        } else {
            taxationTypeCtrl.enable({ emitEvent: false });
        }
    }

    setSapSiteGroupingRequiredEditability(): void {
        const sapSiteGroupingRequiredCtrl = this.addEditForm.controls['sapSiteGroupingRequired'];
        const sapSiteGroupingRequiredField = this.store.fields.find(f => f.field === 'sapSiteGroupingRequired');
        if (this.store.isFixedAttributeField(sapSiteGroupingRequiredField)) {
            return;
        }

        if (this.store.isMarkedAsDisabledInProfile(sapSiteGroupingRequiredField)) {
            sapSiteGroupingRequiredCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isSapSiteGroupingRequiredApplicable(this.store.requestData())) {
            sapSiteGroupingRequiredCtrl.enable();
        } else {
            this.setSapSiteGroupingRequiredDefaultValue();
            sapSiteGroupingRequiredCtrl.disable();
        }
    }

    setBusinessTypeEditability(): void {
        const businessType = this.addEditForm.controls['businessType'];
        const businessTypeField = this.store.fields.find(f => f.field === 'businessType');
        if (this.store.isFixedAttributeField(businessTypeField)) {
            return;
        }
        if (this.locationManagementApplicabilityService.isBusinessTypeApplicable(this.store.requestData())) {
            businessType.enable({ emitEvent: false });
        } else {
            businessType.disable({ emitEvent: false });
        }
    }

    setGlobalNameEditability(): void {
        const globalNameCtrl = this.addEditForm.controls['globalName'];
        const globalNameField = this.store.fields.find(f => f.field === 'globalName');

        if (this.store.isMarkedAsDisabledInProfile(globalNameField)) {
            globalNameCtrl.disable({ emitEvent: false });
            return;
        }

        if (this.locationManagementApplicabilityService.isGlobalNameEditable(this.store.requestData())) {
            globalNameCtrl.enable({ emitEvent: false });
        } else {
            globalNameCtrl.disable({ emitEvent: false });
        }
    }

    setCFINEditability(fields?: LocationAddEditFormField[], fieldName?: string): void {
        const field = fields && fieldName ? this.getAdjacentFieldPipe.transform(fields, fieldName) : undefined;
        if (this.store.isFixedAttributeField(field)) {
            return;
        }
        const hfmShopCodeField = this.store.fields.find(f => f.field === 'hfmShopCode');
        if (this.parentFieldIsEmpty(hfmShopCodeField)) {
            return;
        }
        const hfmShopCodeCtrl = this.addEditForm.controls['hfmShopCode'];
        const cfinUnknownCtrl = this.addEditForm.controls['cfinUnknown'];
        const cfinUnknownField = this.store.fields.find(f => f.field === 'cfinUnknown');
        if (cfinUnknownField && !this.isFieldDisabled(cfinUnknownField)) {
            cfinUnknownCtrl.enable({ emitEvent: false });
        }
        if (cfinUnknownCtrl.value || (!field && hfmShopCodeCtrl.value === TBC)) {
            cfinUnknownCtrl.setValue(true);
            hfmShopCodeCtrl.setValue(TBC);
            hfmShopCodeCtrl.disable({ emitEvent: false });
        } else {
            hfmShopCodeCtrl.setValue(field ? '' : this.store.requestData().hfmShopCode);
            hfmShopCodeCtrl.enable({ emitEvent: false });
        }
        if (field) {
            const warningField = this.store.fields?.find(field => field?.field === 'hfmShopCode');
            warningField.warning = '';
        }
    }

    setLocalSiteCodeEditability(fields?: LocationAddEditFormField[], fieldName?: string): void {
            const field = fields && fieldName ? this.getAdjacentFieldPipe.transform(fields, fieldName) : undefined;
            const localShopCodeField = this.store.fields.find(f => f.field === 'localShopCode');
            if (this.parentFieldIsEmpty(localShopCodeField)) {
                return;
            }
            const localShopCodeCtrl = this.addEditForm.controls['localShopCode'];
            const localSiteCodeUnknownCtrl = this.addEditForm.controls['localSiteCodeUnknown'];
            const localSiteCodeUnknownField = this.store.fields.find(f => f.field === 'localSiteCodeUnknown');
            if (localSiteCodeUnknownField && !this.isFieldDisabled(localSiteCodeUnknownField)) {
                localSiteCodeUnknownCtrl.enable({ emitEvent: false });
            }
            if (localSiteCodeUnknownCtrl.value || (!field && localShopCodeCtrl.value === TBC)) {
                this.changeVariableInputField('localShopCode', 'text');
                localSiteCodeUnknownCtrl.setValue(true);
                localShopCodeCtrl.setValue(TBC);
                localShopCodeCtrl.disable({ emitEvent: false });
            } else {
                localShopCodeCtrl.setValue(field ? '' : this.store.requestData().localShopCode);
                localShopCodeCtrl.enable({ emitEvent: false });
            }
            if (field) {
                const warningField = this.store.fields?.find(field => field?.field === 'localShopCode');
                warningField.warning = '';
            }
        }

        setSapSiteCodeEditability(fields?: LocationAddEditFormField[], fieldName?: string): void {
            const field = fields && fieldName ? this.getAdjacentFieldPipe.transform(fields, fieldName) : undefined;
            const sapSiteCodeField = this.store.fields.find(f => f.field === 'sapSiteCode');
            if (this.parentFieldIsEmpty(sapSiteCodeField)) {
                return;
            }

            const sapSiteCodeCtrl = this.addEditForm.controls['sapSiteCode'];
            const sapSiteCodeUnknownCtrl = this.addEditForm.controls['sapSiteCodeUnknown'];
            const sapSiteCodeUnknownField = this.store.fields.find(f => f.field === 'sapSiteCodeUnknown');

            if (sapSiteCodeUnknownField && !this.isFieldDisabled(sapSiteCodeUnknownField)) {
                sapSiteCodeUnknownCtrl.enable({ emitEvent: false });
            }

            if (sapSiteCodeUnknownCtrl.value || (!field && sapSiteCodeCtrl.value === TBC0)) {
                sapSiteCodeUnknownCtrl.setValue(true);
                sapSiteCodeCtrl.setValue(TBC0);
                sapSiteCodeCtrl.disable({ emitEvent: false });
            } else {
                sapSiteCodeCtrl.setValue(field ? '' : this.store.requestData().sapSiteCode);
                sapSiteCodeCtrl.enable({ emitEvent: false });
            }

            if (field) {
                const warningField = this.store.fields?.find(field => field?.field === 'sapSiteCode');
                warningField.warning = '';
            }
        }

    getSectionsAndFields(): void {
        this.findProfileByRoleAndStatus();
        this.sections = _cloneDeep(this.locationFormService.getFormSections());
        this.expandedTabs = this.helperService.initializeExpandedTabs(this.sections.length);
        this.store.setFields(this.sections.flatMap(s => s.fields));
        this.addEditForm = this.locationFormService.initFormControls(this.store.fields, this.store.requestData(), this.formBuilder, this.store.profile());
        this.disableFieldsByProfile();
        this.locationManagementFormDataService.loadInitialData(this.store.requestData());

        this.locationScheduleSectionRef?.workingDaysTableRef?.mapWorkingDaysTableColumns();
        this.locationScheduleSectionRef?.listenToLocationStatusChanges();

        this.setFieldValuesToBeUppercase();
        this.disableAllChildFields();
        this.onFormChange();
        this.listenToFieldsChanges();
        this.updateNamePrefix();
        this.updateNameSuffix();
        if (!this.addEditForm.controls['localStoreName'].value && !this.store.requestData().requestStatus) {
            this.copyFormValue('globalName', 'localStoreName');
        }
    }

    listenToFieldsChanges(): void {
        this.listenToCountryChanges();
        this.listenToRegionChanges();
        this.listenToBranchChanges();
        this.listenToBackOfficeChanges();
        this.listenToNameChanges();
        this.listenToGroupChanges();
        this.listenToBusinessTypeChanges();
        this.listenToHybridFlagChanges();
        this.listenToAirportChanges();
        this.listenToChannelChanges();
        this.listenToLocalShopCodeChanges();
        this.listenToSapSiteCodeChanges();
        this.listenToErpTypeChanges();
        this.listenToTerminalPassengerTypeChanges();
        this.listenToSalesTypeChanges();
        this.listenToLocationBrandChanges();
        this.listenToOperationChanges();
        this.listenToTaxationTypeChanges();
    }

    private listenToLocationBrandChanges(): void {
        this.addEditForm.get('locationBrand').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.clearLocationBrandFields();
        });
    }

    private listenToTerminalPassengerTypeChanges(): void {
        this.addEditForm.get('terminalPassengerType').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            if (this.locationManagementApplicabilityService.isSecurityZoneEditable(this.store.requestData())) {
                this.enableOrDisableChildFields('terminalPassengerType');
                this.conditionallyGetSecurityZonesAndPreselect();
            }
        });
    }

    private listenToSalesTypeChanges(): void {
        this.addEditForm.get('salesType').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.enableOrDisableChildFields('salesType');
            this.conditionallyGetTaxationTypesAndPreselect();
            this.conditionallyGetShopGradeAndPreselect();
            this.conditionallyGetLocationBrandAndPreselect();
        });
    }

    private listenToErpTypeChanges(): void {
        this.addEditForm.get('erpType').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.updateNameSuffix();
            this.updateTitle();
            this.updateValueAndValidityForMandatoryByBusinessTypeFields();
            this.enableOrDisableChildFields('erpType');
        });
    }

    private listenToSapSiteCodeChanges(): void {
        this.addEditForm.get('sapSiteCode').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.updateNameSuffix();
            this.updateTitle();
        });
    }

    private listenToLocalShopCodeChanges(): void {
        this.addEditForm.get('localShopCode').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.updateNameSuffix();
            this.updateTitle();
        });
    }

    private listenToAirportChanges(): void {
        this.addEditForm.get('airport').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            if (!!resp && !!resp.id) {
                const terminalField = this.store.fields.find(f => f.field === 'terminal');
                this.clearField(terminalField);
                this.conditionallyGetTerminalsAndPreselect();
                this.conditionallyGetSchengenOptionsAndPreselect();
            }
            this.updateNamePrefix();
            this.updateTitle();
            this.enableOrDisableChildFields('airport');
        });
    }

    private listenToChannelChanges(): void {
        this.addEditForm.get('channel').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            if (!resp || !this.store.requestData().channel) {
                this.resetField('financialShopType');
            }
            if (resp?.code !== LOCATION_TYPES.WAREHOUSE) {
                this.resetWarehouseForDamagedGoods();
            }
        });
    }

    private listenToBusinessTypeChanges(): void {
        this.addEditForm.controls['businessType'].valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.enableOrDisableChildFields('businessType');
            this.updateValueAndValidityForMandatoryByBusinessTypeFields();
            this.conditionallySetDistributionCenter(resp);
            this.conditionallyGetTaxationTypesAndPreselect();
            this.setBusinessTypeLevel2Editability();
            this.conditionallyGetBusinessTypeLevel2AndPreselect();
        });
    }

    private listenToHybridFlagChanges(): void {
        this.addEditForm.controls['hybridFlag'].valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.setHybridTypeEditability(true);
            if (!resp) {
                this.conditionallyGetHybridTypesAndPreselect();
            }

            if (this.locationManagementApplicabilityService.isLocationBrandApplicable(this.store.requestData())) {
                this.resetField('locationBrand');
                this.conditionallyGetLocationBrandAndPreselect();
            }
            const taxationTypeField = this.store.fields.find(f => f.field === 'taxationType');
            if (!this.parentFieldIsEmpty(taxationTypeField)) {
                this.resetField('taxationType');
                this.conditionallyGetTaxationTypesAndPreselect();
            }
        });
    }

    private listenToTaxationTypeChanges(): void {
        this.addEditForm.controls['taxationType'].valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.setBusinessTypeLevel2Editability();
            this.conditionallyGetBusinessTypeLevel2AndPreselect();
        });
    }

    conditionallySetDistributionCenter(businessTypeValue: string): void {
        if ([BUSINESS_TYPE.FB, BUSINESS_TYPE.HYBRID].includes(businessTypeValue) && this.isRadioButtonFieldEmpty('isDistributionCenter')) {
            this.setIsDistributionCenterDefaultValue();
        }
    }

    private listenToRegionChanges(): void {
        this.addEditForm.controls['region'].valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.updateValueAndValidityForMandatoryByBusinessTypeFields();
            this.conditionallyGetSecurityZonesAndPreselect();
            this.conditionallyGetSchengenOptionsAndPreselect();
            this.conditionallyGetTaxationTypesAndPreselect();
            this.conditionallyGetShopGradeAndPreselect();
            this.conditionallyGetSalesTypesAndPreselect();
            this.conditionallyGetLocationBrandAndPreselect();
            this.setBusinessTypeLevel2Editability();
            this.conditionallyGetBusinessTypeLevel2AndPreselect();
            this.enableOrDisableChildFields('region');
            this.setLocalStoreCodeFBEditability();
        });
    }

    conditionallyGetSchengenOptionsAndPreselect(): void {
        const regionCtrl: FormControl = this.addEditForm.get('region') as FormControl;
        const regionValue: IRegion = regionCtrl?.value;

        const schengenFormControl: FormControl = this.addEditForm.get('schengen') as FormControl;
        const schengenValue: ILookup = schengenFormControl?.value;


        if (!!regionValue && !schengenValue && this.locationManagementVisibilityService.isSchengenVisible(this.store.requestData(), this.store.isFormInFinalStatus(), this.addEditForm)) {
            this.locationManagementFormDataService.loadSchengenOptions(this.addEditForm, '', true);
        }
    }

    conditionallyGetTaxationTypesAndPreselect(): void {
        const taxationTypeCtrl: FormControl = this.addEditForm.get('taxationType') as FormControl;
        const taxationTypeValue: IRegion = taxationTypeCtrl?.value;
        const taxationTypeField: LocationAddEditFormField = this.store.fields.find(f => f.field === 'taxationType');

        const businessTypeCtrl: FormControl = this.addEditForm.get('businessType') as FormControl;
        const businessTypeValue: string = businessTypeCtrl?.value;
        const preselect: boolean = businessTypeValue === BUSINESS_TYPE.FB;

        if (!this.parentFieldIsEmpty(taxationTypeField) && !taxationTypeValue && !this.store.requestData().wasCopied) {
            this.locationManagementFormDataService.loadTaxationTypes(this.addEditForm, '', preselect);
        }
    }

    conditionallyGetHybridTypesAndPreselect(): void {
        const hybridFlagCtrl: FormControl = this.addEditForm.get('hybridFlag') as FormControl
        const shouldFetchOptions = (hybridFlagCtrl?.value === false);
        if (shouldFetchOptions) {
            this.locationManagementFormDataService.loadHybridTypes(hybridFlagCtrl?.value, '');
        }
    }

    private getNorthAmericaBusinessContext(): { isNorthAmerica: boolean; businessTypeValue: string; taxationTypeValue: string } {
        const regionCtrl: FormControl = this.addEditForm.get('region') as FormControl;
        const regionValue: IRegion = regionCtrl?.value;
        const isNorthAmerica = regionValue?.code?.toUpperCase() === 'RE3';
        const businessTypeCtrl: FormControl = this.addEditForm.get('businessType') as FormControl;
        const businessTypeValue: string = businessTypeCtrl?.value;
        const taxationTypeCtrl: FormControl = this.addEditForm.get('taxationType') as FormControl;
        const taxationTypeValue: string = taxationTypeCtrl?.value;

        return { isNorthAmerica, businessTypeValue, taxationTypeValue };
    }

    private enableBusinessTypeLevel2IfApplicable(businessTypeLvl2Ctrl: FormControl): void {
        const businessTypeLvl2Field = this.store.fields.find(f => f.field === 'businessTypeLvl2');
        if (this.store.isControlFixed('businessTypeLvl2')) {
            businessTypeLvl2Ctrl.disable({emitEvent: false});
            return;
        }
        if (businessTypeLvl2Ctrl.disabled && !this.store.isMarkedAsDisabledInProfile(businessTypeLvl2Field)) {
            if (this.locationManagementApplicabilityService.isBusinessTypeLevel2Applicable(this.store.requestData(), this.addEditForm)) {
                businessTypeLvl2Ctrl.enable({emitEvent: false});
            }
        }
    }

    conditionallyGetBusinessTypeLevel2AndPreselect(): void {
        const businessTypeCtrl = this.addEditForm.get('businessType') as FormControl;
        const businessTypeLvl2Ctrl = this.addEditForm.get('businessTypeLvl2') as FormControl;
        const businessTypeLvl2Value = businessTypeLvl2Ctrl?.value;
        const businessTypeLvl2Field = this.store.fields.find(f => f.field === 'businessTypeLvl2');

        if (this.store.isControlFixed('businessTypeLvl2')) {
            businessTypeLvl2Ctrl.disable({ emitEvent: false });
            return;
        }

        if (this.parentFieldIsEmpty(businessTypeLvl2Field)) {
            return;
        }

        const { isNorthAmerica, businessTypeValue, taxationTypeValue } =
            this.getNorthAmericaBusinessContext();

        if (!isNorthAmerica || !businessTypeValue) {
            this.loadLevel2IfRequired(
                businessTypeLvl2Value,
                businessTypeValue,
                businessTypeCtrl
            );
            return;
        }

        this.updateBusinessTypeLevel2State(
            businessTypeValue,
            taxationTypeValue,
            businessTypeLvl2Ctrl
        );

        const preselectValue = FormHelper.getPreselectValueForNorthAmerica(
            businessTypeValue,
            taxationTypeValue
        );

        const effectivePreselectValue = this.getEffectivePreselectValue(
            businessTypeValue,
            taxationTypeValue,
            businessTypeLvl2Value,
            preselectValue
        );

        if (effectivePreselectValue || (!businessTypeLvl2Value && businessTypeValue)) {
            this.locationManagementFormDataService.loadBusinessTypesLevel2(
                businessTypeCtrl.value,
                '',
                effectivePreselectValue
            );
        }
    }

    private loadLevel2IfRequired(
        businessTypeLvl2Value: string,
        businessTypeValue: string,
        businessTypeCtrl: FormControl
    ): void {
        if (!businessTypeLvl2Value && businessTypeValue) {
            if (this.isKitchenLocationType() && businessTypeValue === BUSINESS_TYPE.FB) {
                this.locationManagementFormDataService.loadBusinessTypesLevel2(
                    businessTypeCtrl.value,
                    '',
                    BUSINESS_TYPE.FB
                );
            } else {
                this.locationManagementFormDataService.loadBusinessTypesLevel2(
                    businessTypeCtrl.value,
                    ''
                );
            }
        }
    }

    private updateBusinessTypeLevel2State(
        businessTypeValue: string,
        taxationTypeValue: string,
        businessTypeLvl2Ctrl: FormControl
    ): void {
        if (businessTypeValue === BUSINESS_TYPE.FB) {
            if (this.isKitchenLocationType()) {
                this.enableBusinessTypeLevel2IfApplicable(businessTypeLvl2Ctrl);
            } else {
                businessTypeLvl2Ctrl.disable({ emitEvent: false });
            }
            return;
        }

        if (businessTypeValue !== BUSINESS_TYPE.RETAIL || !taxationTypeValue) {
            return;
        }

        if (taxationTypeValue === TAXATION_TYPE.DUTY_FREE) {
            businessTypeLvl2Ctrl.disable({ emitEvent: false });
            return;
        }

        if (
            taxationTypeValue === TAXATION_TYPE.DUTY_PAID ||
            taxationTypeValue === TAXATION_TYPE.NOT_APPLICABLE
        ) {
            this.enableBusinessTypeLevel2IfApplicable(businessTypeLvl2Ctrl);
        }
    }

    private getEffectivePreselectValue(
        businessTypeValue: string,
        taxationTypeValue: string,
        businessTypeLvl2Value: string,
        preselectValue: string
    ): string | undefined {
        if (this.isKitchenLocationType()) {
            return businessTypeLvl2Value ? undefined : preselectValue;
        }

        const isSuggestedOnlyPreselect =
            businessTypeValue === BUSINESS_TYPE.RETAIL &&
            taxationTypeValue === TAXATION_TYPE.DUTY_PAID;

        if (!isSuggestedOnlyPreselect) {
            this.dutyPaidBusinessTypeLvl2SuggestionApplied = false;
            return preselectValue;
        }

        if (businessTypeLvl2Value) {
            this.dutyPaidBusinessTypeLvl2SuggestionApplied = true;
        }

        return businessTypeLvl2Value ||
            this.dutyPaidBusinessTypeLvl2SuggestionApplied
            ? undefined
            : preselectValue;
    }

    conditionallyGetSecurityZonesAndPreselect(): void {
        const regionCtrl: FormControl = this.addEditForm.get('region') as FormControl;
        const regionValue: IRegion = regionCtrl?.value;
        const securityZoneField: LocationAddEditFormField = this.store.fields.find(f => f.field === 'securityZone');
        const securityZoneFormControl: FormControl = this.addEditForm.get('securityZone') as FormControl;
        const securityZoneValue: ILookup = securityZoneFormControl?.value;
        const loadSecurityZones = !this.parentFieldIsEmpty(securityZoneField) && !securityZoneValue;
        const preselect = !!regionValue && regionValue.code !== 'RE3' && this.locationManagementVisibilityService.isSecurityZoneVisible(this.store.requestData());
        if (loadSecurityZones) {
            this.locationManagementFormDataService.loadSecurityZones(this.addEditForm, '', preselect);
        }
    }

    conditionallyGetSalesTypesAndPreselect(): void {
        const locationTypeCtrl: FormControl = this.addEditForm.get('locationType') as FormControl;

        const salesTypeField: LocationAddEditFormField = this.store.fields.find(f => f.field === 'salesType');
        const salesTypeCtrl: FormControl = this.addEditForm.get('salesType') as FormControl;

        const shouldPreselectNotApplicable =
            locationTypeCtrl?.value === LOCATION_TYPES.ADMIN_NO_CONCEPT ||
            locationTypeCtrl?.value === LOCATION_TYPES.KITCHEN;

        if (!this.parentFieldIsEmpty(salesTypeField) && !salesTypeCtrl?.value && shouldPreselectNotApplicable) {
            this.locationManagementFormDataService.loadSalesTypes(this.addEditForm, '', true);
        }
    }

    conditionallyGetOperationsAndPreselect(): void {
        const operationCtrl: FormControl = this.addEditForm.get('operation') as FormControl;
        const operationField: LocationAddEditFormField = this.store.fields.find(f => f.field === 'operation');
        const operationParams: IOperationParams = {
            countryId: this.store.requestData()?.country?.id,
            query: ''
        };
        if (!this.parentFieldIsEmpty(operationField) && !operationCtrl?.value) {
            this.locationManagementFormDataService.loadOperations(operationParams);
        }
    }

    conditionallyGetTerminalsAndPreselect(): void {
        const terminalCtrl: FormControl = this.addEditForm.get('terminal') as FormControl;
        const terminalField: LocationAddEditFormField = this.store.fields.find(f => f.field === 'terminal');
        if (!this.parentFieldIsEmpty(terminalField) && !terminalCtrl?.value) {
            this.locationManagementFormDataService.loadTerminalsByAirport(this.store.requestData());
        }
    }

    conditionallyGetTransitLocationAndPreselect(value: ILookup): void {
        if (!value?.id) return;

        const transitLocationCtrl: FormControl = this.addEditForm.get('airport') as FormControl;
        const transitLocationField: LocationAddEditFormField = this.store.fields.find(f => f.field === 'airport');
        const transitLocationParams: ITransitLocationParams = {
            countryId: this.store.requestData()?.country?.id,
            operationId: value?.id,
            query: ''
        };
        if (!this.parentFieldIsEmpty(transitLocationField) && !transitLocationCtrl?.value) {
            this.locationManagementFormDataService.loadAirportsByCountryAndOperation(transitLocationParams);
        }
    }

    private listenToOperationChanges(): void {
        this.addEditForm.controls['operation'].valueChanges
            .pipe(
                debounceTime(180),
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe(value => this.conditionallyGetTransitLocationAndPreselect(value));
    }

    conditionallyGetCitiesAndPreselect(): void {
        const cityCtrl: FormControl = this.addEditForm.get('city') as FormControl;
        const cityField: LocationAddEditFormField = this.store.fields.find(f => f.field === 'city');
        if (!this.parentFieldIsEmpty(cityField) && !cityCtrl?.value) {
            const cityParams: ICityParams = {
                countryId: this.store.requestData()?.country?.id,
                ...(this.store.requestData().id ? { locationId: this.store.requestData().id } : {})
            };
            this.locationManagementFormDataService.loadCitiesByCountry(cityParams);
        }
    }

    conditionallyGetLocationBrandAndPreselect(): void {
        const locationBrandField: LocationAddEditFormField = this.store.fields.find(f => f.field === 'locationBrand');
        const locationBrandCtrl: FormControl = this.addEditForm.get('locationBrand') as FormControl;

        if (!this.parentFieldIsEmpty(locationBrandField) && !locationBrandCtrl?.value) {
            this.locationManagementFormDataService.loadLocationBrands(this.store.requestData(), '');
        }
    }

    updateValueAndValidityForMandatoryByBusinessTypeFields(): void {
        const mandatoryByBusinessTypeFields = this.store.fields.filter(f => f.mandatoryByBusinessType);

        setTimeout(() => {
            for (const ctrl of this.locationFormService.mandatoryByBusinessTypeControls) {
                ctrl.setNewLocationDetails(this.store.requestData());
            }
            for (const f of mandatoryByBusinessTypeFields) {
                this.addEditForm.get(f.formControlName).updateValueAndValidity();
            }
        });

    }

    private listenToBackOfficeChanges(): void {
        this.addEditForm.controls['backOffice'].valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.updateGlobalShopCode();
        });
    }

    private listenToGroupChanges(): void {
        this.addEditForm.controls['group'].valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            if(resp != null) {
                this.setGlobalShopCodeRequiredFields(resp);
            }

            const formControlNames: string[] = ['branch','backOffice'];
            const formControls = formControlNames.map(ctrlName => this.addEditForm.get(ctrlName));
            for (const ctrl of formControls) {
                ctrl.updateValueAndValidity();
            }
        });
    }

    setGlobalShopCodeRequiredFields(resp: string) {
        if(resp === DUFRY_GROUP) {
            this.globalShopCodeRequiredFields = GLOBAL_SHOP_CODE_REQUIRED_FIELDS_DUFRY_GROUP;
        } else {
            this.globalShopCodeRequiredFields = GLOBAL_SHOP_CODE_REQUIRED_FIELDS_NON_DUFRY_GROUP;
        }
    }

    private listenToCountryChanges(): void {
        this.addEditForm.controls['country'].valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((resp: IManagementCountry) => {
            if (!!resp && !!resp.id && this.store.requestData()?.country?.id !== resp.id) {
                this.store.updateRequestData({ country: resp });
                this.locationManagementFormDataService.loadFieldsByCountry(this.store.requestData());
                this.enableOrDisableChildFields('country');
                this.mapCountryToContactPhoneNumber();
                this.conditionallyGetOperationsAndPreselect();
                this.conditionallyGetCitiesAndPreselect();
            }
            this.setBranchEditability();
            this.updateGlobalShopCode();
        });
    }

    private listenToBranchChanges(): void {
        this.addEditForm.controls['branch'].valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((resp: IBranch) => {
            if (!!resp && !!resp.id) {
                this.store.updateRequestData({ branch: resp });
                this.locationManagementFormDataService.loadFieldsByBranch(this.store.requestData());
            }
            this.setBackOfficeEditability();
            this.updateGlobalShopCode();
        });
    }

    listenToNameChanges(): void {
        this.addEditForm.get('globalName').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
            this.updateNameHint();
            this.updateTitle();
            if (!this.store.isLocationExistent()) {
                this.copyFormValue('globalName', 'localStoreName');
            }
        });
    }

    isRadioButtonFieldEmpty(formControlName: string): boolean {
        const formControl: UntypedFormControl = this.addEditForm.get(formControlName) as FormControl;
        if (!formControl) {
            return true;
        }

        return ![true, false].includes(formControl.value);
    }

    private updateNameHint(): void {
        const nameValue = this.addEditForm.get('globalName')?.value;
        const nameSize: number = (nameValue?.length ?? 0);
        this.isLengthExceeded = nameSize > GLOBAL_NAME_CONCATENATION_MAX_SIZE;
        this.globalNameHint = `${nameSize}/${GLOBAL_NAME_CONCATENATION_MAX_SIZE}`;

    }

    setFieldValuesToBeUppercase(): void {
        const fieldsWithUppercaseValue = this.store.fields.filter(f => !!f.valueMustBeUppercase);
        for (const f of fieldsWithUppercaseValue) {
            this.setValueToBeUppercase(f);
        }
    }

    addControl(field: LocationAddEditFormField): void {
        const ctrlArray = field.formControl as UntypedFormArray;
        ctrlArray.push(this.formBuilder.control('', ctrlArray.at(0).validator));
    }

    removeControl(field: LocationAddEditFormField, index: number): void {
        const ctrlArray = field.formControl as UntypedFormArray;
        ctrlArray.removeAt(index);
    }

    hasMultipleFormControls(field: LocationAddEditFormField): boolean {
        const ctrlArray = field.formControl as UntypedFormArray;
        return !!ctrlArray.controls && ctrlArray.controls.length > 1;
    }

    hasEmptyControl(field: LocationAddEditFormField): boolean {
        const ctrlArray = field.formControl as UntypedFormArray;
        return ctrlArray.controls.some(ctrl => !this.controlHasValue(ctrl));
    }

    controlHasValue(control: AbstractControl): boolean {
        return !!control.value;
    }

    onFormChange(): void {
        this.addEditForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(val => {
            const previous = this.store.requestData();
            // Form shopSize only holds the active-unit display strings. Spreading it would
            // wipe total*Sqf / editedIn flags that live only on requestData.shopSize.
            const { shopSize: _formShopSize, ...formValuesWithoutShopSize } = val ?? {};
            this.store.setRequestData({
                ...previous,
                ...formValuesWithoutShopSize,
                shopSize: previous?.shopSize,
                locationOperationalSize: previous?.locationOperationalSize,
            });

            // Only default a missing property — null is a valid dual-unit companion (e.g. SQF-only).
            if (this.store.requestData().shopSize?.totalCommercialSpace === undefined) {
                this.store.updateRequestData({
                    shopSize: { ...this.store.requestData().shopSize, totalCommercialSpace: 0 }
                });
            }

            const dialCode = this.locationCharacteristicsSectionRef?.getPhoneNumberDialCode();
            if (dialCode) {
                this.store.updateRequestData({ contactNumberPrefix: dialCode });
            }
        });
    }

    hasMoreThanOneReason(): boolean {
        return this.reasonsList && this.reasonsList.length >= 1;
    }

    setReasonsList(): void {
        const reversedReasons = this.store.requestData()?.reasonMessages?.slice()?.reverse() || [];
        for (const reason of reversedReasons) {
            this.reasonsList.push({
                ...reason,
                label: `${reason.createdBy} on ${moment(reason.createdDate).format('DD/MM/YYYY')}`
            });
        };
    }

    showAllReasons(): void {
        if (!this.hasMoreThanOneReason()) {
            return;
        }
        this.openMatDialog(LocationManagementReasonsDialogComponent, {
            data: { reasonsList: this.reasonsList },
            width: this.reasonsDialogWidth,
            autoFocus: false,
            restoreFocus: false
        });
    }

    mapCountryToContactPhoneNumber(): void {
        const twoDigitCodesCountries: string[] = Object.keys(CountryISO).map(key => CountryISO[key].toLowerCase());
        const countryCtrl = this.addEditForm.controls['country'];
        const countryValue: ICountry = countryCtrl.value;

        if (!countryValue) {
            this.store.updateRequestData({ countryISO: this.defaultPhoneCountry });
            return;
        }

        if (twoDigitCodesCountries.includes(countryValue.code.toLowerCase())) {
            this.store.updateRequestData({ countryISO: countryValue.code.toLowerCase() });
        } else {
            this.store.updateRequestData({ countryISO: this.defaultPhoneCountry });
        }
    }

    saveLocation(actionType: string): void {
        setTimeout(async () => {
            const company: ICompanyDetails = await firstValueFrom(this.companyAddEditService.getCompanyDetails(this.addEditForm.get('company')?.value?.id));
            const newDraft = 'saveNewLocationAsDraft';
            const existingDraft = 'saveExistingLocationAsDraft';
            const newPending = 'saveNewLocationAsPendingApproval';
            const existingPending = 'saveExistingLocationAsPendingApproval';
            const newSubmitted = 'saveNewLocationAsSubmitted';
            const existingSubmitted = 'saveExistingLocationAsSubmitted';
            let action: string;

            switch (actionType) {
                case LOCATION_ACTIONS.SAVE_AS_DRAFT:
                    action = this.store.isLocationExistent() ? existingDraft : newDraft;
                    break;
                case LOCATION_ACTIONS.SAVE_PENDING_APPROVAL:
                    action = this.store.isLocationExistent() ? existingPending : newPending;
                    break;
                case LOCATION_ACTIONS.SAVE_SUBMITTED:
                    action = this.store.isLocationExistent() ? existingSubmitted : newSubmitted;
                    break;
            }

            const methodParams: ISaveMethodParams = this.getMethodParams(company);

            const saveObservables: ISaveObservables = this.getSaveObservables(action, methodParams);

            this.parsingInProgressService.openParsingInProgressDialog(LOCATION_CAROUSEL_ITEMS);
            forkJoin({
                saveObservable: saveObservables.saveObservable,
                ...(saveObservables.getHistoryObservable?  {historyObservable: saveObservables.getHistoryObservable}: {})
            })
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe({
                    next: (resp) => {
                        const [saveLocationDetailsResponse, getHistoryDetailsResponse] = [resp.saveObservable?.body, resp.historyObservable];
                        this.updateAfterSave(actionType, saveLocationDetailsResponse, getHistoryDetailsResponse);
                    },
                    error: (err) => {
                        this.store.setFormErrors(this.locationFormService.mapErrorMessages(err));
                        this.onError(err.error.code === 400 ? err.error.message : null);
                        this.parsingInProgressService.closeParsingInProgressDialog();
                    }
                });
        });
    }

    private getSaveObservables(action: string, methodParams: ISaveMethodParams): ISaveObservables {
        const params = Object.values(methodParams);
        const saveLocationDetails: Observable<HttpResponse<ILocationDetails>> = this.locationManagementAddEditService[action](...params);

        const getHistoryDetails: Observable<ILocationHistory[]> = this.locationManagementAddEditService
            .getHistory({
                fieldName: LOCATION_STATUS_FIELD,
                locationId: this.store.locationId()!
            });

        return {
            saveObservable: saveLocationDetails,
            ...(this.store.isLocationExistent() ? {getHistoryObservable: getHistoryDetails}: null)
        };
    }

    private getMethodParams(company: ICompanyDetails): ISaveMethodParams {
        return {
            ...(this.store.isLocationExistent() ? {locationId: this.store.locationId()!}: null),
            locationDetails: this.mapFormToLocationDetails(this.addEditForm.getRawValue(), company)
        }
    }

    openSuccessfulSaveDialog(): void {
        this.openMatDialog(SuccessfulSaveDialogComponent, {
                width: this.saveDialogWidth,
                data: {
                    isFormValid: this.isFormValid()
                },
                autoFocus: false,
                restoreFocus: false
            })
            .afterClosed()
            .subscribe(resp => {
                if (!resp) {
                    this.leavePageAutomatically = true;
                    this.navigateBack();
                }
            });
    }

    openCompanyStatusWarningDialog(): void {
        this.openMatDialog(CompanyStatusWarningDialogComponent, {
            width: WARNING_DIALOG_WIDTH,
            autoFocus: false,
            restoreFocus: false
        });
    }

    private openMatDialog<T, D = unknown, R = unknown>(
        component: ComponentType<T>,
        config?: MatDialogConfig<D>
    ): MatDialogRef<T, R> {
        blurActiveElement();
        return this.dialog.open(component, config);
    }

    private updateAfterSave(actionType: string, locationDetailsResponse: ILocationTransfer, historyResponse: ILocationHistory[]): void {
        if (actionType === LOCATION_ACTIONS.SAVE_AS_DRAFT) {
            this.store.setFormErrors(this.locationFormService.getFormErrors(locationDetailsResponse.fieldsWithErrors));
            this.openSuccessfulSaveDialog();
        }
        this.onSuccess();
        if (!locationDetailsResponse.closingDate) {
            this.store.updateRequestData({ closingDate: null });
        }

        this.store.setRequestData(this.locationFormService.mapLocationDetailsToForm(locationDetailsResponse));

        this.locationFormService.setLatestLocationStatusFromHistory(this.store.requestData(), historyResponse);
        const tempFields = this.getDefaultFields();
        this.setDefaultVariableInputForFields(tempFields, this.store.requestData());
        this.mapCountryToContactPhoneNumber();
        this.reportingAttributesSectionRef?.updateMisCodes();
        this.locationManagementFormDataService.loadAfterSave(this.store.requestData());
        this.store.setLocationId(this.store.requestData().id);
        this.requestStatus = this.store.requestData().requestStatus;
        this.updateTitle();
        this.setLastLocationStatus();
        FormHelper.updateFieldWarnings(this.addEditForm, this.store.requestData(), this.store.fields);

        this.parsingInProgressService.closeParsingInProgressDialog();
        this.shouldLeaveEditPage = this.locationManagementActionsService.shouldLeavePageAfterSave(this.store.requestData());
        if (this.shouldLeaveEditPage) {
            this.leavePageAutomatically = true;
            this.router.navigate(['/locations/overview']);
            return;
        }
        this.disableFieldsByProfile();
        this.setFieldsEditability();
        this.reportingAttributesSectionRef?.updateActiveStatusValue();
        this.store.setFormErrors(this.locationFormService.getFormErrors(locationDetailsResponse.fieldsWithErrors));
        this.setActionsVisibility();
        this.unitsOfMeasureService.getUnitOfMeasure().subscribe();
        this.updateValueAndValidityForMandatoryByBusinessTypeFields();
        this.urlStateService.updateNewToEditUrl(this.store.locationId()!);
    }

    private setLastLocationStatus() {
        this.store.updateRequestData({
            lastLocationStatus: typeof this.store.requestData().locationStatus === 'object'
                ? this.helperService.getCode(this.store.requestData().locationStatus)
                : this.store.requestData().locationStatus
        });
    }

    updateTitle(): void {
        const globalCode = this.addEditForm.get('globalCode')?.value;
        const globalName = this.addEditForm.get('globalName')?.value;

        this.headerLabel = this.locationFormService.getTitle(
            this.store.isLocationExistent(),
            // this.getGlobalNameWithPrefixAndSuffix(),  (Old param retained for reference).
            globalName,
            globalCode
        );
        this.displayCopyIcon = this.headerLabel.includes(this.store.requestData().globalCode);
    }

    getExternalMultiBrandsById(): void {
        const multiBrandIds = this.store.requestData().multiBrand;
        if (!multiBrandIds?.length) {
            return;
        }
        this.locationManagementFormDataService.getExternalMultiBrandsById(multiBrandIds);
    }

    getExternalFbMultiBrandsById(): void {
        const fbMultiBrandIds = this.store.requestData().fbMultiBrand;
        if (!fbMultiBrandIds?.length) {
            return;
        }
        this.locationManagementFormDataService.getExternalFbMultiBrandsById(fbMultiBrandIds);
    }

    onSuccess(): void {
        const successMessage = `Location ${this.store.requestData().globalName} was successfully ${
            this.store.isLocationExistent() ? 'updated!' : 'created!'
        }`;
        this.alertService.success(successMessage, null, null);
    }

    onError(optionalMessage?: string): void {
        const errorMessage = this.store.isLocationExistent()
            ? `Location ${this.store.requestData().globalName} was not updated!`
            : 'Location was not created!';
        this.alertService.error(optionalMessage || errorMessage, null, null);
    }

    getDefaultFields(): LocationAddEditFormField[] {
        const sections = _cloneDeep(this.locationFormService.getFormSections());
        const fields = sections.flatMap(s => s.fields);
        return fields;
    }

    setDefaultVariableInputForFields(tempFields: LocationAddEditFormField[], response: ILocationDetails): void {
        const variableFields = this.store.fields.filter(f => !!f.variableInputType);

        for (const field of variableFields) {
            field.inputType = tempFields.find(tf => tf.field === field.field)?.inputType;
            if (!this.store.isFixedAttributeField(field)) {
                this.addEditForm.controls[field.formControlName]
                    .setValue(response[field.formControlName]);
            }
        }
    }

    changeVariableInputField(fieldName: string, newVariableInputType: string) {
        const field = this.store.fields.find(f => f.field === fieldName);
        field.inputType = newVariableInputType;
    }

    openActionsDialog(actionType: string): void {
        const method = `${actionType.toLowerCase()}Location`;
        this.openMatDialog(LocationManagementActionsDialogComponent, {
                data: { actionType },
                width: this.reasonsDialogWidth,
                autoFocus: false,
                restoreFocus: false
            })
            .afterClosed()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(reasonMessage => {
                if (reasonMessage) {
                    this.locationManagementAddEditService[method](this.store.locationId()!, { reasonMessage }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
                        this.leavePageAutomatically = true;
                        this.router.navigate(['/locations/overview']);
                    });
                }
            });
    }

    isFormValid(): boolean {
        const formErrors = this.store.formErrors()?.filter(f => f.fieldName !== 'contactNumberPrefix');
        return this.addEditForm.valid && (!formErrors?.length);
    }

    isFieldDisabled = (field: LocationAddEditFormField): boolean => {
        const businessTypeLvl2Ctrl = this.addEditForm.controls['businessTypeLvl2'];
        const terminalPassengerTypeCtrl = this.addEditForm.controls['terminalPassengerType'];
        const hybridTypeCtrl = this.addEditForm.controls['hybridType'];
        const backOfficeCtrl = this.addEditForm.controls['backOffice'];
        const globalNameCtrl = this.addEditForm.controls['globalName'];
        const totalContractualSpaceCtrl = this.addEditForm.controls['shopSize']['controls']['totalContractualSpace'];

        if (field.inputType === 'label') {
            return false;
        }

        if (this.store.isFixedAttributeField(field)) {
            return true;
        }

        if (this.store.isMarkedAsDisabledInProfile(field)) {
            return true;
        }

        if (field.alwaysDisabled) {
            return true;
        }

        if (this.isKitchenLockedField(field.field)) {
            return true;
        }

        // Supervisor must keep Kitchen default fields editable despite applicability/parent checks.
        if (this.isKitchenSupervisorEditableField(field.field)) {
            return false;
        }

        if (!!this.fieldHasParent(field) && this.parentFieldIsEmpty(field)) {
            return true;
        }

        switch (field.field) {
            case 'company':
                return this.hasOnlyOneCompanyAvailable();
            case 'businessTypeLvl2':
                return !this.locationManagementApplicabilityService.isBusinessTypeLevel2Applicable(this.store.requestData(), this.addEditForm) || businessTypeLvl2Ctrl.disabled;
            case 'branch':
                return !this.locationManagementApplicabilityService.isBranchApplicable(this.store.requestData(), this.addEditForm) || this.hasOnlyOneBranchAvailable();
            case 'hybridFlag':
                return !this.locationManagementApplicabilityService.isHybridFlagApplicable(this.store.requestData());
            case 'hybridType':
                return !this.locationManagementApplicabilityService.isHybridTypeApplicable(this.store.requestData(), this.addEditForm) || hybridTypeCtrl.disabled;
            case 'backOffice':
                return !this.locationManagementApplicabilityService.isBackOfficeApplicable(this.store.requestData(), this.addEditForm) || this.selectedBranchHasNoBackOffices() || this.hasOnlyOneBackOfficeAvailable() || backOfficeCtrl?.disabled;
            case 'globalName':
                return !this.locationManagementApplicabilityService.isGlobalNameEditable(this.store.requestData()) || globalNameCtrl?.disabled;
            case 'terminalPassengerType':
                return this.hasOnlyOneTerminalPassengerTypeAvailable() && terminalPassengerTypeCtrl.disabled;
            case 'totalContractualSpace':
                return this.store.isShopSizeDisabled() && totalContractualSpaceCtrl.disabled;
            case 'shopSize':
            case 'totalCommercialSpace': {
                return this.locationCharacteristicsSectionRef?.disableShopSizeFieldsIfNotApplicable();
            }
        }

        if (!this.locationManagementApplicabilityService.isFieldApplicable(field, this.store.requestData(), this.addEditForm)) {
            return true;
        }

        return false;
    };

    hasOnlyOneCompanyAvailable(): boolean {
        return this.locationManagementFormDataService.companies.length === 1 && this.locationManagementFormDataService.companies[0].options.length === 1;
    }

    hasOnlyOneBranchAvailable(): boolean {
        return this.locationManagementFormDataService?.branches?.length === 1;
    }

    hasOnlyOneBackOfficeAvailable(): boolean {
        return this.locationManagementFormDataService?.backOffices?.length === 1;
    }

    hasOnlyOneTerminalPassengerTypeAvailable(): boolean {
        return this.locationManagementFormDataService?.terminalPassengerTypes?.length === 1;
    }

    isFieldOfInputType(fieldName: string, inputType: string): boolean {
        const field = this.store.fields.find(f => f.field === fieldName);
        return field.inputType === inputType;
    }

    isSubmitForApprovalDisabled(): boolean {
        return !this.isFormValid();
    }

    isApproveDisabled(): boolean {
        return !this.isFormValid();
    }

    isReasonDisplayed(): boolean {
        return [REQUEST_STATUS.RETURNED].includes(this.requestStatus);
    }

    callFieldOnSearchMethod(field: LocationAddEditFormField, event: any): void {
        if (!field.onSearch) return;

        this[field.onSearch](field, event);
    }

    onMultiselectSearch(field: LocationAddEditFormField, event: any): void {
        if (this.isFieldDisabled(field)) {
            return;
        }

        this.callFieldOnSearchMethod(field, event);
    }

    onLocationTypeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadLocationTypes(event.target.value);
    }

    onSalesTypeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadSalesTypes(this.addEditForm, event.target.value, false);
    }

    onChannelSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadChannels(this.store.requestData(), event.target.value);
    }

    onLocationBrandSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadLocationBrands(this.store.requestData(), event.target.value);
    }

    onShopTypeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadShopTypes(this.store.requestData(), event.target.value);
    }

    onHybridTypeSearch(field: LocationAddEditFormField, event: ICustomEvent): void {
        const hybridFlagCtrl: FormControl = this.addEditForm.get('hybridFlag') as FormControl;
        this.locationManagementFormDataService.loadHybridTypes(hybridFlagCtrl?.value, event.target.value);
    }

    onTaxationTypeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadTaxationTypes(this.addEditForm, event.target.value, false);
    }

    onShopGradeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadShopGrades(this.store.requestData(), event.target.value);
    }

    onTerminalPassengerTypeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadTerminalPassengerTypes(this.store.requestData(), event.target.value);
    }

    onSecurityZoneSearch(field: LocationAddEditFormField, event: ICustomEvent): void {
        this.locationManagementFormDataService.loadSecurityZones(this.addEditForm, event?.target?.value, false);
    }

    onSchengenSearch(field: LocationAddEditFormField, event: ICustomEvent): void {
        this.locationManagementFormDataService.loadSchengenOptions(this.addEditForm, event?.target?.value, false);
    }

    onSupplyChainRegionSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadSupplyChainRegions(event.target.value);
    }

    onBusinessTypeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadBusinessTypes(event.target.value);
    }

    onBusinessTypeLevel2Search(field: LocationAddEditFormField, event: ICustomEvent): void {
        const businessTypeCtrl: FormControl = this.addEditForm.get('businessType') as FormControl;
        this.locationManagementFormDataService.loadBusinessTypesLevel2(businessTypeCtrl.value, event?.target?.value);
    }

    onServiceFormatSearch(field: LocationAddEditFormField, event: ICustomEvent): void {
        this.locationManagementFormDataService.loadServiceFormats(this.addEditForm, event?.target?.value);
    }

    onKitchenConceptSearch(field: LocationAddEditFormField, event: ICustomEvent): void {
        this.locationManagementFormDataService.loadKitchenConcepts(this.addEditForm, event?.target?.value);
    }

    onPosTechnologySearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadPosTechnologies(event.target.value);
    }

    onPosTechTypeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadPosTechTypes(event.target.value);
    }

    onHudsonConceptSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadHudsonConcepts(event.target.value);
    }

    onFinancialShopTypeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadFinancialShopTypes(this.store.requestData(), event.target.value);
    }

    onAvoltaBrandsSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadAvoltaBrands(event.target.value);
    }

    onErpTypeSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadErpTypes(event.target.value);
    }

    onFbMonoBrandSearch(field: LocationAddEditFormField, event: any): void {
        const query = event.target.value;
        this.locationManagementFormDataService.loadFbMonoBrands(this.addEditForm, query);
    }

    onExternalRetailMonoBrandSearch(field: LocationAddEditFormField, event: any): void {
        const query = event.target.value;
        this.locationManagementFormDataService.loadBrands(query);
    }

    onMultibrandSearch(field: LocationAddEditFormField, event: string | ISearchEvent): void {
        const query = typeof event === 'string' ? event : (event?.term || '');
        this.locationManagementFormDataService.loadBrands(query);
    }

    onFbMultibrandSearch(field: LocationAddEditFormField, event: string | ISearchEvent): void {
        const query = typeof event === 'string' ? event : (event?.term || '');
        this.locationManagementFormDataService.loadFbMultiBrands(this.addEditForm, query);
    }

    onAvoltaFbBrandsSearch(field: LocationAddEditFormField, event: any): void {
        this.locationManagementFormDataService.loadAvoltaFbBrands(this.addEditForm, event.target.value);
    }

    onFEFilteringSearch(field: LocationAddEditFormField, event: any): void {
        const unwantedKeysDirective = new PreventUnwantedKeysDirective();
        if (!!event.key && unwantedKeysDirective.unwantedKeys.includes(event.key.toLowerCase())) {
            return;
        }

        const query = event.target.value;

        this.locationManagementFormDataService.autocompleteOptions = this.locationManagementFormDataService[field.options].filter(option =>
            option.label.toLowerCase().includes(query.toLowerCase())
        );
    }

    onFieldPaste(field: LocationAddEditFormField, eventValue: any, index?: number): void {
        setTimeout(() => {
            this.onFieldChange(field, eventValue, index);
        });
    }

    onFieldChange(field: LocationAddEditFormField, eventValue: any, index?: number): void {
        // setValueToBeUppercase() is only for location-details-section -> sapSiteCode field
        // - based on valueMustBeUppercase
        // - consider doing an on change specific for that field when refactoring location-details-section
        this.setValueToBeUppercase(field);

        this.removeFormError(field);
        this.setFieldsEditability();

        if (!field.onChange) {
            return;
        }
        if (field.inputType === 'dropdown' && eventValue.value === undefined) {
            return;
        }
        // Since we now work on spliting the functionality into multiple components
        // the implentation of the function can run from it's own component
        // so we might not have it here
        if (!this[field.onChange])
            return;

        this[field.onChange](eventValue.target ? eventValue.target.value : eventValue.value, index, field);
    }

    preventTypingOverMaxSize($event: KeyboardEvent, field: LocationAddEditFormField): void {
        if (!$event || !field?.maxSizeTypeLimit) {
            return;
        }

        // This part should be handled in general information
        if(field.field === 'globalName' && this.getGlobalNameWithPrefixAndSuffix().length >= field.maxSizeTypeLimit && !KEYS_ALLOWED_OVER_MAX_LIMIT.includes($event.key)) {
            $event.preventDefault();
        }
    }

    setValueToBeUppercase(field: LocationAddEditFormField): void {
        if (!field.valueMustBeUppercase) {
            return;
        }
        const oldValue: string = this.addEditForm.controls[field.formControlName]?.value;
        if (oldValue) {
            this.addEditForm.controls[field.formControlName]?.setValue(oldValue.toUpperCase());
        }
    }

    onCompanyChange(companyValue?: ICompanyForLocation): void {
        this.store.updateRequestData({ company: companyValue as any });
        this.resetField('cluster');
        this.resetField('division');
        this.removeMultipleLinesForFieldsWithParent('company');
        this.enableOrDisableChildFields('company');
        this.resetChildFields('company');
        this.setGroup(companyValue);
        this.setBusinessTypeEditability();
        this.locationManagementFormDataService.loadFieldsByCompany(companyValue);
        this.loadBranchAndBackOfficeForFixedCountry(companyValue);
        const companyStatus = companyValue?.companyStatus;
        if (companyStatus?.toLocaleUpperCase() === LOCATION_STATUS.CLOSED.toLocaleUpperCase()) {
            this.openCompanyStatusWarningDialog();
        }
    }

    private loadBranchAndBackOfficeForFixedCountry(companyValue?: ICompanyForLocation): void {
        const countryField = this.store.fields.find(f => f.field === 'country');
        const countryValue: IManagementCountry = this.addEditForm.controls['country']?.value;
        if (!companyValue?.code || !countryValue?.id || !this.store.isFixedAttributeField(countryField)) {
            return;
        }

        const requestDataForCountryLoad: ILocationDetails = {
            ...this.store.requestData(),
            company: companyValue as any,
            country: countryValue
        };
        this.locationManagementFormDataService.loadFieldsByCountry(requestDataForCountryLoad);
        this.enableOrDisableChildFields('country');
        this.setBranchEditability();
    }

    private removeMultipleLinesForFieldsWithParent(parentFieldName: string): void {
        const multipleLinesFields = this.store.fields.filter(f => f.inputType === 'multiple-lines' && f.parentField === parentFieldName);
        for (const f of multipleLinesFields) {
            this.removeTextEntriesForField(f);
        }
    }

    private removeTextEntriesForField(field: LocationAddEditFormField): void {
        if (this.addEditForm.controls[field.field]['controls'].length <= 1) {
            return;
        }
        this.addEditForm.controls[field.field]['controls'].shift();
        let index = 0;
        for (const _ctrl of this.addEditForm.controls[field.field]['controls']) {
            this.removeControl(field, index);
            index++;
        }
    }

    setGroup(companyValue: ICompanyForLocation): void {
        this.resetField('group');
        const groupCtrl = this.addEditForm.controls['group'];
        const locationGroup = this.store.requestData()?.group;
        const companyGroup = companyValue?.group;
        const shouldForceCompanyGroup = [REQUEST_STATUS.NEW, REQUEST_STATUS.NEW_PENDING_APPROVAL, REQUEST_STATUS.REJECTED, REQUEST_STATUS.RETURNED].includes(this.requestStatus);
        const nextGroup = shouldForceCompanyGroup ? companyGroup : FormHelper.decideGroup(companyGroup, locationGroup);
        groupCtrl.setValue(nextGroup);
    }

    isCompanyOutsideSelectedCountry(): boolean {
        const countriesWhereCompanyIsPresent = this.locationManagementFormDataService.countryWhereCompanyIsPresent;
        const countryCtrl = this.addEditForm.controls['country'];

        if (!countryCtrl?.value?.id || !countriesWhereCompanyIsPresent?.length) {
            return false;
        }

        return !countriesWhereCompanyIsPresent.some(country => country?.id === countryCtrl.value.id);
    }

    selectedBranchHasNoBackOffices(): boolean {
        const branchCtrl = this.addEditForm.controls['branch'];
        const backOfficeCtrl = this.addEditForm.controls['backOffice'];
        const backOffices = this.locationManagementFormDataService.backOffices;

        return !!branchCtrl && !!branchCtrl.value && !backOfficeCtrl.value && (!backOffices?.length);
    }

    countryHasNoBranches(): boolean {
        const countryCtrl = this.addEditForm.controls['country'];

        return (
            !!countryCtrl &&
            !!countryCtrl.value &&
            (!this.locationManagementFormDataService?.branches?.length)
        );
    }

    onLocationTypeChange(): void {
        this.resetChildFields('locationType');
        this.enableOrDisableChildFields('locationType');
        this.locationManagementFormDataService.loadFieldsByLocationType(this.store.requestData());
        if (this.locationManagementApplicabilityService.isDistributionCenterApplicable(this.store.requestData())) {
            const businessTypeCtrl: FormControl = this.addEditForm.get('businessType') as FormControl;
            const businessTypeValue: string = businessTypeCtrl?.value;
            this.conditionallySetDistributionCenter(businessTypeValue);
        } else {
            this.setIsDistributionCenterDefaultValue();
        }
        if (this.locationManagementVisibilityService.isWarehouseTypeVisible(this.store.requestData())) {
            this.setWarehouseTypeDefaultValue();
        }
        this.resetWarehouseForDamagedGoods();
        this.conditionallyGetSalesTypesAndPreselect();
        this.conditionallyGetShopGradeAndPreselect();
        this.conditionallyGetLocationBrandAndPreselect();
        this.conditionallySuggestBusinessTypeForKitchen();
        this.applyKitchenLocationTypeFieldBehaviour();
    }

    private isKitchenLockedField(fieldName: string): boolean {
        if (!this.isKitchenLocationType() || this.canEditKitchenLockedFields()) {
            return false;
        }
        return ['salesType', 'shopGrade', 'locationBrand', 'taxationType'].includes(fieldName);
    }

    private canEditKitchenLockedFields(): boolean {
        return this.locationManagementPermissionsService.getMostPermissiveRoleAvailable()?.value
            === USER_ROLE_TYPES.LOCATION_SUPERVISOR;
    }

    private isKitchenSupervisorEditableField(fieldName: string): boolean {
        return this.isKitchenLocationType()
            && this.canEditKitchenLockedFields()
            && ['salesType', 'shopGrade', 'locationBrand', 'taxationType'].includes(fieldName);
    }

    private applyKitchenLocationTypeFieldBehaviour(): void {
        if (!this.isKitchenLocationType()) {
            return;
        }

        this.setKitchenLockedStringField('salesType', NOT_APPLICABLE);
        this.setKitchenLockedStringField('taxationType', TAXATION_TYPE.NOT_APPLICABLE);
        this.setKitchenLockedStringField('locationBrand', LOCATION_BRANDS.NOT_APPLICABLE);
        this.lockKitchenShopGrade();
        this.lockKitchenShopType();
        this.setFieldsEditability();
    }

    private enableKitchenFieldsForSupervisor(): void {
        if (!this.isKitchenLocationType() || !this.canEditKitchenLockedFields()) {
            return;
        }

        ['salesType', 'shopGrade', 'locationBrand', 'taxationType'].forEach(controlName => {
            const control = this.addEditForm.get(controlName);
            if (!control || !this.store.canProgrammaticallySetControl(controlName)) {
                return;
            }
            control.enable({ emitEvent: false });
        });
    }

    private setKitchenLockedStringField(controlName: string, value: string): void {
        const control = this.addEditForm.get(controlName) as FormControl;
        if (!control || !this.store.canProgrammaticallySetControl(controlName)) {
            return;
        }
        control.setValue(value, { emitEvent: false });
        if (this.isKitchenLockedField(controlName)) {
            control.disable({ emitEvent: false });
        } else {
            control.enable({ emitEvent: false });
        }
    }

    private lockKitchenShopGrade(): void {
        const shopGradeCtrl = this.addEditForm.get('shopGrade') as FormControl;
        if (!shopGradeCtrl || !this.store.canProgrammaticallySetControl('shopGrade')) {
            return;
        }

        const notApplicableShopGrade = {
            code: NOT_APPLICABLE,
            description: NOT_APPLICABLE,
            label: NOT_APPLICABLE
        };
        shopGradeCtrl.setValue(notApplicableShopGrade, { emitEvent: false });
        if (this.isKitchenLockedField('shopGrade')) {
            shopGradeCtrl.disable({ emitEvent: false });
        } else {
            shopGradeCtrl.enable({ emitEvent: false });
        }

        const requestData = {
            ...this.store.requestData(),
            locationType: LOCATION_TYPES.KITCHEN,
            salesType: NOT_APPLICABLE
        };

        this.locationManagementFormDataService.loadShopGrades(requestData, '', true);
    }

    private lockKitchenShopType(): void {
        const shopTypeCtrl = this.addEditForm.get('shopType') as FormControl;
        if (!shopTypeCtrl || !this.store.canProgrammaticallySetControl('shopType')) {
            return;
        }

        const requestData = {
            ...this.store.requestData(),
            locationType: LOCATION_TYPES.KITCHEN
        };

        this.locationManagementFormDataService.loadShopTypes(requestData, '', true);
        // Shop Type stays selectable; BE options are already limited to Kitchen.
        shopTypeCtrl.enable({ emitEvent: false });
    }

    conditionallySuggestBusinessTypeForKitchen(): void {
        const locationType = this.addEditForm.get('locationType')?.value;
        if (locationType !== LOCATION_TYPES.KITCHEN) {
            return;
        }

        const businessTypeCtrl = this.addEditForm.get('businessType') as FormControl;
        if (!businessTypeCtrl || businessTypeCtrl.value || !this.store.canProgrammaticallySetControl('businessType')) {
            return;
        }

        businessTypeCtrl.setValue(BUSINESS_TYPE.FB);
    }

    private isKitchenLocationType(): boolean {
        return this.addEditForm.get('locationType')?.value === LOCATION_TYPES.KITCHEN;
    }

    conditionallyGetShopGradeAndPreselect(): void {
        const locationType = this.addEditForm.get('locationType')?.value;
        const salesType = this.addEditForm.get('salesType')?.value;
        const shopGrade = this.addEditForm.get('shopGrade')?.value;
        const shopGradeField = this.store.fields.find(f => f.field === 'shopGrade');

        const isLocationAdminWithAdminSales = locationType === LOCATION_TYPES.ADMIN_NO_CONCEPT && salesType === GENERAL_SALES_TYPES.ADMIN;
        const isWarehouseLocation = locationType === LOCATION_TYPES.WAREHOUSE;
        const isKitchenLocation = locationType === LOCATION_TYPES.KITCHEN;
        const isSalesTypeNotApplicable = salesType === GENERAL_SALES_TYPES.NOT_APPLICABLE;
        const shouldPreselect =
            isLocationAdminWithAdminSales || isWarehouseLocation || isKitchenLocation || isSalesTypeNotApplicable;
        const loadShopGrades = !this.parentFieldIsEmpty(shopGradeField) && !shopGrade;

        if (loadShopGrades) {
            this.locationManagementFormDataService.loadShopGrades(this.store.requestData(), '', shouldPreselect);
        }
    }

    resetWarehouseForDamagedGoods() {
        const isWarehouseForDamagedGoodsCtrl = this.addEditForm.controls['isWarehouseForDamagedGoods'];
        this.store.setFormErrors(this.store.formErrors()?.filter(f => f.fieldName !== 'warehouseForDamagedGoods'));
        isWarehouseForDamagedGoodsCtrl.reset();
    }

    onShopTypeChange(): void {
        this.enableOrDisableChildFields('shopType');
        this.setWalkthroughValue();
    }

    private getLocationDetailsWithFormShopType(): ILocationDetails {
        const shopTypeFromForm = this.addEditForm.get('shopType')?.value;
        return {
            ...this.store.requestData(),
            shopType: shopTypeFromForm ?? this.store.requestData()?.shopType
        };
    }

    setWalkthroughValue(): void {
        const walkthroughCtrl = this.addEditForm.controls['isWalkthrough'];
        const reqDataForWalkthrough = this.getLocationDetailsWithFormShopType();
        if (this.locationManagementVisibilityService.isWalkthroughVisible(reqDataForWalkthrough)) {
            if (this.store.canProgrammaticallySetControl('isWalkthrough')) {
                walkthroughCtrl.setValue(true);
            }
        } else {
            FormHelper.clearWalkthroughWhenNotApplicable(walkthroughCtrl);
        }
    }

    setSubcontractorDefaultValue(): void {
        const subcontractorCtrl = this.addEditForm.get('subcontractor');
        const subcontractorField = this.store.fields.find(f => f.field === 'subcontractor');
        if (!this.store.isFixedAttributeField(subcontractorField)) {
            subcontractorCtrl.setValue(subcontractorField?.defaultValue);
        }
    }

    setSapSiteGroupingRequiredDefaultValue(): void {
        const sapSiteGroupingRequiredCtrl = this.addEditForm.controls['sapSiteGroupingRequired'];
        const sapSiteGroupingRequiredField = this.store.fields.find(f => f.field === 'sapSiteGroupingRequired');
        if (!this.store.isFixedAttributeField(sapSiteGroupingRequiredField)) {
            sapSiteGroupingRequiredCtrl.setValue(sapSiteGroupingRequiredField?.defaultValue);
        }

    }

    setIsDistributionCenterDefaultValue(): void {
        const isDistributionCenterCtrl = this.addEditForm.controls['isDistributionCenter'];
        const isDistributionCenterField = this.store.fields.find(f => f.field === 'isDistributionCenter');
        if (!this.store.isFixedAttributeField(isDistributionCenterField)) {
            isDistributionCenterCtrl.setValue(isDistributionCenterField?.defaultValue);
        }
    }

    setWarehouseTypeDefaultValue(): void {
        const warehouseTypeCtrl = this.addEditForm.controls['warehouseType'];
        const warehouseTypeField = this.store.fields.find(f => f.field === 'warehouseType');
        if (!this.store.isFixedAttributeField(warehouseTypeField)) {
            warehouseTypeCtrl.setValue(warehouseTypeField?.defaultValue);
        }
    }

    private copyFormValue(source: string, destination: string): void {
        const sourceCtrl = this.addEditForm.controls[source];
        const destinationCtrl = this.addEditForm.controls[destination];

        if (!sourceCtrl || !destinationCtrl || !this.store.canProgrammaticallySetControl(destination)) {
            return;
        }
        destinationCtrl.setValue(sourceCtrl.value ?? null);
        if (sourceCtrl.value) {
            destinationCtrl.markAsTouched();
            destinationCtrl.updateValueAndValidity();
        }
    }

    onOperationSearch(field: LocationAddEditFormField, event: any): void {
        const params = {
            query: event.target.value,
            countryId: this.store.requestData().country.id
        };
        this.locationManagementFormDataService.loadOperations(params);
    }

    onAirportSearch(field: LocationAddEditFormField, event: any): void {
        const params: ITransitLocationParams = {
            countryId: this.store.requestData().country.id,
            operationId: this.store.requestData().operation.id,
            query: event.target.value
        };

        this.locationManagementFormDataService.loadAirportsByCountryAndOperation(params);
    }

    private updateNamePrefix(): void {
       const airportValue: IAirport = this.addEditForm.get('airport')?.value;
       if (airportValue?.iata) {
        this.globalNamePrefix = airportValue.iata;
       } else {
        this.globalNamePrefix = GLOBAL_NAME_PREFIX_DEFAULT_VALUE;
       }
       this.updateNameHint();
    }

    private updateNameSuffix(): void {
        const regionValue: IRegion = this.addEditForm.get('region')?.value;
        const localShopCodeValue: string = this.addEditForm.get('localShopCode')?.value;
        const erpTypeValue: string = this.addEditForm.get('erpType')?.value;
        const sapSiteCodeValue: string = this.addEditForm.get('sapSiteCode')?.value;

        if (!regionValue) {
            this.globalNameSuffix = GLOBAL_NAME_SUFFIX_DEFAULT_VALUE;
            this.updateNameHint();
            return;
        }
        if (regionValue?.code === 'RE3') {
            this.globalNameSuffix = localShopCodeValue ?? GLOBAL_NAME_SUFFIX_DEFAULT_VALUE;
            this.updateNameHint();
            return;
        }
        if (erpTypeValue === 'SAP Corporate') {
            this.globalNameSuffix = sapSiteCodeValue ?? GLOBAL_NAME_SUFFIX_DEFAULT_VALUE;
            this.updateNameHint();
            return;
        }

        this.globalNameSuffix = localShopCodeValue ?? GLOBAL_NAME_SUFFIX_DEFAULT_VALUE;
        this.updateNameHint();
    }

    clearFieldIfHidden = (fieldName: string): void => {
        const field = this.store.fields.find(f => f.field === fieldName);
        if (
            !this.locationManagementVisibilityService.isFieldVisible(
                field,
                this.store.requestData(),
                this.store.isFormInFinalStatus(),
                this.addEditForm
            )
        ) {
            const fieldCtrl = this.addEditForm.controls[field.formControlName];
            if (!this.store.isFixedAttributeField(field)) {
                fieldCtrl.reset();
            }
        }
    }

    setDistributionCenterEditability(): void {
        const isDistributionCenterFieldCheck = this.store.fields.find(f => f.field === 'isDistributionCenter');
        if (this.store.isFixedAttributeField(isDistributionCenterFieldCheck)) {
            return;
        }
        const isDistributionCenterCtrl = this.addEditForm.controls['isDistributionCenter'];
        const isDisitributionCenterField = this.store.fields.find(f => f.field === 'isDistributionCenter');

        if (this.store.isMarkedAsDisabledInProfile(isDisitributionCenterField)) {
            isDistributionCenterCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isDistributionCenterApplicable(this.store.requestData())) {
            isDistributionCenterCtrl.enable();
        } else {
            this.setIsDistributionCenterDefaultValue();
            isDistributionCenterCtrl.disable();
        }
    }

    clearLocationBrandFields(): void {
        const locationBrandRelatedFields = ['avoltaBrand', 'avoltaFbBrand', 'retailMonoBrand', 'multiBrand', 'fbMultiBrand'];
        for (const f of locationBrandRelatedFields) {
            this.clearFieldIfHidden(f);
        }
    }

    updateGlobalShopCode(): void {
        if (!this.globalShopCodeRequiredFields?.length) {
            const currentGroup = this.addEditForm.get('group')?.value ?? this.store.requestData()?.group;
            if (currentGroup) {
                this.setGlobalShopCodeRequiredFields(currentGroup);
            }
        }

        if (!this.globalShopCodeRequiredFields?.length) {
            return;
        }

        const allRequiredFieldsComplete: boolean = this.globalShopCodeRequiredFields.every(field => !!this.addEditForm.get(field)?.value?.id);

        if (allRequiredFieldsComplete) {
            const params: IGlobalShopCodeParams = this.getGlobalShopCodeParams();
            this.locationManagementFormDataService.loadNewGlobalShopCode(params);
        } else {
            this.resetField('globalCode');
            this.resetField('globalCodeSmall');
            // These fields only come from the backend when the global shop code is generated
            // so we need to reset them when the required fields are not complete
            this.resetField('locationMisCode');
            this.resetField('countryMisCode');
            this.resetField('branchMisCode');
            this.resetField('backofficeMisCode');
            // || until here
            this.updateTitle();
        }
    }

    private getGlobalShopCodeParams(): IGlobalShopCodeParams {
        const companyCtrl = this.addEditForm.controls['company'];
        const branchCtrl = this.addEditForm.controls['branch'];
        const backOfficeCtrl = this.addEditForm.controls['backOffice'];
        const countryCtrl = this.addEditForm.controls['country'];

        let params: IGlobalShopCodeParams = {
            companyId: companyCtrl.value.id,
            countryId: countryCtrl.value.id
        };

        if (branchCtrl?.value?.id) {
            params.branchId = branchCtrl.value.id;
        }
        if (backOfficeCtrl?.value?.id) {
            params.backOfficeId = backOfficeCtrl.value.id;
        }
        if (this.store.isLocationExistent()) {
            params.locationId = this.store.locationId()!;
        }

        return params;
    }

    private setHudsonConceptEditability(): void {
        const hudsonConceptFieldCheck = this.store.fields.find(f => f.field === 'hudsonConcept');
        if (this.store.isFixedAttributeField(hudsonConceptFieldCheck)) {
            return;
        }
        const hudsonConceptCtrl = this.addEditForm.controls['hudsonConcept'];
        const hudsonConceptField = this.store.fields.find(f => f.field === 'hudsonConcept');

        if (this.store.isMarkedAsDisabledInProfile(hudsonConceptField)) {
            hudsonConceptCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isHudsonConceptApplicable(this.store.requestData())) {
            hudsonConceptCtrl.enable();
        } else {
            hudsonConceptCtrl.disable();
        }
    }

    setServiceFormatEditability(): void {
        const serviceFormatFieldCheck = this.store.fields.find(f => f.field === 'serviceFormat');
        if (this.store.isFixedAttributeField(serviceFormatFieldCheck)) {
            return;
        }
        const serviceFormatCtrl = this.addEditForm.controls['serviceFormat'];
        const serviceFormatField = this.store.fields.find(f => f.field === 'serviceFormat');

        if (this.store.isMarkedAsDisabledInProfile(serviceFormatField)) {
            serviceFormatCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isServiceFormatApplicable(this.store.requestData())) {
            serviceFormatCtrl.enable();
        } else {
            serviceFormatCtrl.disable();
        }
    }

    setKitchenConceptEditability(): void {
        const kitchenConceptFieldCheck = this.store.fields.find(f => f.field === 'kitchenConcept');
        if (this.store.isFixedAttributeField(kitchenConceptFieldCheck)) {
            return;
        }
        const kitchenConceptCtrl = this.addEditForm.controls['kitchenConcept'];
        const kitchenConceptField = this.store.fields.find(f => f.field === 'kitchenConcept');

        if (this.store.isMarkedAsDisabledInProfile(kitchenConceptField)) {
            kitchenConceptCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isKitchenConceptApplicable(this.store.requestData())) {
            kitchenConceptCtrl.enable();
        } else {
            kitchenConceptCtrl.disable();
        }
    }

    setLocationBrandEditability(): void {
        const locationBrandFieldCheck = this.store.fields.find(f => f.field === 'locationBrand');
        if (this.store.isFixedAttributeField(locationBrandFieldCheck)) {
            return;
        }
        const locationBrandCtrl = this.addEditForm.controls['locationBrand'];
        const locationBrandField = this.store.fields.find(f => f.field === 'locationBrand');

        if (this.store.isMarkedAsDisabledInProfile(locationBrandField)) {
            locationBrandCtrl.disable();
            return;
        }

        if (this.isKitchenLocationType()) {
            // Auto-default Not Applicable only when locked for non-Supervisor roles.
            // Supervisor may clear/change Location Brand; do not repopulate on editability refresh.
            if (this.isKitchenLockedField('locationBrand')) {
                if (!locationBrandCtrl.value) {
                    locationBrandCtrl.setValue(LOCATION_BRANDS.NOT_APPLICABLE, { emitEvent: false });
                }
                locationBrandCtrl.disable({ emitEvent: false });
            } else {
                locationBrandCtrl.enable({ emitEvent: false });
            }
            return;
        }

        if (this.locationManagementApplicabilityService.isLocationBrandApplicable(this.store.requestData())) {
            locationBrandCtrl.enable();
        } else {
            locationBrandCtrl.reset();
            locationBrandCtrl.disable();
        }
    }

    setAvoltaBrandEditability(): void {
        const avoltaBrandFieldCheck = this.store.fields.find(f => f.field === 'avoltaBrand');
        if (this.store.isFixedAttributeField(avoltaBrandFieldCheck)) {
            return;
        }
        const avoltaBrandCtrl = this.addEditForm.controls['avoltaBrand'];
        const avoltaBrandField = this.store.fields.find(f => f.field === 'avoltaBrand');

        if (this.store.isMarkedAsDisabledInProfile(avoltaBrandField)) {
            avoltaBrandCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isAvoltaBrandApplicable(this.store.requestData())) {
            avoltaBrandCtrl.enable();
        } else {
            avoltaBrandCtrl.disable();
        }
    }

    private setHybridTypeEditability(isReset: boolean) {
        const hybridTypeFieldCheck = this.store.fields.find(f => f.field === 'hybridType');
        if (this.store.isFixedAttributeField(hybridTypeFieldCheck)) {
            return;
        }
        const hybridTypeCtrl = this.addEditForm.controls['hybridType'];
        if (this.locationManagementApplicabilityService.isHybridTypeApplicable(this.store.requestData(), this.addEditForm)) {
            if (isReset) {
                hybridTypeCtrl.reset();
            }
            hybridTypeCtrl.enable({ emitEvent: false });
        } else {
            hybridTypeCtrl.disable({ emitEvent: false });
        }
    }

    private setHybridFlagEditability() {
        const hybridFlagFieldCheck = this.store.fields.find(f => f.field === 'hybridFlag');
        if (this.store.isFixedAttributeField(hybridFlagFieldCheck)) {
            return;
        }
        const hybridFlagCtrl = this.addEditForm.controls['hybridFlag'];
        const hybridTypeCtrl = this.addEditForm.controls['hybridType'];

        if (this.locationManagementApplicabilityService.isHybridFlagApplicable(this.store.requestData())) {
            hybridFlagCtrl.enable({ emitEvent: false });
        } else {
            hybridFlagCtrl.disable({ emitEvent: false });
            hybridTypeCtrl.disable({ emitEvent: false });
        }
    }

    setAvoltaFbBrandEditability(): void {
        const avoltaFbBrandFieldCheck = this.store.fields.find(f => f.field === 'avoltaFbBrand');
        if (this.store.isFixedAttributeField(avoltaFbBrandFieldCheck)) {
            return;
        }
        const avoltaFbBrandCtrl = this.addEditForm.controls['avoltaFbBrand'];
        const avoltaFbBrandField = this.store.fields.find(f => f.field === 'avoltaFbBrand');

        if (this.store.isMarkedAsDisabledInProfile(avoltaFbBrandField)) {
            avoltaFbBrandCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isAvoltaFbBrandApplicable(this.store.requestData())) {
            avoltaFbBrandCtrl.enable();
        } else {
            avoltaFbBrandCtrl.disable();
        }
    }

    setRetailMonoBrandEditability(): void {
        const retailMonoBrandFieldCheck = this.store.fields.find(f => f.field === 'retailMonoBrand');
        if (this.store.isFixedAttributeField(retailMonoBrandFieldCheck)) {
            return;
        }
        const retailMonoBrandCtrl = this.addEditForm.controls['retailMonoBrand'];
        const retailMonoBrandField = this.store.fields.find(f => f.field === 'retailMonoBrand');

        if (this.store.isMarkedAsDisabledInProfile(retailMonoBrandField)) {
            retailMonoBrandCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isRetailMonoBrandApplicable(this.store.requestData())) {
            retailMonoBrandCtrl.enable();
        } else {
            retailMonoBrandCtrl.disable();
        }
    }

    setFbMonoBrandEditability(): void {
        const fbMonoBrandFieldCheck = this.store.fields.find(f => f.field === 'fbMonoBrand');
        if (this.store.isFixedAttributeField(fbMonoBrandFieldCheck)) {
            return;
        }
        const fbMonoBrandCtrl = this.addEditForm.controls['fbMonoBrand'];
        const fbMonoBrandField = this.store.fields.find(f => f.field === 'fbMonoBrand');

        if (this.store.isMarkedAsDisabledInProfile(fbMonoBrandField)) {
            fbMonoBrandCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isFbMonoBrandApplicable(this.store.requestData())) {
            fbMonoBrandCtrl.enable();
        } else {
            fbMonoBrandCtrl.disable();
        }
    }

    private setLocalStoreCodeFBEditability(): void {
        const localStoreCodeFBFieldCheck = this.store.fields.find(f => f.field === 'localStoreCodeFB');
        if (this.store.isFixedAttributeField(localStoreCodeFBFieldCheck)) {
            return;
        }
        const localStoreCodeFBCtrl = this.addEditForm.controls['localStoreCodeFB'];
        const localStoreCodeFBField = this.store.fields.find(f => f.field === 'localStoreCodeFB');

        if (this.store.isControlFixed('localStoreCodeFB')) {
            localStoreCodeFBCtrl.disable();
            return;
        }

        if (this.store.isMarkedAsDisabledInProfile(localStoreCodeFBField)) {
            localStoreCodeFBCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isLocalStoreCodeFBApplicable(this.store.requestData(), this.addEditForm)) {
            localStoreCodeFBCtrl.enable();
        } else {
            localStoreCodeFBCtrl.reset();
            localStoreCodeFBCtrl.disable();
        }
    }

    private setAirportEditability(): void {
        const airportFieldCheck = this.store.fields.find(f => f.field === 'airport');
        if (this.store.isFixedAttributeField(airportFieldCheck)) {
            return;
        }
        const airportCtrl = this.addEditForm.controls['airport'];
        const airportField = this.store.fields.find(f => f.field === 'airport');

        if (this.store.isMarkedAsDisabledInProfile(airportField)) {
            airportCtrl.disable({emitEvent: false});
            return;
        }

        if (this.parentFieldIsEmpty(airportField)) {
            airportCtrl.reset();
            airportCtrl.disable({ emitEvent: false });
        } else {
            airportCtrl.enable({ emitEvent: false });
        }
    }

    private handleRetailTaxationTypeEditability(businessTypeLvl2Ctrl: FormControl, taxationTypeValue: string): boolean {
        if (taxationTypeValue === TAXATION_TYPE.DUTY_FREE) {
            businessTypeLvl2Ctrl.disable({ emitEvent: false });
            return true;
        }
        if (taxationTypeValue === TAXATION_TYPE.DUTY_PAID || taxationTypeValue === TAXATION_TYPE.NOT_APPLICABLE) {
            if (this.locationManagementApplicabilityService.isBusinessTypeLevel2Applicable(this.store.requestData(), this.addEditForm)) {
                businessTypeLvl2Ctrl.enable({ emitEvent: false });
            }
            return true;
        }
        return false;
    }

    private setBusinessTypeLevel2Editability(): void {
        const businessTypeLvl2Ctrl = this.addEditForm.controls['businessTypeLvl2'] as FormControl;
        const businessTypeLvl2Field = this.store.fields.find(f => f.field === 'businessTypeLvl2');

        if (this.store.isControlFixed('businessTypeLvl2')) {
            businessTypeLvl2Ctrl.disable({emitEvent: false});
            return;
        }

        if (this.store.isMarkedAsDisabledInProfile(businessTypeLvl2Field)) {
            businessTypeLvl2Ctrl.disable({emitEvent: false});
            return;
        }

        if (this.handleNorthAmericaBusinessTypeLevel2Editability(businessTypeLvl2Ctrl)) {
            return;
        }

        this.applyDefaultBusinessTypeLevel2Editability(businessTypeLvl2Ctrl);
    }

    private handleNorthAmericaBusinessTypeLevel2Editability(businessTypeLvl2Ctrl: FormControl): boolean {
        const { isNorthAmerica, businessTypeValue, taxationTypeValue } = this.getNorthAmericaBusinessContext();
        if (!isNorthAmerica) {
            return false;
        }

        if (businessTypeValue === BUSINESS_TYPE.RETAIL && !taxationTypeValue) {
            businessTypeLvl2Ctrl.reset();
            businessTypeLvl2Ctrl.disable({emitEvent: false});
            return true;
        }

        if (businessTypeValue === BUSINESS_TYPE.RETAIL && taxationTypeValue) {
            return this.handleRetailTaxationTypeEditability(businessTypeLvl2Ctrl, taxationTypeValue);
        }

        if (businessTypeValue === BUSINESS_TYPE.FB) {
            this.applyFbBusinessTypeLevel2Editability(businessTypeLvl2Ctrl);
            return true;
        }

        return false;
    }

    private applyFbBusinessTypeLevel2Editability(businessTypeLvl2Ctrl: FormControl): void {
        if (this.isKitchenLocationType()) {
            this.enableBusinessTypeLevel2IfApplicable(businessTypeLvl2Ctrl);
            return;
        }
        businessTypeLvl2Ctrl.disable({emitEvent: false});
    }

    private applyDefaultBusinessTypeLevel2Editability(businessTypeLvl2Ctrl: FormControl): void {
        const canEnable =
            businessTypeLvl2Ctrl?.value?.code !== BUSINESS_TYPE.FB &&
            this.locationManagementApplicabilityService.isBusinessTypeLevel2Applicable(
                this.store.requestData(),
                this.addEditForm
            );

        if (canEnable) {
            businessTypeLvl2Ctrl.enable({emitEvent: false});
            return;
        }

        if (this.isKitchenLocationType()) {
            this.enableBusinessTypeLevel2IfApplicable(businessTypeLvl2Ctrl);
            return;
        }

        businessTypeLvl2Ctrl.disable({emitEvent: false});
    }

    private setTerminalEditability(): void {
        const terminalFieldCheck = this.store.fields.find(f => f.field === 'terminal');
        if (this.store.isFixedAttributeField(terminalFieldCheck)) {
            return;
        }
        const terminalCtrl = this.addEditForm.controls['terminal'];
        const terminalField = this.store.fields.find(f => f.field === 'terminal');

        if (this.store.isMarkedAsDisabledInProfile(terminalField)) {
            terminalCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isTerminalApplicable(this.store.requestData())) {
            terminalCtrl.enable();
        } else {
            terminalCtrl.reset();
            terminalCtrl.disable();
        }
    }

    setSecurityZoneEditability(): void {
        const securityZoneFieldCheck = this.store.fields.find(f => f.field === 'securityZone');
        if (this.store.isFixedAttributeField(securityZoneFieldCheck)) {
            return;
        }
        const securityZoneCtrl = this.addEditForm.controls['securityZone'];
        const securityZoneField = this.store.fields.find(f => f.field === 'securityZone');

        if (this.store.isMarkedAsDisabledInProfile(securityZoneField)) {
            securityZoneCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isSecurityZoneApplicable(this.store.requestData(), this.addEditForm)) {
            if(securityZoneCtrl.disabled) {
                this.conditionallyGetSecurityZonesAndPreselect();
            }
            securityZoneCtrl.enable({emitEvent: false});
        } else {
            if (this.locationManagementApplicabilityService.isSecurityZoneEditable(this.store.requestData())) {
                securityZoneCtrl.reset();
            }
            securityZoneCtrl.disable({emitEvent: false});
        }
    }

    private setExternalMultiBrandEditability(): void {
        const multiBrandFieldCheck = this.store.fields.find(f => f.field === 'multiBrand');
        if (this.store.isFixedAttributeField(multiBrandFieldCheck)) {
            return;
        }
        const externalMultiBrandCtrl = this.addEditForm.controls['multiBrand'];
        const multiBrandField = this.store.fields.find(f => f.field === 'multiBrand');

        if (this.store.isMarkedAsDisabledInProfile(multiBrandField)) {
            externalMultiBrandCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isMultiBrandApplicable(this.store.requestData())) {
            externalMultiBrandCtrl.enable();
        } else {
            externalMultiBrandCtrl.disable();
        }
    }

    private setExternalFbMultiBrandEditability(): void {
        const fbMultiBrandFieldCheck = this.store.fields.find(f => f.field === 'fbMultiBrand');
        if (this.store.isFixedAttributeField(fbMultiBrandFieldCheck)) {
            return;
        }
        const fbMultiBrandCtrl = this.addEditForm.controls['fbMultiBrand'];
        const fbMultiBrandField = this.store.fields.find(f => f.field === 'fbMultiBrand');

        if (this.store.isMarkedAsDisabledInProfile(fbMultiBrandField)) {
            fbMultiBrandCtrl.disable();
            return;
        }

        if (this.locationManagementApplicabilityService.isFbMultiBrandApplicable(this.store.requestData())) {
            fbMultiBrandCtrl.enable();
        } else {
            fbMultiBrandCtrl.disable();
        }
    }

    private resetChildFields(fieldName: string): void {
        const children = this.store.fields.filter(f => f.parentField === fieldName);
        for (const f of children) {
            this.resetField(f.field);
        }
    }

    private resetField(fieldName: string): void {
        const field = this.store.fields.find(f => f.field === fieldName);
        if (!this.store.isFixedAttributeField(field)) {
            this.helperService.resetField(field, this.addEditForm);
        }
        this.resetChildFields(fieldName);
    }

    removeFormError(field: LocationAddEditFormField): void {
        const fieldName = field.field;
        let fieldCtrl = this.addEditForm.controls[fieldName] as FormControl;

        fieldCtrl = this.determineSubfield(fieldName, fieldCtrl, 'shopSize')
        fieldCtrl = this.determineSubfield(fieldName, fieldCtrl, 'gpsInformation');

        const isMandatory = this.locationManagementMandatoryService.isFieldMandatory(field, this.store.requestData());
        const remainingErrors = this.locationScheduleSectionRef?.
            computeRemainingWorkingDaysErrors(fieldName, fieldCtrl, isMandatory);

        this.store.setFormErrors(remainingErrors || []);
    }

    parentFieldIsEmpty(field: LocationAddEditFormField): string | null {
        const parentFields = Array.isArray(field?.parentField) ? field.parentField : [field?.parentField];
        for (const parentFieldName of parentFields) {
            const parentField = this.store.fields.find(f => f.field === parentFieldName);
            const parentFieldCtrl = this.addEditForm.controls[parentFieldName];
            if (!parentField) {
                continue;
            }
            const isEmpty = parentField.inputType === 'radio'
                ? ![false, true].includes(parentFieldCtrl?.value)
                : !parentFieldCtrl?.value;

            if (isEmpty) {
                return parentFieldName;
            }
        }
        return null;
    }

    removeZero($event: any, addEditForm: UntypedFormGroup, field: LocationAddEditFormField, subfield?: LocationAddEditFormField): void {
        if (field?.readonly || subfield?.readonly) {
            return;
        }
        this.locationFormService.removeZero($event, addEditForm, field, subfield);
    }

    onFieldBlur(field: LocationAddEditFormField, event: any): void {
        if (event?.relatedTarget?.nodeName === 'MAT-OPTION') {
            return;
        }

        if (field.inputType === 'text') {
            this.trimSpacesFromField(field);
        }

        const control: UntypedFormControl = field.formControl as FormControl;

        if (field.inputType === 'text' && event.target.value === '') {
            control.setValue(null);
        }
        if (field.inputType === 'number') {
            const value = control.value;
            const positiveValue = this.locationFormService.handleNegativeValue(value, field);
            const roundedValue = this.locationFormService.handleNumberOfDigits(positiveValue, field);
            control.setValue(roundedValue);
        }
    }

    trimSpacesFromField(field: LocationAddEditFormField) {
        let formValue: string;
        let formControl;
        if (field.fieldContainer) {
            const containerCtrl = this.addEditForm.get(field.fieldContainer);
            formControl = containerCtrl.get(field.formControlName) as FormControl;
            formValue = formControl.value;
        } else {
            formControl = this.addEditForm.get(field.formControlName) as FormControl;
            formValue = formControl.value;
        }
        const trimmedFieldValue = (formValue || '').trim();
        formControl.setValue(trimmedFieldValue);
        return trimmedFieldValue;
    }

    trimLocalName(): void {
        const localNameValue = this.addEditForm.controls['localStoreName'].value;
        this.addEditForm.controls['localStoreName'].setValue((localNameValue ?? '').trim());
    }

    private disableAllChildFields(): void {
        const childFields = this.store.fields.filter(f => f.parentField && !f.alwaysDisabled);
        for (const childField of childFields) {
            if (this.parentFieldIsEmpty(childField)) {
                this.addEditForm.controls[childField.formControlName].disable();
            }
        }
    }

    enableOrDisableChildFields(parentFieldName: string): void {
        const childFields = this.store.fields.filter(f => f.parentField === parentFieldName);
        if (!childFields.length) {
            return;
        }
        for (const childField of childFields) {
            const adjacentNotKnownCheckbox = childField.alwaysHidden && childField.inputType === 'checkbox';
            const notDisplayedInSection = !this.locationManagementVisibilityService.isFieldVisible(
                childField,
                this.store.requestData(),
                this.store.isFormInFinalStatus(),
                this.addEditForm
            );
            const shouldDisableChild =
                this.isFieldDisabled(childField) || (!adjacentNotKnownCheckbox && notDisplayedInSection);

            if (shouldDisableChild) {
                if (!['isDistributionCenter', 'isFranchise', 'sapSiteGroupingRequired', 'hybridFlag'].includes(childField.field)) {
                    if (!this.store.isFixedAttributeField(childField) || childField.field === 'isWalkthrough') {
                        this.addEditForm.controls[childField.formControlName].reset();
                        this.clearFieldOptions(childField);
                    }
                }
                this.addEditForm.controls[childField.formControlName].disable({ emitEvent: false });
            } else {
                this.addEditForm.controls[childField.formControlName].enable({ emitEvent: false });
            }
            this.enableOrDisableChildFields(childField.field);
        }
    }

    private disableFieldsByProfile(): void {
        const disabledByProfile = this.store.fields.filter(f => this.store.profile()?.disabledFields?.includes(f.field));
        for (const f of disabledByProfile) {
            this.addEditForm.controls[f.field].disable({emitEvent: false});
        }

        const withSubFields = this.store.fields.filter(f => !!f.subFields);
        for (const f of withSubFields) {
            this.addEditForm.controls[f.field].enable();
            for (const subfield of f.subFields) {
                if (this.store.profile()?.disabledFields?.includes(subfield.field) || subfield.alwaysDisabled) {
                    const parentControl: UntypedFormArray = this.addEditForm.controls[f.field] as UntypedFormArray;
                    parentControl.controls[subfield.field].disable();
                }
            }
        }
    }

    findProfileByRoleAndStatus(): void {
        const mostPermissiveRole = this.locationManagementPermissionsService.getMostPermissiveRoleAvailable();
        const requestStatus = this.store.requestData().requestStatus || REQUEST_STATUS.NEW;

        this.store.setProfile(LOCATION_PROFILES.find(
            profile => profile.roles.includes(mostPermissiveRole.value) && profile.locationStatuses.includes(requestStatus)
        ));
    }

    private fieldHasParent(field: LocationAddEditFormField): boolean {
        return !!field.parentField;
    }

    private determineSubfield(fieldName: string, fieldCtrl: FormControl, mainFieldName: string): FormControl {
        const mainField: LocationAddEditFormField = this.store.fields.find(f => f.field === mainFieldName);
        const mainFieldSubFields: string[] = mainField?.subFields?.map(subfield => subfield.field);

        if (mainFieldSubFields?.includes(fieldName)) {
            const formGroup: UntypedFormGroup = this.addEditForm.get(mainFieldName) as FormGroup;
            fieldCtrl = formGroup.get(fieldName) as FormControl;
        }
        return fieldCtrl;
    }

    selectDeselectAll(field: LocationAddEditFormField, event: MatCheckboxChange): void {
        if (!this.store.isFixedAttributeField(field)) {
            this.addEditForm.controls[field.field].reset();
        }

        switch (field.field) {
            case 'categories':
                this.selectDeselectAllCategories(field, event);
                break;

            case 'multiBrand':
                this.selectDeselectAllMultibrands(field, event);
                break;

            case 'fbMultiBrand':
            this.selectDeselectAllFbMultibrands(field, event);
                break;
        }

        if (event.checked) {
            this.removeFormError(field);
        }
    }

    selectDeselectAllCategories(field: LocationAddEditFormField, event: MatCheckboxChange) {
        if (event.checked && !this.store.isFixedAttributeField(field)) {
            this.addEditForm.controls[field.field].setValue(this.locationManagementFormDataService[field.options]);
        }
    }

    selectDeselectAllMultibrands(field: LocationAddEditFormField, event: MatCheckboxChange) {
        if (event.checked) {
            this.locationManagementFormDataService.loadAllBrands();
        }
    }

    selectDeselectAllFbMultibrands(field: LocationAddEditFormField, event: MatCheckboxChange) {
        if (event.checked) {
            this.locationManagementFormDataService.loadAllFbBrands();
        }
    }

    allCategoriesAreSelected(field: LocationAddEditFormField): boolean {
        if (!this.locationManagementFormDataService[field.options] || !this.store.requestData()[field.field]) {
            return false;
        }
        const selectedItemsIds = new Set(this.store.requestData()[field.field].map(item => item.id));
        return this.locationManagementFormDataService[field.options].every(item => selectedItemsIds.has(item.id));
    }

    allFbMultiBrandsAreSelected(field: LocationAddEditFormField): boolean {
        if (!this.locationManagementFormDataService[field.options] || !this.store.requestData()[field.field]) {
            return false;
        }

        const fbMultiBrandCtrl = this.addEditForm.controls['fbMultiBrand'];
        const numberOfSelectedItems = fbMultiBrandCtrl.value.length;
        if (!this.numberOfTotalFbBrands) {
            return false;
        }
        return numberOfSelectedItems === this.numberOfTotalFbBrands;
    }

    allMultibrandsAreSelected(field: LocationAddEditFormField): boolean {
        if (!this.locationManagementFormDataService[field.options] || !this.store.requestData()[field.field]) {
            return false;
        }

        const multiBrandCtrl = this.addEditForm.controls['multiBrand'];
        const numberOfSelectedItems = multiBrandCtrl.value.length;
        if (!this.numberOfTotalBrands) {
            return false;
        }
        return numberOfSelectedItems === this.numberOfTotalBrands;
    }

    isFbMultiBrandSelected(field: LocationAddEditFormField, item: any): boolean {
        return this.allFbMultiBrandsAreSelected(field) || !!this.store.requestData()[field.field].includes(item.id);
    }

    isCategorySelected(field: LocationAddEditFormField, item: any): boolean {
        return !!this.store.requestData()[field.field].some(category => category.code === item.code);
    }

    isMultibrandSelected(field: LocationAddEditFormField, item: any): boolean {
        return this.allMultibrandsAreSelected(field) || !!this.store.requestData()[field.field].includes(item.id);
    }

    isDropdownCloseButtonDisplayed(field: LocationAddEditFormField): boolean {
        const hasValue = this.helperService.fieldHasValue(field, this.addEditForm);
        const isDisabled = this.isFieldDisabled(field);
        // Legacy branch intentionally disabled.
        // `locationStatus` is configured as `autocomplete` in schedule-section constants (current and recent history),
        // so this dropdown-specific special-case is not reached.
        // if (field.field === LOCATION_STATUS_FIELD) {
        //     return hasValue && !isDisabled && !this.store.requestData().alreadyInSubmitStatus;
        // }
        return hasValue && !isDisabled;
    }

    clearField(field: LocationAddEditFormField, event?: any): void {
        // Ignore only empty input key events; button/icon clear clicks must still clear the value.
        if (event?.target?.tagName === 'INPUT' && event?.target?.value === '') {
            return;
        }
        if (this.store.isFixedAttributeField(field)) {
            return;
        }
        this.helperService.resetField(field, this.addEditForm);

        const { [field.field]: _removed, ...remaining } = this.store.requestData() as Record<string, unknown>;
        this.store.setRequestData(remaining as ILocationDetails);

        this.clearFieldOptions(field);
        this.removeFormError(field);

        this.setFieldsEditability();
        this.enableOrDisableChildFields(field.field);
    }

    private clearFieldOptions(field: LocationAddEditFormField) {
        if (field.hasBEFiltering) {
            this.locationManagementFormDataService[field.options] = null;
        }
    }

    // This only happens for field === 'localShopCode'
    // we should move this into it's own component when it comes to refactor the code
    // and it can only be from 'text' to 'dropdown' or the opposite
    // we have some legacy code that also triggers it for 'autocomplete' but it's no longer the case
    isSwitchVisible(field: LocationAddEditFormField): boolean {
        if (field.field === 'localShopCode') {
            const localShopCodes = this.locationManagementFormDataService.localShopCodes;
            return this.isFieldOfInputType('localShopCode', 'dropdown') || !!localShopCodes.length;
        }
        return !!field.variableInputType;
    }

    private triggerSnackbar(): void {
        if (this.isFormValid()) {
            return;
        }
        this.helperService.triggerSnackBar(VALIDATION_ERRORS_MESSAGE, 10, 'dismissable');
    }

    listenToDataChanges(resp: ILocationDataSubject): void {
        const controls = this.addEditForm.controls;
        const setControlValue = (controlName: string, value: any) => {
            this.store.setControlValueIfAllowed(controls[controlName], controlName, value);
        };
        const setControlDisabledState = (controlName: string, isDisabled: boolean) => {
            this.setDataChangeControlDisabledState(controls, controlName, isDisabled);
        };
        const handleSingleOption = (
            controlName: string,
            options: string[] | ILookup[],
            field: LocationAddEditFormField,
            isDisabled = true
        ) => {
            this.handleDataChangeSingleOption(resp, setControlValue, setControlDisabledState, controlName, options, field, isDisabled);
        };
        const handleResolveAndSingle = (
            controlName: string,
            options: string[] | ILookup[],
            isDisabled = true
        ) => {
            this.handleDataChangeResolveAndSingle(
                resp,
                controls,
                setControlValue,
                setControlDisabledState,
                controlName,
                options,
                isDisabled
            );
        };
        const resolveOptions = (controlName: string, field: any) => {
            this.resolveDataChangeOptions(resp, controls, setControlValue, controlName, field);
        };

        switch (resp.field) {
            case 'company':
                this.handleCompanyCase(controls, setControlValue, setControlDisabledState);
                break;

            case 'country-company':
            case 'region-company':
            case 'subregion-company':
            case 'division-company':
            case 'schengen':
            case 'salesType':
                setControlValue(resp.field.replace('-company', ''), resp.value);
                if (resp.field === 'salesType' && this.isKitchenLockedField('salesType')) {
                    setControlDisabledState('salesType', true);
                }
                break;

            case 'businessUnit-company': {
                setControlValue('businessUnit', resp.value);
                break;
            }
            case 'cluster-company':
                setControlValue('cluster', resp.value);
                this.loadCountries();
                break;

            case 'branch':
                this.handleBranchCase(resp, setControlValue, setControlDisabledState);
                break;

            case 'backOffice':
                this.handleBackOfficeDataChange(controls);
                break;

            case 'securityZone':
                handleResolveAndSingle('securityZone', this.locationManagementFormDataService.securityZones, false);
                break;

            case 'hybridType':
                handleResolveAndSingle('hybridType', this.locationManagementFormDataService.hybridTypes);
                break;

            case 'globalCode':
                this.handleGlobalCodeDataChange(resp, setControlValue);
                break;

            case 'codeSmall':
                setControlValue('globalCodeSmall', resp.value);
                break;

            case 'misCode':
                setControlValue('locationMisCode', resp.value);
                break;

            case 'multiBrand':
            case 'fbMultiBrand':
                setControlValue(resp.field, [...resp.value]);
                break;

            case 'totalBrands':
                this.numberOfTotalBrands = resp.value;
                break;

            case 'totalFbBrands':
                this.numberOfTotalFbBrands = resp.value;
                break;

            case 'locationBrand':
                handleResolveAndSingle('locationBrand', this.locationManagementFormDataService.locationBrands);
                break;

            case 'shopGrade':
                handleResolveAndSingle('shopGrade', this.locationManagementFormDataService.shopGrades, this.isKitchenLockedField('shopGrade'));
                break;

            case 'terminalPassengerType':
                handleResolveAndSingle('terminalPassengerType', this.locationManagementFormDataService.terminalPassengerTypes, false);
                break;

            case 'businessTypeLvl2':
                this.handleBusinessTypeLvl2DataChange(resp, controls, setControlValue, setControlDisabledState);
                break;

            case 'terminal':
                handleSingleOption('terminal', this.locationManagementFormDataService.terminals, this.store.fields.find(f => f.field === 'terminal'), false);
                break;

            case 'airport':
                handleSingleOption('airport', this.locationManagementFormDataService.airports, this.store.fields.find(f => f.field === 'airport'), false);
                break;

            case 'city':
                this.handleCityDataChange(resp, setControlValue, setControlDisabledState);
                break;

            case 'operation':
                handleSingleOption('operation', this.locationManagementFormDataService.operations, this.store.fields.find(f => f.field === 'operation'), false);
                break;

            case 'taxationType':
                this.handleTaxationTypeDataChange(resp, setControlValue, setControlDisabledState);
                break;

            case 'channel':
            case LOCATION_STATUS_FIELD:
            case 'financialShopType':
                resolveOptions(resp.field, this.store.fields.find(f => f.field === resp.field));
                break;

            case 'shopType':
                resolveOptions(resp.field, this.store.fields.find(f => f.field === resp.field));
                break;

            default:
                break;
        }
    }

    private setDataChangeControlDisabledState(controls: any, controlName: string, isDisabled: boolean): void {
        const control = controls[controlName];
        const field = FormHelper.findFieldByControlName(controlName, this.store.fields);
        const shouldStayDisabled = !!field && this.store.isFixedAttributeField(field);

        if (control) {
            if (isDisabled || shouldStayDisabled) {
                control.disable({ emitEvent: false });
                return;
            }
            control.enable({ emitEvent: false });
        }
    }

    private handleDataChangeSingleOption(
        resp: ILocationDataSubject,
        setControlValue: Function,
        setControlDisabledState: Function,
        controlName: string,
        options: string[] | ILookup[],
        field: LocationAddEditFormField,
        isDisabled = true
    ): void {
        if (options.length === 1 && resp.value === '') {
            setControlValue(controlName, options[0]);
            setControlDisabledState(controlName, isDisabled);
            this.removeFormError(field);
        }
    }

    private resolveDataChangeOptions(
        resp: ILocationDataSubject,
        controls: any,
        setControlValue: Function,
        controlName: string,
        field: any
    ): void {
        const control = controls[controlName];
        if (control?.value && typeof control.value === 'string') {
            const option = this.locationManagementFormDataService
                .getOptions(field)
                .find(x => x.code === control.value || x.label === control.value);
            if (option) setControlValue(controlName, option);
        } else if (!!resp?.value && typeof resp.value !== 'string') {
            setControlValue(controlName, resp.value);
        }
    }

    private handleDataChangeResolveAndSingle(
        resp: ILocationDataSubject,
        controls: any,
        setControlValue: Function,
        setControlDisabledState: Function,
        controlName: string,
        options: string[] | ILookup[],
        isDisabled = true
    ): void {
        const field = this.store.fields.find(f => f.field === controlName);
        this.resolveDataChangeOptions(resp, controls, setControlValue, controlName, field);
        this.handleDataChangeSingleOption(resp, setControlValue, setControlDisabledState, controlName, options, field, isDisabled);
    }

    private handleBackOfficeDataChange(controls: any): void {
        if (!controls['backOffice']?.value) this.preselectBackOffice();
    }

    private handleGlobalCodeDataChange(resp: ILocationDataSubject, setControlValue: Function): void {
        const globalShopCodeField = this.store.fields.find(f => f.field === 'globalCode');
        setControlValue('globalCode', resp.value);
        this.store.updateRequestData({ globalCode: resp.value });
        this.removeFormError(globalShopCodeField);
        this.updateTitle();
    }

    private handleBusinessTypeLvl2DataChange(
        resp: ILocationDataSubject,
        controls: any,
        setControlValue: Function,
        setControlDisabledState: Function
    ): void {
        const businessTypeLvl2Field = this.store.fields.find(f => f.field === 'businessTypeLvl2');
        const businessTypeLvl2Ctrl = controls['businessTypeLvl2'];
        const { isNorthAmerica, businessTypeValue, taxationTypeValue } = this.getNorthAmericaBusinessContext();
        const isKitchenSuggestion = this.isKitchenLocationType();
        const isDutyPaidSuggestedOnly =
            isNorthAmerica &&
            businessTypeValue === BUSINESS_TYPE.RETAIL &&
            taxationTypeValue === TAXATION_TYPE.DUTY_PAID;
        const isSuggestedOnly = isKitchenSuggestion || isDutyPaidSuggestedOnly;

        if (businessTypeLvl2Ctrl?.value && typeof businessTypeLvl2Ctrl.value === 'string') {
            this.resolveDataChangeOptions(resp, controls, setControlValue, 'businessTypeLvl2', businessTypeLvl2Field);
        } else if (!!resp?.value && typeof resp.value !== 'string') {
            this.applyBusinessTypeLvl2Value(
                resp,
                businessTypeLvl2Ctrl,
                isSuggestedOnly,
                setControlValue,
                isKitchenSuggestion
            );
        }

        this.handleDataChangeSingleOption(
            resp,
            setControlValue,
            setControlDisabledState,
            'businessTypeLvl2',
            this.locationManagementFormDataService.businessTypesLevel2,
            businessTypeLvl2Field,
            !isSuggestedOnly
        );
    }

    private applyBusinessTypeLvl2Value(
        resp: ILocationDataSubject,
        businessTypeLvl2Ctrl: AbstractControl,
        isSuggestedOnly: boolean,
        setControlValue: Function,
        isKitchenSuggestion = false
    ): void {
        if (isSuggestedOnly) {
            if (!businessTypeLvl2Ctrl?.value && (isKitchenSuggestion || !this.dutyPaidBusinessTypeLvl2SuggestionApplied)) {
                setControlValue('businessTypeLvl2', resp.value);
                if (!isKitchenSuggestion) {
                    this.dutyPaidBusinessTypeLvl2SuggestionApplied = true;
                }
            }
            return;
        }
        setControlValue('businessTypeLvl2', resp.value);
    }

    private handleCityDataChange(
        resp: ILocationDataSubject,
        setControlValue: Function,
        setControlDisabledState: Function
    ): void {
        if (this.locationManagementFormDataService.cities.length === 1) {
            this.handleDataChangeSingleOption(
                resp,
                setControlValue,
                setControlDisabledState,
                'city',
                this.locationManagementFormDataService.cities[0].options,
                this.store.fields.find(f => f.field === 'city'),
                false
            );
        }
    }

    private handleTaxationTypeDataChange(
        resp: ILocationDataSubject,
        setControlValue: Function,
        setControlDisabledState: Function
    ): void {
        if (typeof resp.value === 'string' && !!resp.value) {
            setControlValue('taxationType', resp.value);
            if (this.isKitchenLockedField('taxationType')) {
                setControlDisabledState('taxationType', true);
            }
            return;
        }
        this.handleDataChangeSingleOption(
            resp,
            setControlValue,
            setControlDisabledState,
            'taxationType',
            this.locationManagementFormDataService.taxationTypes,
            this.store.fields.find(f => f.field === 'taxationType'),
            this.isKitchenLockedField('taxationType')
        );
    }

    private handleCompanyCase(controls: any, setControlValue: Function, setControlDisabledState: Function) {
        if (this.hasOnlyOneCompanyAvailable()) {
            if (!controls['company'].value) {
                const company = this.locationManagementFormDataService.companies[0]?.options[0];
                setControlValue('company', company);
                this.enableOrDisableChildFields('company');
            }
            setControlDisabledState('company', true);
        }
        if (controls['company'].value) {
            this.setGroup(controls['company'].value);
            this.locationManagementFormDataService.loadFieldsByCompany(controls['company'].value);
        }
    }

    private handleBranchCase(resp: ILocationDataSubject, setControlValue: Function, setControlDisabledState: Function) {
        const branchField = this.store.fields.find(f => f.field === 'branch');
        if (this.hasOnlyOneBranchAvailable()) {
            setControlValue('branch', resp.value);
            setControlDisabledState('branch', true);
            this.removeFormError(branchField);
            this.locationManagementFormDataService.loadFieldsByBranch(this.store.requestData());
        } else {
            setControlDisabledState('branch', false);
        }
        setControlDisabledState('backOffice', true);
    }

    loadCountries(): void {
        const clusterCtrl = this.addEditForm.controls['cluster'];
        if (!!clusterCtrl.value && !!clusterCtrl.value.id) {
            const reqCountry = { clusterId: clusterCtrl.value.id };
            this.locationManagementFormDataService.loadCountries(reqCountry);
        }
    }

    preselectBackOffice(): void {
        const backOffices = this.locationManagementFormDataService.backOffices;
        const backOfficeCtrl = this.addEditForm.controls['backOffice'];
        const backOfficeField = this.store.fields.find(f => f.field === 'backOffice');

        if (!!backOffices && !!backOffices.length) {
            backOfficeCtrl.enable({ emitEvent: false });

            if (this.hasOnlyOneBackOfficeAvailable() && !this.store.isFixedAttributeField(backOfficeField)) {
                backOfficeCtrl.setValue(backOffices[0]);
                backOfficeCtrl.disable({ emitEvent: false });
                this.store.updateRequestData({ backOffice: backOffices[0] });
                this.removeFormError(backOfficeField);
            }
        }

        if (!backOffices?.length) {
            this.store.updateRequestData({ backOffice: null });
            this.clearField(backOfficeField);
            backOfficeCtrl.disable();
        }
    }

    private mapFormToLocationDetails(dataForm: ILocationDetails, company: ICompanyDetails): ILocationTransfer {
        const data: LocationDetailsWithFlattenedRelations =
            this.buildLocationDetailsForSave<LocationDetailsWithFlattenedRelations>(dataForm, company);

        const contactNumberData = this.locationCharacteristicsSectionRef?.getContactNumberData();
        const totalSpaceData = this.locationCharacteristicsSectionRef?.getTotalSpaceData(data);

        const workingDays = this.locationScheduleSectionRef?.buildWorkingDaysForSave(dataForm);

        FormHelper.normalizeWsrl3ForSave(data);

        const { dataWithoutFlattenedRelations, locationRelations: normalizedLocationRelations } =
            FormHelper.normalizeRelationsForSave(data);

        const reportingAttributes = this.reportingAttributesSectionRef?.getReportingAttributesForSave(data);

        return {
            ...dataWithoutFlattenedRelations,
            localStoreName: dataForm.localStoreName?.trim(),
            reasonMessages: this.reasonsList,
            fieldsWithErrors: {},
            locationRelations: normalizedLocationRelations,
            ...totalSpaceData,
            city: data.city,
            isAlreadyExistingLocalShopCode: this.isFieldOfInputType('localShopCode', 'dropdown'),
            alreadyInSubmitStatus: this.store.requestData().alreadyInSubmitStatus,
            completeStatus: this.store.requestData().completeStatus,
            localShopPosIds: data.localShopPosIds.filter(id => !!id),
            locationWorkingDays: workingDays,
            flightInfo: {
                securityZone: data.securityZone,
                concourse: data.concourse,
                gate: data.gate,
                schengen: data.schengen
            },
            serviceDetail: {
                serviceFormat: data.serviceFormat,
                kitchenConcept: data.kitchenConcept
            },
            selectedBrands: {
                locationBrand: data.locationBrand,
                avoltaBrand: data.avoltaBrand,
                avoltaFbBrand: data.avoltaFbBrand,
                retailMonoBrand: data.retailMonoBrand,
                fbMonoBrand: data.fbMonoBrand
            },
            posDetails: {
                posTech: data.posTech,
                posTechType: data.posTechType,
                posNo: Math.trunc(data.posNo)
            },
            contactDetails: {
                address: data.address,
                postCode: data.postCode,
                ...contactNumberData,
                contactEmail: data.contactEmail,
                gpsLat: data?.gpsInformation?.gpsLat,
                gpsLong: data?.gpsInformation?.gpsLong
            },
            reportingAttributes,
        };
    }

    private buildLocationDetailsForSave<T extends ILocationDetails>(
        dataForm: ILocationDetails,
        company: ICompanyDetails
    ): T {
        const data = { ...dataForm } as T;

        const isCopyFlow = !!(this.copiedLocationId && this.copyTypeId);
        data.wasCopied = isCopyFlow ? true : this.store.requestData().wasCopied;
        const resolvedCopyActionId = isCopyFlow ? this.copyTypeId : (this.store.requestData() as { copyActionId?: number })?.copyActionId;
        if (data.wasCopied && resolvedCopyActionId) {
            (data as { copyActionId?: number }).copyActionId = resolvedCopyActionId;
        }

        data.company = company;
        data.locationStatus = this.helperService.getCode(data.locationStatus);
        data.shopGrade = this.helperService.getCode(data.shopGrade);
        data.hybridType = this.helperService.getCode(data.hybridType) || '';
        data.shopType = this.helperService.getCode(data.shopType);
        data.businessTypeLvl2 = this.helperService.getCode(data.businessTypeLvl2) || '';
        data.terminalPassengerType = this.helperService.getCode(data.terminalPassengerType);

        this.normalizeIsWalkthroughForSave(data);

        data.locationOperationalSize =
            this.locationCharacteristicsSectionRef?.getTotalOperationalSpaceForSave() ??
            this.store.requestData().locationOperationalSize;

        return data;
    }

    private normalizeIsWalkthroughForSave(data: ILocationDetails): void {
        if (!this.locationManagementVisibilityService.isWalkthroughVisible(data)) {
            (data as { isWalkthrough?: boolean | null }).isWalkthrough = null;
        }
    }

    private getGlobalNameWithPrefixAndSuffix(): string {
        const globalNamePrefix = this.globalNamePrefix === GLOBAL_NAME_PREFIX_DEFAULT_VALUE ? null : this.globalNamePrefix;
        const globalNameSuffix = this.globalNameSuffix === GLOBAL_NAME_SUFFIX_DEFAULT_VALUE ? null : this.globalNameSuffix;
        const globalName = this.addEditForm.get('globalName')?.value?.trim();
        return [globalNamePrefix, globalName, globalNameSuffix].join(' ').trim();
    }

    navigateBack(): void {
        this.locationFormService.navigateBack();
    }

    copyToClipboard(field: LocationAddEditFormField): void {
        this.hasBeenCopied = true;
        const value = this.store.requestData()[field.field];
        this.clipboardService.copy(value);
        setTimeout(() => {
            this.hasBeenCopied = false;
        }, 1500);
    }

    openHistoryPopUp(field: LocationAddEditFormField): void {
        this.locationManagementHistoryDialogService.openHistoryPopUp(
            field,
            this.dialog,
            this.store.locationId()!,
            null,
            this.unitOfMeasure
        );
    }

    ngOnDestroy(): void {
        this.forbidUnitOfMeasureChange(false);
        this.store.reset();
    }

    private checkFormAfterInit(validationErrors: ILocationValidationErrors | null): void {
        FormHelper.updateFieldWarnings(this.addEditForm, this.store.requestData(), this.store.fields);
        this.triggerSnackbar();
        this.setActionsVisibility();

        if (!validationErrors) return;

        const filteredErrors = this.filterValidationErrors(validationErrors || {})
        this.store.setFormErrors(this.locationFormService.getFormErrors(filteredErrors));
    }
}
