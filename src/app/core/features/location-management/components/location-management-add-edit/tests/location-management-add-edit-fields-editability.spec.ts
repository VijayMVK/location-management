import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationManagementAddEditComponent } from '../location-management-add-edit.component';
import { ReactiveFormsModule, FormsModule, UntypedFormBuilder, FormGroup, FormControl } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { of } from 'rxjs';
import { ChangeDetectorRef } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import { LocationManagementOptionsEditabilityService } from 'app/core/features/location-management/services/location-management-options-editability.service';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { LocationManagementVisibilityService } from 'app/core/features/location-management/services/location-management-visibility.service';
import { LocationManagementActionsService } from 'app/core/features/location-management/services/location-management-actions.service';
import { LocationManagementTooltipService } from 'app/core/features/location-management/services/location-management-tooltip.service';
import { LocationManagementApplicabilityService } from 'app/core/features/location-management/services/location-management-applicability.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { LocationSizePanelService } from 'app/core/features/location-size/services/location-size-panel.service';
import { UnitsOfMeasureBroadcastService } from 'app/shared/components/units-of-measure/units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { StickyHeaderService } from 'app/shared/services/sticky-header.service';
import { AlertService } from 'app/core/services/alert.service';
import { HelperService } from 'app/core/services/helper.service';
import { ClipboardService } from 'ngx-clipboard';
import { AccountService } from 'app/core/services/account.service';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatMenuModule } from '@angular/material/menu';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowLeft, faReply, faTrashAlt, faSave } from '@fortawesome/free-solid-svg-icons';
import { MatTooltipModule } from '@angular/material/tooltip';
import { JhiAlertComponent } from 'app/core/components/alert/alert.component';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { TBC, TBC0 } from 'app/shared/constants/location-management-form-fields.constants';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { BUSINESS_TYPE, LOCATION_TYPES, TAXATION_TYPE } from 'app/shared/constants/location-management-form.constants';
import { provideHttpClient } from '@angular/common/http';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { ILocationHistory } from 'app/shared/models/location-management-response-models';
import { LocationManagementAddEditService } from '../../../services/location-management-add-edit.service';
import { LocationManagementHistoryDialogService } from '../../../services/location-management-history-dialog.service';
import { StatusPipe } from 'app/shared/pipes/status.pipe';
import { SaveAsDraftTooltipPipe } from 'app/shared/pipes/save-as-draft-tooltip.pipe';
import { SaveAsDraftPipe } from 'app/shared/pipes/save-as-draft.pipe';
import { GetAdjacentFieldPipe } from 'app/shared/pipes/get-adjacent-field.pipe';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { WorkingDaysService } from 'app/core/features/location-management/services/working-days.service';
import { LocationManagementCopyStoreService } from 'app/core/features/location-management/services/location-management-copy-store.service';
import { LocationManagementAddEditStoreService, BaseLocationManagementAddEditStoreService } from '../location-management-add-edit.store.service';

// Mock Services
class MockAccountService {
    identity() {
        return Promise.resolve({ user: 'testUser' });
    }
    getAuthenticationState() {
        return of({ user: 'testUser' });
    }
}
let locationManagementAddEditService: LocationManagementAddEditService;
let locationFormService: LocationFormService;
let locationManagementPermissionsService: LocationManagementPermissionsService;

const TEST_FIELD_NAMES = [
    'taxationType', 'sapSiteGroupingRequired', 'serviceFormat', 'kitchenConcept', 'locationBrand', 'avoltaBrand',
    'hybridFlag', 'hybridType', 'avoltaFbBrand', 'avoltaHybridBrand', 'retailMonoBrand', 'fbMonoBrand',
    'branch', 'backOffice', 'businessType', 'securityZone', 'shopSize', 'isDistributionCenter',
    'hudsonConcept', 'localStoreCodeFB', 'airport', 'terminal', 'contractEndDate', 'hfmShopCode', 'cfinUnknown',
    'localShopCode', 'localSiteCodeUnknown', 'sapSiteCode', 'sapSiteCodeUnknown', 'businessTypeLvl2', 'region'
];


const REQUEST_DATA: ILocationDetails = {
    id: 1,
    airport: { type: { name: 'Airport' } },
    globalName: 'CoreName',
    company: {
        id: 1,
        code: 'ABC',
        region: {},
        subregion: {}
    },
    sapSiteCode: 'MOCKSAPSITECODE',
    localShopCode: 'MockLocalShopCode',
    country: { id: 1, code: 'RO' },
    branch: { id: 1 },
    backOffice: { id: 1 },
    businessType: 'Hybrid',
    workingDays: [],
    reasonMessages: [],
    fbMultiBrand: [1, 3, 5]
};

const LOCATION_HISTORY: ILocationHistory[] = [
    { id: 1, updatedBy: 'admin', updatedDate: new Date(), historyField: { history: '' } }
];

describe('LocationManagementAddEditComponent Fields Editability', () => {
    let component: LocationManagementAddEditComponent;
    let fixture: ComponentFixture<LocationManagementAddEditComponent>;
    const setProfileDisabled = (disabled: boolean): void => {
        (component.store as any).isMarkedAsDisabledInProfile = jest.fn().mockReturnValue(disabled);
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                LocationManagementAddEditComponent, StatusPipe, SaveAsDraftTooltipPipe, SaveAsDraftPipe, JhiAlertComponent,
                ReactiveFormsModule,
                FormsModule,
                RouterModule,
                MatDialogModule,
                MatTableModule,
                NoopAnimationsModule,
                MatMenuModule,
                FontAwesomeModule,
                MatTooltipModule,
                MatIconModule,
                MatExpansionModule,
                MatButtonModule,
                MatCheckboxModule
            ],
            providers: [
                provideHttpClient(), provideHttpClientTesting(),
                UntypedFormBuilder,
                ChangeDetectorRef,
                DecimalPipe,
                GetAdjacentFieldPipe,
                { provide: ActivatedRoute, useValue: { params: of({ id: 1 }) } },
                LocationManagementAddEditService,
                LocationFormService,
                LocationManagementOptionsEditabilityService,
                LocationManagementPermissionsService,
                LocationManagementVisibilityService,
                LocationManagementHistoryDialogService,
                LocationManagementActionsService,
                LocationManagementTooltipService,
                LocationManagementApplicabilityService,
                LocationManagementTrackByService,
                LocationSizePanelService,
                UnitsOfMeasureBroadcastService,
                UnitsOfMeasureService,
                StickyHeaderService,
                UnitConversionPipe,
                AlertService,
                HelperService,
                ClipboardService,
                WorkingDaysService,
                { provide: AccountService, useClass: MockAccountService },
                LocationManagementCopyStoreService,
                { provide: Router, useValue: { navigate: jest.fn(), getCurrentNavigation: jest.fn() } },
                { provide: LocationManagementAddEditStoreService, useClass: BaseLocationManagementAddEditStoreService }
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faArrowLeft);
        library.addIcons(faReply);
        library.addIcons(faTrashAlt);
        library.addIcons(faSave);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationManagementAddEditComponent);
        component = fixture.componentInstance;
        locationManagementAddEditService = TestBed.inject(LocationManagementAddEditService);
        locationFormService = TestBed.inject(LocationFormService);
        locationManagementPermissionsService = TestBed.inject(LocationManagementPermissionsService);

        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(REQUEST_DATA));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationManagementAddEditService, 'getLocationValidations').mockReturnValue(of({}));
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });

        // This spec provides the base store; isFixedAttributeField is implemented on BaseLocationManagementAddEditStoreService.
        (component.store as any).isMarkedAsDisabledInProfile = jest.fn().mockReturnValue(false);
        (component.store as any).isShopSizeDisabled = jest.fn().mockReturnValue(false);
        (component.store as any).isFormInFinalStatus = jest.fn().mockReturnValue(false);

        component.ngOnInit();

        // Keep this spec decoupled from form-section loading details by ensuring required fields/controls exist.
        component.store.fields = TEST_FIELD_NAMES.map(field => ({ field } as LocationAddEditFormField));
        component.addEditForm = component.addEditForm || new FormGroup({});
        for (const controlName of TEST_FIELD_NAMES) {
            if (!component.addEditForm.get(controlName) && controlName !== 'shopSize') {
                component.addEditForm.addControl(controlName, new FormControl(null));
            }
        }
        if (!component.addEditForm.get('shopSize')) {
            component.addEditForm.addControl('shopSize', new FormGroup({
                totalOperationalSpace: new FormControl(null),
                totalCommercialSpace: new FormControl(null),
                totalContractualSpace: new FormControl(null)
            }));
        }

        component.locationCharacteristicsSectionRef = {
            setTotalOperationalSpaceEditability: jest.fn(),
            disableShopSizeFieldsIfNotApplicable: jest.fn().mockReturnValue(false)
        } as any;
    });

    afterEach(() => {
        fixture.destroy();
        TestBed.resetTestingModule();
    })

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should disable taxationType control if marked as disabled in profile', () => {
        setProfileDisabled(true);

        component.setTaxationTypeEditability();

        expect(component.addEditForm.controls['taxationType'].disabled).toBe(true);
    });

    it('should enable taxationType control if not marked as disabled in profile and applicable', () => {
        setProfileDisabled(false);
        jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);

        component.setTaxationTypeEditability();

        expect(component.addEditForm.controls['taxationType'].enabled).toBe(true);
    });

    it('should disable sapSiteGroupingRequired control if marked as disabled in profile', () => {
        setProfileDisabled(true);

        component.setSapSiteGroupingRequiredEditability();

        expect(component.addEditForm.controls['sapSiteGroupingRequired'].disabled).toBe(true);
    });

    it('should enable sapSiteGroupingRequired control if not marked as disabled in profile and applicable', () => {
        setProfileDisabled(false);
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isSapSiteGroupingRequiredApplicable').mockReturnValue(true);

        component.setSapSiteGroupingRequiredEditability();

        expect(component.addEditForm.controls['sapSiteGroupingRequired'].enabled).toBe(true);
    });

    it('should disable serviceFormat control if marked as disabled in profile', () => {
        setProfileDisabled(true);

        component.setServiceFormatEditability();

        expect(component.addEditForm.controls['serviceFormat'].disabled).toBe(true);
    });

    it('should enable serviceFormat control if not marked as disabled in profile and applicable', () => {
        setProfileDisabled(false);
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isServiceFormatApplicable').mockReturnValue(true);

        component.setServiceFormatEditability();

        expect(component.addEditForm.controls['serviceFormat'].enabled).toBe(true);
    });

    it('should disable kitchenConcept control if marked as disabled in profile', () => {
        setProfileDisabled(true);

        component.setKitchenConceptEditability();

        expect(component.addEditForm.controls['kitchenConcept'].disabled).toBe(true);
    });

    it('should enable kitchenConcept control if not marked as disabled in profile and applicable', () => {
        setProfileDisabled(false);
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isKitchenConceptApplicable').mockReturnValue(true);

        component.setKitchenConceptEditability();

        expect(component.addEditForm.controls['kitchenConcept'].enabled).toBe(true);
    });

    it('should disable locationBrand control if marked as disabled in profile', () => {
        setProfileDisabled(true);

        component.setLocationBrandEditability();

        expect(component.addEditForm.controls['locationBrand'].disabled).toBe(true);
    });

    it('should enable locationBrand control if not marked as disabled in profile and applicable', () => {
        setProfileDisabled(false);
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isLocationBrandApplicable').mockReturnValue(true);

        component.setLocationBrandEditability();

        expect(component.addEditForm.controls['locationBrand'].enabled).toBe(true);
    });

    it('should disable avoltaBrand control if marked as disabled in profile', () => {
        setProfileDisabled(true);

        component.setAvoltaBrandEditability();

        expect(component.addEditForm.controls['avoltaBrand'].disabled).toBe(true);
    });

    it('should enable avoltaBrand control if not marked as disabled in profile and applicable', () => {
        setProfileDisabled(false);
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isAvoltaBrandApplicable').mockReturnValue(true);

        component.setAvoltaBrandEditability();

        expect(component.addEditForm.controls['avoltaBrand'].enabled).toBe(true);
    });

    it('should disable hybridFlag and hybridType if hybridFlag is not applicable', () => {
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isHybridFlagApplicable').mockReturnValue(false);

        (component as any).setHybridFlagEditability();
        (component as any).setHybridTypeEditability();

        expect(component.addEditForm.controls['hybridFlag'].disabled).toBe(true);
        expect(component.addEditForm.controls['hybridType'].disabled).toBe(true);
    });

    it('should enable hybridType if hybridType is applicable and not reset', () => {
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isHybridTypeApplicable').mockReturnValue(true);

        (component as any).setHybridTypeEditability();

        expect(component.addEditForm.controls['hybridType'].enabled).toBe(true);
    });

    it('should reset and enable hybridType if hybridType is applicable and reset flag is true', () => {
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isHybridTypeApplicable').mockReturnValue(true);
        const resetSpy = jest.spyOn(component.addEditForm.controls['hybridType'], 'reset');

        (component as any).setHybridTypeEditability(true);

        expect(resetSpy).toHaveBeenCalled();
        expect(component.addEditForm.controls['hybridType'].enabled).toBe(true);
    });

    it('should reset hybridType if hybridType is not applicable', () => {
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isHybridTypeApplicable').mockReturnValue(true);
        const resetSpy = jest.spyOn(component.addEditForm.controls['hybridType'], 'reset');

        (component as any).setHybridTypeEditability(true);

        expect(resetSpy).toHaveBeenCalled();
        expect(component.addEditForm.controls['hybridType'].disabled).toBe(false);
    });

    it('should disable avoltaFbBrand control if marked as disabled in profile', () => {
        setProfileDisabled(true);

        component.setAvoltaFbBrandEditability();

        expect(component.addEditForm.controls['avoltaFbBrand'].disabled).toBe(true);
    });

    it('should enable avoltaFbBrand control if not marked as disabled in profile and applicable', () => {
        setProfileDisabled(false);
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isAvoltaFbBrandApplicable').mockReturnValue(true);

        component.setAvoltaFbBrandEditability();

        expect(component.addEditForm.controls['avoltaFbBrand'].enabled).toBe(true);
    });

    it('should disable retailMonoBrand control if marked as disabled in profile', () => {
        setProfileDisabled(true);

        component.setRetailMonoBrandEditability();

        expect(component.addEditForm.controls['retailMonoBrand'].disabled).toBe(true);
    });

    it('should enable retailMonoBrand control if not marked as disabled in profile and applicable', () => {
        setProfileDisabled(false);
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isRetailMonoBrandApplicable').mockReturnValue(true);

        component.setRetailMonoBrandEditability();

        expect(component.addEditForm.controls['retailMonoBrand'].enabled).toBe(true);
    });

    it('should disable fbMonoBrand control if marked as disabled in profile', () => {
        setProfileDisabled(true);

        component.setFbMonoBrandEditability();

        expect(component.addEditForm.controls['fbMonoBrand'].disabled).toBe(true);
    });

    it('should enable fbMonoBrand control if not marked as disabled in profile and applicable', () => {
        setProfileDisabled(false);
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isFbMonoBrandApplicable').mockReturnValue(true);

        component.setFbMonoBrandEditability();

        expect(component.addEditForm.controls['fbMonoBrand'].enabled).toBe(true);
    });

    it('should enable branch control if applicable', () => {
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isBranchApplicable').mockReturnValue(true);

        component.setBranchEditability();

        expect(component.addEditForm.controls['contractEndDate'].enabled).toBe(true);
    });

    it('should disable securityZone control if marked as disabled in profile', () => {
        setProfileDisabled(true);

        component.setSecurityZoneEditability();

        expect(component.addEditForm.get('securityZone').disabled).toBe(true);
    });

    it('should enable securityZone control if not marked as disabled in profile and applicable', () => {
        setProfileDisabled(false);
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isSecurityZoneApplicable').mockReturnValue(true);
        jest.spyOn(component, 'conditionallyGetSecurityZonesAndPreselect').mockImplementation();

        component.setSecurityZoneEditability();

        expect(component.addEditForm.get('securityZone').enabled).toBe(true);
    });

    describe('setBusinessTypeLevel2Editability', () => {
        let disableSpy: jest.SpyInstance;
        let enableSpy: jest.SpyInstance;

        beforeEach(() => {
            component['addEditForm'] = new FormGroup({
                businessTypeLvl2: new FormControl()
            });

            disableSpy = jest.spyOn(component.addEditForm.controls['businessTypeLvl2'], 'disable');
            enableSpy = jest.spyOn(component.addEditForm.controls['businessTypeLvl2'], 'enable');

            component['fields'] = [
                { field: 'businessTypeLvl2' } as any
            ];
        });

        it('should disable the control if not applicable', () => {
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBusinessTypeLevel2Applicable').mockReturnValue(false);

            component['setBusinessTypeLevel2Editability']();

            expect(disableSpy).toHaveBeenCalledWith({ emitEvent: false });
            expect(enableSpy).not.toHaveBeenCalled();
        });

        it('should disable control when businessTypeLvl2 is fixed attribute', () => {
            component.store.setIsLocationSupervisor(false);
            component.store.updateRequestData({
                fixedAttributes: ['businessTypeLvl2']
            });
            const isControlFixedSpy = jest.spyOn(component.store, 'isControlFixed').mockReturnValue(true);
            const applicableSpy = jest.spyOn((component as any).locationManagementApplicabilityService, 'isBusinessTypeLevel2Applicable');

            component['setBusinessTypeLevel2Editability']();

            expect(isControlFixedSpy).toHaveBeenCalledWith('businessTypeLvl2');
            expect(disableSpy).toHaveBeenCalledWith({ emitEvent: false });
            expect(enableSpy).not.toHaveBeenCalled();
            expect(applicableSpy).not.toHaveBeenCalled();
        });

        it('should enable the control if parent field is not empty', () => {
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBusinessTypeLevel2Applicable').mockReturnValue(true);
            component.addEditForm.get('businessTypeLvl2').setValue({code: BUSINESS_TYPE.RETAIL});

            component['setBusinessTypeLevel2Editability']();

            expect(enableSpy).toHaveBeenCalledWith({ emitEvent: false });
            expect(disableSpy).not.toHaveBeenCalledWith({ emitEvent: false });
        });

        it('should disable the control', () => {
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBusinessTypeLevel2Applicable').mockReturnValue(true);
            component.addEditForm.get('businessTypeLvl2').setValue({code: BUSINESS_TYPE.FB});

            component['setBusinessTypeLevel2Editability']();

            expect(disableSpy).toHaveBeenCalledWith({ emitEvent: false });
            expect(enableSpy).not.toHaveBeenCalled();
        });

        it('should disable control for F&B in North America', () => {
            component.addEditForm.setControl('region', new FormControl({ code: 'RE3' }));
            component.addEditForm.setControl('businessType', new FormControl(BUSINESS_TYPE.FB));
            setProfileDisabled(false);
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBusinessTypeLevel2Applicable').mockReturnValue(true);

            component['setBusinessTypeLevel2Editability']();

            expect(disableSpy).toHaveBeenCalledWith({ emitEvent: false });
            expect(enableSpy).not.toHaveBeenCalled();
        });

        it('should keep Level 2 enabled for F&B when Location Type is Kitchen', () => {
            component.addEditForm.controls['businessTypeLvl2'].disable({ emitEvent: false });
            disableSpy.mockClear();
            enableSpy.mockClear();
            component.addEditForm.setControl('locationType', new FormControl(LOCATION_TYPES.KITCHEN));
            component.addEditForm.setControl('region', new FormControl({ code: 'RE3' }));
            component.addEditForm.setControl('businessType', new FormControl(BUSINESS_TYPE.FB));
            setProfileDisabled(false);
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBusinessTypeLevel2Applicable').mockReturnValue(true);

            component['setBusinessTypeLevel2Editability']();

            expect(enableSpy).toHaveBeenCalledWith({ emitEvent: false });
            expect(disableSpy).not.toHaveBeenCalled();
        });

        it('should disable control for F&B in North America even when not applicable', () => {
            component.addEditForm.setControl('region', new FormControl({ code: 'RE3' }));
            component.addEditForm.setControl('businessType', new FormControl(BUSINESS_TYPE.FB));
            setProfileDisabled(false);
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBusinessTypeLevel2Applicable').mockReturnValue(false);

            component['setBusinessTypeLevel2Editability']();

            expect(disableSpy).toHaveBeenCalledWith({ emitEvent: false });
        });

        it('should disable and reset control for Retail in North America without Taxation Type', () => {
            const resetSpy = jest.spyOn(component.addEditForm.controls['businessTypeLvl2'], 'reset');
            component.addEditForm.setControl('region', new FormControl({ code: 'RE3' }));
            component.addEditForm.setControl('businessType', new FormControl(BUSINESS_TYPE.RETAIL));
            component.addEditForm.setControl('taxationType', new FormControl(null));
            setProfileDisabled(false);

            component['setBusinessTypeLevel2Editability']();

            expect(resetSpy).toHaveBeenCalled();
            expect(disableSpy).toHaveBeenCalledWith({ emitEvent: false });
            expect(enableSpy).not.toHaveBeenCalled();
        });

        it('should enable control for Retail in North America with Duty Paid', () => {
            component.addEditForm.setControl('region', new FormControl({ code: 'RE3' }));
            component.addEditForm.setControl('businessType', new FormControl(BUSINESS_TYPE.RETAIL));
            component.addEditForm.setControl('taxationType', new FormControl(TAXATION_TYPE.DUTY_PAID));
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBusinessTypeLevel2Applicable').mockReturnValue(true);
            setProfileDisabled(false);

            component['setBusinessTypeLevel2Editability']();

            expect(enableSpy).toHaveBeenCalledWith({ emitEvent: false });
            expect(disableSpy).not.toHaveBeenCalled();
        });

        it('should disable control for Retail in North America with Duty Free', () => {
            component.addEditForm.setControl('region', new FormControl({ code: 'RE3' }));
            component.addEditForm.setControl('businessType', new FormControl(BUSINESS_TYPE.RETAIL));
            component.addEditForm.setControl('taxationType', new FormControl(TAXATION_TYPE.DUTY_FREE));
            setProfileDisabled(false);

            component['setBusinessTypeLevel2Editability']();

            expect(disableSpy).toHaveBeenCalledWith({ emitEvent: false });
            expect(enableSpy).not.toHaveBeenCalled();
        });

        it('should enable control for Retail in North America with Not Applicable', () => {
            component.addEditForm.setControl('region', new FormControl({ code: 'RE3' }));
            component.addEditForm.setControl('businessType', new FormControl(BUSINESS_TYPE.RETAIL));
            component.addEditForm.setControl('taxationType', new FormControl(TAXATION_TYPE.NOT_APPLICABLE));
            component.addEditForm.get('businessTypeLvl2').setValue({code: BUSINESS_TYPE.RETAIL});
            setProfileDisabled(false);
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBusinessTypeLevel2Applicable').mockReturnValue(true);

            component['setBusinessTypeLevel2Editability']();

            expect(enableSpy).toHaveBeenCalledWith({ emitEvent: false });
        });
    });

    describe('handleRetailTaxationTypeEditability', () => {
        it('should enable control and return true for Duty Paid when applicable', () => {
            const businessTypeLvl2Ctrl = new FormControl(null);
            component.addEditForm.setControl('businessTypeLvl2', businessTypeLvl2Ctrl);
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBusinessTypeLevel2Applicable').mockReturnValue(true);
            const enableSpy = jest.spyOn(businessTypeLvl2Ctrl, 'enable');

            const result = (component as any).handleRetailTaxationTypeEditability(businessTypeLvl2Ctrl, TAXATION_TYPE.DUTY_PAID);

            expect(enableSpy).toHaveBeenCalledWith({ emitEvent: false });
            expect(result).toBe(true);
        });

        it('should disable control and return true for Duty Free', () => {
            const businessTypeLvl2Ctrl = new FormControl(null);
            component.addEditForm.setControl('businessTypeLvl2', businessTypeLvl2Ctrl);
            const disableSpy = jest.spyOn(businessTypeLvl2Ctrl, 'disable');

            const result = (component as any).handleRetailTaxationTypeEditability(businessTypeLvl2Ctrl, TAXATION_TYPE.DUTY_FREE);

            expect(disableSpy).toHaveBeenCalledWith({ emitEvent: false });
            expect(result).toBe(true);
        });

        it('should enable control and return true for Not Applicable when applicable', () => {
            const businessTypeLvl2Ctrl = new FormControl(null);
            component.addEditForm.setControl('businessTypeLvl2', businessTypeLvl2Ctrl);
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBusinessTypeLevel2Applicable').mockReturnValue(true);
            const enableSpy = jest.spyOn(businessTypeLvl2Ctrl, 'enable');

            const result = (component as any).handleRetailTaxationTypeEditability(businessTypeLvl2Ctrl, TAXATION_TYPE.NOT_APPLICABLE);

            expect(enableSpy).toHaveBeenCalledWith({ emitEvent: false });
            expect(result).toBe(true);
        });

        it('should return true for Duty Paid when not applicable without enabling', () => {
            const businessTypeLvl2Ctrl = new FormControl(null);
            component.addEditForm.setControl('businessTypeLvl2', businessTypeLvl2Ctrl);
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBusinessTypeLevel2Applicable').mockReturnValue(false);
            const enableSpy = jest.spyOn(businessTypeLvl2Ctrl, 'enable');

            const result = (component as any).handleRetailTaxationTypeEditability(businessTypeLvl2Ctrl, TAXATION_TYPE.DUTY_PAID);

            expect(enableSpy).not.toHaveBeenCalled();
            expect(result).toBe(true);
        });

        it('should return true for Not Applicable when not applicable', () => {
            const businessTypeLvl2Ctrl = new FormControl(null);
            component.addEditForm.setControl('businessTypeLvl2', businessTypeLvl2Ctrl);
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBusinessTypeLevel2Applicable').mockReturnValue(false);
            const enableSpy = jest.spyOn(businessTypeLvl2Ctrl, 'enable');

            const result = (component as any).handleRetailTaxationTypeEditability(businessTypeLvl2Ctrl, TAXATION_TYPE.NOT_APPLICABLE);

            expect(enableSpy).not.toHaveBeenCalled();
            expect(result).toBe(true);
        });

        it('should return false for unknown taxation type', () => {
            const businessTypeLvl2Ctrl = new FormControl(null);
            component.addEditForm.setControl('businessTypeLvl2', businessTypeLvl2Ctrl);

            const result = (component as any).handleRetailTaxationTypeEditability(businessTypeLvl2Ctrl, 'Unknown Type');

            expect(result).toBe(false);
        });
    });

    describe('setCFINEditability', () => {
        let hfmShopCodeCtrl;
        let cfinUnknownCtrl;

        beforeEach(() => {
            hfmShopCodeCtrl = {
                value: '',
                setValue: jest.fn(),
                disable: jest.fn(),
                enable: jest.fn()
            };

            cfinUnknownCtrl = {
                value: false,
                enable: jest.fn(),
                setValue: jest.fn()
            };

            component.store.fields = [
                { field: 'hfmShopCode' }
            ];

            component.addEditForm = {
                controls: {
                    hfmShopCode: hfmShopCodeCtrl,
                    cfinUnknown: cfinUnknownCtrl
                }
            } as any;

            component.store.setRequestData({ hfmShopCode: 'HFM123' })
        });

        it('should return early if parentFieldIsEmpty is true', () => {
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue('business');
            component.setCFINEditability();
            expect(hfmShopCodeCtrl.setValue).not.toHaveBeenCalled();
            expect(hfmShopCodeCtrl.disable).not.toHaveBeenCalled();
            expect(hfmShopCodeCtrl.enable).not.toHaveBeenCalled();
        });

        it('should disable hfmShopCode and set value to TBC if cfinUnknown is true', () => {
            cfinUnknownCtrl.value = true;
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
            component.setCFINEditability();
            expect(cfinUnknownCtrl.setValue).toHaveBeenCalledWith(true);
            expect(hfmShopCodeCtrl.setValue).toHaveBeenCalledWith(TBC);
            expect(hfmShopCodeCtrl.disable).toHaveBeenCalledWith({ emitEvent: false });
            expect(hfmShopCodeCtrl.enable).not.toHaveBeenCalled();
        });

        it('should disable hfmShopCode and set value to TBC if no field passed and hfmShopCode value is TBC', () => {
            cfinUnknownCtrl.value = false;
            hfmShopCodeCtrl.value = TBC;
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
            component.setCFINEditability();
            expect(cfinUnknownCtrl.setValue).toHaveBeenCalledWith(true);
            expect(hfmShopCodeCtrl.setValue).toHaveBeenCalledWith(TBC);
            expect(hfmShopCodeCtrl.disable).toHaveBeenCalledWith({ emitEvent: false });
        });

        it('should enable hfmShopCode and set empty string if field is passed and cfinUnknown is false', () => {
            cfinUnknownCtrl.value = false;
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
            component.setCFINEditability([{}] as LocationAddEditFormField[]);
            expect(hfmShopCodeCtrl.setValue).toHaveBeenCalledWith("HFM123");
            expect(hfmShopCodeCtrl.enable).toHaveBeenCalledWith({ emitEvent: false });
            expect(hfmShopCodeCtrl.disable).not.toHaveBeenCalled();
        });

        it('should enable hfmShopCode and set value from requestData if no field passed and cfinUnknown is false', () => {
            cfinUnknownCtrl.value = false;
            hfmShopCodeCtrl.value = 'SomeValue';
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
            component.setCFINEditability();
            expect(hfmShopCodeCtrl.setValue).toHaveBeenCalledWith('HFM123');
            expect(hfmShopCodeCtrl.enable).toHaveBeenCalledWith({ emitEvent: false });
            expect(hfmShopCodeCtrl.disable).not.toHaveBeenCalled();
        });

        it('should clear the warning message when field is provided', () => {
            const mockField: LocationAddEditFormField = { field: 'hfmShopCode', warning: 'Some warning' };
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
            component.store.fields = [mockField];
            component.addEditForm.controls['hfmShopCode'].setValue('ABC');
            component.addEditForm.controls['cfinUnknown'].setValue(false);
            component.store.setRequestData({ hfmShopCode: 'OLD' });
            component.setCFINEditability([mockField], 'hfmShopCode');
            expect(mockField.warning).toBe('');
        });

        it('should enable cfinUnknown checkbox for new locations when company is selected', () => {
            const cfinUnknownField: LocationAddEditFormField = {
                field: 'cfinUnknown',
                formControlName: 'cfinUnknown',
                parentField: 'company',
                inputType: 'checkbox',
                alwaysHidden: true
            };

            component.store.fields = [cfinUnknownField];
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
            jest.spyOn(component, 'isFieldDisabled').mockReturnValue(false);

            component.setCFINEditability();

            expect(cfinUnknownCtrl.enable).toHaveBeenCalledWith({ emitEvent: false });
        });

        it('should not enable cfinUnknown checkbox if field is disabled by profile', () => {
            const cfinUnknownField: LocationAddEditFormField = {
                field: 'cfinUnknown',
                formControlName: 'cfinUnknown',
                parentField: 'company',
                inputType: 'checkbox',
                alwaysHidden: true
            };

            component.store.fields = [cfinUnknownField];
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
            jest.spyOn(component, 'isFieldDisabled').mockReturnValue(true);

            component.setCFINEditability();

            expect(cfinUnknownCtrl.enable).not.toHaveBeenCalled();
        });
    });

    describe('setLocalSiteCodeEditability', () => {
        let localShopCodeCtrl;
        let localSiteCodeUnknownCtrl;

        beforeEach(() => {
            localShopCodeCtrl = {
                value: '',
                setValue: jest.fn(),
                disable: jest.fn(),
                enable: jest.fn()
            };

            localSiteCodeUnknownCtrl = {
                value: false,
                enable: jest.fn(),
                setValue: jest.fn()
            };

            component.store.fields = [{ field: 'localShopCode' } as LocationAddEditFormField];

            component.addEditForm = {
                controls: {
                    localShopCode: localShopCodeCtrl,
                    localSiteCodeUnknown: localSiteCodeUnknownCtrl
                }
            } as any;

            component.store.setRequestData({
                localShopCode: 'LOCAL123'
            } as ILocationDetails);
        });

        it('should return early if parentFieldIsEmpty is true', () => {
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue('company');
            component.setLocalSiteCodeEditability();
            expect(localShopCodeCtrl.setValue).not.toHaveBeenCalled();
            expect(localShopCodeCtrl.disable).not.toHaveBeenCalled();
            expect(localShopCodeCtrl.enable).not.toHaveBeenCalled();
        });

        it('should disable localShopCode and set value to TBC if localSiteCodeUnknown is true', () => {
            localSiteCodeUnknownCtrl.value = true;
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
            const switchSpy = jest.spyOn(component, 'changeVariableInputField').mockImplementation();
            component.setLocalSiteCodeEditability();
            expect(localSiteCodeUnknownCtrl.setValue).toHaveBeenCalledWith(true);
            expect(localShopCodeCtrl.setValue).toHaveBeenCalledWith(TBC);
            expect(localShopCodeCtrl.disable).toHaveBeenCalledWith({ emitEvent: false });
            expect(localShopCodeCtrl.enable).not.toHaveBeenCalled();
            expect(switchSpy).toHaveBeenCalledWith('localShopCode', 'text');
        });

        it('should disable localShopCode and set value to TBC if no field passed and localShopCode value is TBC', () => {
            localSiteCodeUnknownCtrl.value = false;
            localShopCodeCtrl.value = TBC;
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
            const switchSpy = jest.spyOn(component, 'changeVariableInputField').mockImplementation();
            component.setLocalSiteCodeEditability();
            expect(localSiteCodeUnknownCtrl.setValue).toHaveBeenCalledWith(true);
            expect(localShopCodeCtrl.setValue).toHaveBeenCalledWith(TBC);
            expect(localShopCodeCtrl.disable).toHaveBeenCalledWith({ emitEvent: false });
            expect(switchSpy).toHaveBeenCalledWith('localShopCode', 'text');
        });

        it('should enable localShopCode and set value from requestData if localSiteCodeUnknown is false', () => {
            localSiteCodeUnknownCtrl.value = false;
            localShopCodeCtrl.value = 'SomeValue';
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
            component.setLocalSiteCodeEditability();
            expect(localShopCodeCtrl.setValue).toHaveBeenCalledWith('LOCAL123');
            expect(localShopCodeCtrl.enable).toHaveBeenCalledWith({ emitEvent: false });
            expect(localShopCodeCtrl.disable).not.toHaveBeenCalled();
        });

        it('should clear the warning message when field is provided', () => {
            const mockField: LocationAddEditFormField = { field: 'localShopCode', warning: 'Some warning' };
            const adjacentField: LocationAddEditFormField = { field: 'localSiteCodeUnknown' } as LocationAddEditFormField;
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
            jest.spyOn(component, 'isFieldDisabled').mockReturnValue(true);
            component.store.fields = [mockField, adjacentField];
            component.setLocalSiteCodeEditability([mockField, adjacentField], 'localSiteCodeUnknown');
            expect(mockField.warning).toBe('');
        });

        it('should enable localSiteCodeUnknown checkbox when company is selected and field is not disabled', () => {
            const localSiteCodeUnknownField: LocationAddEditFormField = {
                field: 'localSiteCodeUnknown',
                formControlName: 'localSiteCodeUnknown',
                parentField: 'company',
                inputType: 'checkbox',
                alwaysHidden: true
            };

            component.store.fields = [localSiteCodeUnknownField];
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
            jest.spyOn(component, 'isFieldDisabled').mockReturnValue(false);

            component.setLocalSiteCodeEditability();

            expect(localSiteCodeUnknownCtrl.enable).toHaveBeenCalledWith({ emitEvent: false });
        });

        it('should not enable localSiteCodeUnknown checkbox if field is disabled by profile', () => {
            const localSiteCodeUnknownField: LocationAddEditFormField = {
                field: 'localSiteCodeUnknown',
                formControlName: 'localSiteCodeUnknown',
                parentField: 'company',
                inputType: 'checkbox',
                alwaysHidden: true
            };

            component.store.fields = [localSiteCodeUnknownField];
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
            jest.spyOn(component, 'isFieldDisabled').mockReturnValue(true);

            component.setLocalSiteCodeEditability();

            expect(localSiteCodeUnknownCtrl.enable).not.toHaveBeenCalled();
        });
    });

    describe('setSapSiteCodeEditability', () => {
        let sapSiteCodeCtrl;
        let sapSiteCodeUnknownCtrl;

        beforeEach(() => {
            sapSiteCodeCtrl = {
                value: null,
                setValue: jest.fn(),
                disable: jest.fn(),
                enable: jest.fn()
            };

            sapSiteCodeUnknownCtrl = {
                value: null,
                setValue: jest.fn(),
                disable: jest.fn(),
                enable: jest.fn()
            };

            component.addEditForm = {
                controls: {
                    sapSiteCode: sapSiteCodeCtrl,
                    sapSiteCodeUnknown: sapSiteCodeUnknownCtrl
                }
            } as any;

            component.store.setRequestData({ sapSiteCode: 'MOCKSAPSITECODE' });
            component.store.fields = [];
        });

        it('should return if parent field is empty', () => {
            const field = { field: 'sapSiteCode' } as LocationAddEditFormField;
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue('company');
            component.store.fields = [field];

            component.setSapSiteCodeEditability();

            expect(sapSiteCodeCtrl.setValue).not.toHaveBeenCalled();
            expect(sapSiteCodeCtrl.disable).not.toHaveBeenCalled();
            expect(sapSiteCodeCtrl.enable).not.toHaveBeenCalled();
        });

        it('should disable sapSiteCode and set value to TBC if sapSiteCodeUnknown is true', () => {
            sapSiteCodeUnknownCtrl.value = true;
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);

            component.setSapSiteCodeEditability();

            expect(sapSiteCodeUnknownCtrl.setValue).toHaveBeenCalledWith(true);
            expect(sapSiteCodeCtrl.setValue).toHaveBeenCalledWith(TBC0);
            expect(sapSiteCodeCtrl.disable).toHaveBeenCalledWith({ emitEvent: false });
            expect(sapSiteCodeCtrl.enable).not.toHaveBeenCalled();
        });

        it('should disable sapSiteCode and set value to TBC0 if no field passed and sapSiteCode value is TBC0', () => {
            sapSiteCodeUnknownCtrl.value = false;
            sapSiteCodeCtrl.value = TBC0;
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);

            component.setSapSiteCodeEditability();

            expect(sapSiteCodeUnknownCtrl.setValue).toHaveBeenCalledWith(true);
            expect(sapSiteCodeCtrl.setValue).toHaveBeenCalledWith(TBC0);
            expect(sapSiteCodeCtrl.disable).toHaveBeenCalledWith({ emitEvent: false });
        });

        it('should enable sapSiteCode and set empty string if field is passed and sapSiteCodeUnknown is false', () => {
            const adjacentField = { field: 'sapSiteCodeUnknown' } as LocationAddEditFormField;
            const mockField = { field: 'sapSiteCode' } as LocationAddEditFormField;

            sapSiteCodeUnknownCtrl.value = false;
            sapSiteCodeCtrl.value = 'SomeValue';
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
            jest.spyOn(component, 'isFieldDisabled').mockReturnValue(false);
            component.store.fields = [mockField, adjacentField];

            component.setSapSiteCodeEditability([mockField, adjacentField], 'sapSiteCodeUnknown');

            expect(sapSiteCodeCtrl.setValue).toHaveBeenCalledWith('');
            expect(sapSiteCodeCtrl.enable).toHaveBeenCalledWith({ emitEvent: false });
            expect(sapSiteCodeCtrl.disable).not.toHaveBeenCalled();
        });

        it('should enable sapSiteCode and set value from requestData if no field passed and sapSiteCodeUnknown is false', () => {
            sapSiteCodeUnknownCtrl.value = false;
            sapSiteCodeCtrl.value = 'SomeValue';
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);

            component.setSapSiteCodeEditability();

            expect(sapSiteCodeCtrl.setValue).toHaveBeenCalledWith('MOCKSAPSITECODE');
            expect(sapSiteCodeCtrl.enable).toHaveBeenCalledWith({ emitEvent: false });
            expect(sapSiteCodeCtrl.disable).not.toHaveBeenCalled();
        });

        it('should enable sapSiteCodeUnknown checkbox when company is selected and field is not disabled', () => {
            const sapSiteCodeUnknownField: LocationAddEditFormField = {
                field: 'sapSiteCodeUnknown',
                formControlName: 'sapSiteCodeUnknown',
                parentField: 'company',
                inputType: 'checkbox',
                alwaysHidden: true
            };

            component.store.fields = [sapSiteCodeUnknownField];
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
            jest.spyOn(component, 'isFieldDisabled').mockReturnValue(false);

            component.setSapSiteCodeEditability();

            expect(sapSiteCodeUnknownCtrl.enable).toHaveBeenCalledWith({ emitEvent: false });
        });

        it('should not enable sapSiteCodeUnknown checkbox if field is disabled by profile', () => {
            const sapSiteCodeUnknownField: LocationAddEditFormField = {
                field: 'sapSiteCodeUnknown',
                formControlName: 'sapSiteCodeUnknown',
                parentField: 'company',
                inputType: 'checkbox',
                alwaysHidden: true
            };

            component.store.fields = [sapSiteCodeUnknownField];
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
            jest.spyOn(component, 'isFieldDisabled').mockReturnValue(true);

            component.setSapSiteCodeEditability();

            expect(sapSiteCodeUnknownCtrl.enable).not.toHaveBeenCalled();
        });
    });

    describe('onAdjacentFieldChange', () => {
        it('should call setCFINEditability when field is hfmShopCode', () => {
            const spy = jest.spyOn(component, 'setCFINEditability').mockImplementation();
            component.onAdjacentFieldChange([], 'hfmShopCode', 'cfinUnknown');
            expect(spy).toHaveBeenCalledWith([], 'cfinUnknown');
        });

        it('should call setLocalSiteCodeEditability when field is localShopCode', () => {
            const spy = jest.spyOn(component, 'setLocalSiteCodeEditability').mockImplementation();
            component.onAdjacentFieldChange([], 'localShopCode', 'localSiteCodeUnknown');
            expect(spy).toHaveBeenCalledWith([], 'localSiteCodeUnknown');
        });

        it('should call setSapSiteCodeEditability when field is sapSiteCode', () => {
            const spy = jest.spyOn(component, 'setSapSiteCodeEditability').mockImplementation();
            component.onAdjacentFieldChange([], 'sapSiteCode', 'sapSiteCodeUnknown');
            expect(spy).toHaveBeenCalledWith([], 'sapSiteCodeUnknown');
        });

        it('should recalculate errors for both main and adjacent fields', () => {
            const hfmShopCodeField = { field: 'hfmShopCode' } as LocationAddEditFormField;
            const cfinUnknownField = { field: 'cfinUnknown' } as LocationAddEditFormField;
            const fields = [hfmShopCodeField, cfinUnknownField];
            jest.spyOn(component, 'setCFINEditability').mockImplementation();
            const removeFormErrorSpy = jest.spyOn(component, 'removeFormError').mockImplementation();

            component.onAdjacentFieldChange(fields, 'hfmShopCode', 'cfinUnknown');

            expect(removeFormErrorSpy).toHaveBeenCalledWith(hfmShopCodeField);
            expect(removeFormErrorSpy).toHaveBeenCalledWith(cfinUnknownField);
        });
    });

    describe('setBranchEditability', () => {
        let branchCtrl: any;

        beforeEach(() => {
            branchCtrl = component.addEditForm.controls['branch'];
            jest.spyOn(branchCtrl, 'enable');
            jest.spyOn(branchCtrl, 'disable');
        });

        it('should disable branch control if branch is not applicable', () => {
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBranchApplicable').mockReturnValue(false);
            jest.spyOn(component, 'hasOnlyOneBranchAvailable').mockReturnValue(false);

            component.setBranchEditability();

            expect(branchCtrl.disable).toHaveBeenCalledWith({ emitEvent: false });
            expect(branchCtrl.enable).not.toHaveBeenCalled();
        });

        it('should disable branch control if only one branch is available', () => {
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBranchApplicable').mockReturnValue(true);
            jest.spyOn(component, 'hasOnlyOneBranchAvailable').mockReturnValue(true);

            component.setBranchEditability();

            expect(branchCtrl.disable).toHaveBeenCalledWith({ emitEvent: false });
            expect(branchCtrl.enable).not.toHaveBeenCalled();
        });

        it('should enable branch control if applicable and more than one branch is available', () => {
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBranchApplicable').mockReturnValue(true);
            jest.spyOn(component, 'hasOnlyOneBranchAvailable').mockReturnValue(false);

            component.setBranchEditability();

            expect(branchCtrl.enable).toHaveBeenCalledWith({ emitEvent: false });
            expect(branchCtrl.disable).not.toHaveBeenCalled();
        });
    });

    describe('should prevent update if fixed attribute', () => {
        beforeEach(() => {
            component.store.setIsLocationSupervisor(false);
        });

        const tests: {field: string, method: () => void }[] = [
            { field: 'taxationType', method: () => component.setTaxationTypeEditability() },
            { field: 'sapSiteGroupingRequired', method: () => component.setSapSiteGroupingRequiredEditability() },
            { field: 'serviceFormat', method: () => component.setServiceFormatEditability() },
            { field: 'kitchenConcept', method: () => component.setKitchenConceptEditability() },
            { field: 'locationBrand', method: () => component.setLocationBrandEditability() },
            { field: 'avoltaBrand', method: () => component.setAvoltaBrandEditability() },
            { field: 'hybridFlag', method: () => (component as any).setHybridFlagEditability() },
            { field: 'hybridType', method: () => (component as any).setHybridTypeEditability() },
            { field: 'avoltaFbBrand', method: () => component.setAvoltaFbBrandEditability() },
            { field: 'retailMonoBrand', method: () => component.setRetailMonoBrandEditability() },
            { field: 'fbMonoBrand', method: () => component.setFbMonoBrandEditability() },
            { field: 'branch', method: () => component.setBranchEditability() },
            { field: 'backOffice', method: () => component.setBackOfficeEditability() },
            { field: 'businessType', method: () => component.setBusinessTypeEditability() },
            { field: 'securityZone', method: () => component.setSecurityZoneEditability() },
            { field: 'shopSize', method: () => (component.locationCharacteristicsSectionRef as any)?.setTotalOperationalSpaceEditability?.() },
            { field: 'isDistributionCenter', method: () => component.setDistributionCenterEditability() },
            { field: 'hudsonConcept', method: () => (component as any).setHudsonConceptEditability() },
            { field: 'localStoreCodeFB', method: () => (component as any).setLocalStoreCodeFBEditability() },
            { field: 'airport', method: () => (component as any).setAirportEditability() },
            { field: 'terminal', method: () => (component as any).setTerminalEditability() }
        ];

        tests.forEach(testCase => {
            it(`should prevent update if ${testCase.field} is a fixed attribute`, () => {
                let ctrl = component.addEditForm.controls[testCase.field] || component.addEditForm.get(testCase.field as any);
                if (!ctrl && testCase.field === 'shopSize') {
                    ctrl = component.addEditForm.get('shopSize');
                }
                if (!ctrl) {
                    component.addEditForm.addControl(testCase.field, new FormControl(null));
                    ctrl = component.addEditForm.get(testCase.field as any);
                }

                const enableSpy = jest.spyOn(ctrl, 'enable');
                const disableSpy = jest.spyOn(ctrl, 'disable');

                component.store.updateRequestData({ fixedAttributes: [testCase.field] });
                testCase.method();

                expect(enableSpy).not.toHaveBeenCalled();
                expect(disableSpy).not.toHaveBeenCalled();
            });
        });
    });
});
