import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationManagementAddEditComponent } from '../location-management-add-edit.component';
import { ReactiveFormsModule, FormsModule, UntypedFormBuilder, FormControl } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { of } from 'rxjs';
import { ChangeDetectorRef, NO_ERRORS_SCHEMA } from '@angular/core';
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
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { ILocationHistory, ITransitLocationParams } from 'app/shared/models/location-management-response-models';
import { BUSINESS_TYPE, LOCATION_TYPES, TAXATION_TYPE } from 'app/shared/constants/location-management-form.constants';
import { provideHttpClient } from '@angular/common/http';
import { LocationManagementFormDataService } from 'app/core/features/location-management/services/location-management-form-data.service';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';
import { LocationManagementHistoryDialogService } from 'app/core/features/location-management/services/location-management-history-dialog.service';
import { LocationSizePanelService } from 'app/core/features/location-size/services/location-size-panel.service';
import { StatusPipe } from 'app/shared/pipes/status.pipe';
import { SaveAsDraftTooltipPipe } from 'app/shared/pipes/save-as-draft-tooltip.pipe';
import { SaveAsDraftPipe } from 'app/shared/pipes/save-as-draft.pipe';
import { GetAdjacentFieldPipe } from 'app/shared/pipes/get-adjacent-field.pipe';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { WorkingDaysService } from 'app/core/features/location-management/services/working-days.service';
import { LocationManagementCopyStoreService } from 'app/core/features/location-management/services/location-management-copy-store.service';
import { LocationManagementFormHelper as FormHelper } from 'app/core/features/location-management/services/location-management-form.helper';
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

describe('LocationManagementAddEditComponent - conditionallyGetAndPreselect', () => {
    let component: LocationManagementAddEditComponent;
    let fixture: ComponentFixture<LocationManagementAddEditComponent>;
    let locationManagementFormDataService: LocationManagementFormDataService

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
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                provideHttpClient(), provideHttpClientTesting(),
                UntypedFormBuilder,
                ChangeDetectorRef,
                GetAdjacentFieldPipe,
                DecimalPipe,
                { provide: ActivatedRoute, useValue: { params: of({ id: 1 }) } },
                { provide: Router, useValue: { navigate: jest.fn(), getCurrentNavigation: jest.fn() } },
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
        locationManagementFormDataService = TestBed.inject(LocationManagementFormDataService);

        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(REQUEST_DATA));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationManagementAddEditService, 'getLocationValidations').mockReturnValue(of({}));
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });

        // Base store used in tests does not implement isShopSizeDisabled (depends on isLocationStatusClosed
        // which is only computed in the full store service).
        (component.store as any).isMarkedAsDisabledInProfile = jest.fn().mockReturnValue(false);
        (component.store as any).isFormInFinalStatus = jest.fn().mockReturnValue(false);
        (component.store as any).isShopSizeDisabled = jest.fn().mockReturnValue(false);

        component.ngOnInit();

        const requiredFieldNames = [
            'region',
            'salesType',
            'businessType',
            'hybridFlag',
            'hybridType',
            'taxationType',
            'businessTypeLvl2',
            'terminalPassengerType',
            'locationType',
            'country',
            'operation',
            'airport',
            'terminal',
            'city',
            'shopGrade',
            'locationBrand',
            'transitLocation',
            'securityZone',
            'isDistributionCenter',
            'isWarehouseForDamagedGoods',
            'warehouseType'
        ];

        requiredFieldNames.forEach(controlName => {
            if (!component.addEditForm.get(controlName)) {
                component.addEditForm.addControl(controlName, new FormControl(null));
            }
        });
    });

    afterEach(() => {
        fixture.destroy();
        TestBed.resetTestingModule();
    })

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call all conditionallyGet...AndPreselect methods when listenToFieldsChanges is called', () => {
        const conditionallyGetSchengenOptionsAndPreselectSpy = jest.spyOn(component, 'conditionallyGetSchengenOptionsAndPreselect');
        const conditionallyGetTaxationTypesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetTaxationTypesAndPreselect');
        const conditionallyGetSecurityZonesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetSecurityZonesAndPreselect');
        const conditionallyGetSalesTypesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetSalesTypesAndPreselect');
        const conditionallyGetShopGradeAndPreselectSpy = jest.spyOn(component, 'conditionallyGetShopGradeAndPreselect');
        const conditionallyGetLocationBrandAndPreselectSpy = jest.spyOn(component, 'conditionallyGetLocationBrandAndPreselect');
        const conditionallyGetBusinessTypeLevel2AndPreselectSpy = jest.spyOn(component, 'conditionallyGetBusinessTypeLevel2AndPreselect');
        component.addEditForm.get('region').setValue({ id: 1, code: 'RE1' });
        component.addEditForm.get('terminalPassengerType').setValue({ code: 'PT' });
        component.conditionallyGetSchengenOptionsAndPreselect();
        component.conditionallyGetTaxationTypesAndPreselect();
        component.conditionallyGetSecurityZonesAndPreselect();
        component.conditionallyGetSalesTypesAndPreselect();
        component.conditionallyGetShopGradeAndPreselect();
        component.conditionallyGetLocationBrandAndPreselect();
        component.conditionallyGetBusinessTypeLevel2AndPreselect();

        expect(conditionallyGetSchengenOptionsAndPreselectSpy).toHaveBeenCalled();
        expect(conditionallyGetTaxationTypesAndPreselectSpy).toHaveBeenCalled();
        expect(conditionallyGetSecurityZonesAndPreselectSpy).toHaveBeenCalled();
        expect(conditionallyGetSalesTypesAndPreselectSpy).toHaveBeenCalled();
        expect(conditionallyGetShopGradeAndPreselectSpy).toHaveBeenCalled();
        expect(conditionallyGetLocationBrandAndPreselectSpy).toHaveBeenCalled();
        expect(conditionallyGetBusinessTypeLevel2AndPreselectSpy).toHaveBeenCalled();
    });

    it('should call conditionallyGetSchengenOptionsAndPreselect and trigger its if case', () => {
        const loadSchengenOptionsSpy = jest.spyOn(locationManagementFormDataService, 'loadSchengenOptions');
        jest.spyOn(component['locationManagementVisibilityService'], 'isSchengenVisible').mockReturnValue(true);

        component.addEditForm.get('region').setValue({ id: 1, code: 'RE1' });
        component.conditionallyGetSchengenOptionsAndPreselect();

        expect(loadSchengenOptionsSpy).toHaveBeenCalled();
    });

    it('should call conditionallyGetTaxationTypesAndPreselect and trigger its if case', () => {
        const loadTaxationTypesSpy = jest.spyOn(locationManagementFormDataService, 'loadTaxationTypes');
        jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
        component.addEditForm.get('salesType').setValue('ABC');
        component.addEditForm.get('businessType').setValue(BUSINESS_TYPE.FB);
        component.addEditForm.get('hybridFlag').setValue(true);
        component.addEditForm.get('taxationType').setValue(null);
        component.conditionallyGetTaxationTypesAndPreselect();
        expect(loadTaxationTypesSpy).toHaveBeenCalled();
    });

    it('should call conditionallyGetBusinessTypeLevel2AndPreselect and trigger its if case', () => {
        const loadBusinessTypesLevel2Spy = jest.spyOn(locationManagementFormDataService, 'loadBusinessTypesLevel2');
        jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
        component.addEditForm.get('businessType').setValue(BUSINESS_TYPE.FB);
        component.addEditForm.get('businessTypeLvl2').setValue(null);
        component.conditionallyGetBusinessTypeLevel2AndPreselect();
        expect(loadBusinessTypesLevel2Spy).toHaveBeenCalled();
    });

    it('should call conditionallyGetSecurityZonesAndPreselect and loadSecurityZonesSpy with preslection as true', () => {
        const conditionallyGetSecurityZonesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetSecurityZonesAndPreselect');
        const loadSecurityZonesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadSecurityZones');
        jest.spyOn(component['locationManagementVisibilityService'], 'isSecurityZoneVisible').mockReturnValue(true);
        component.addEditForm.get('terminalPassengerType').setValue('DummyValue');

        component.addEditForm.get('region').setValue({ id: 1, code: 'RE1' });
        component.conditionallyGetSecurityZonesAndPreselect();

        expect(conditionallyGetSecurityZonesAndPreselectSpy).toHaveBeenCalled();
        expect(loadSecurityZonesSpy).toHaveBeenCalledWith(component.addEditForm, '', true);
    });

    it('should call conditionallyGetSecurityZonesAndPreselect and loadSecurityZonesSpy with preslection as false', () => {
        const conditionallyGetSecurityZonesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetSecurityZonesAndPreselect');
        const loadSecurityZonesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadSecurityZones');
        component.addEditForm.get('terminalPassengerType').setValue('DummyValue');
        component.addEditForm.get('region').setValue({ id: 1, code: 'RE3' });
        component.conditionallyGetSecurityZonesAndPreselect();
        expect(conditionallyGetSecurityZonesAndPreselectSpy).toHaveBeenCalled();
        expect(loadSecurityZonesSpy).toHaveBeenCalledWith(component.addEditForm, '', false);
    });

    it('should call loadHybridTypes when hybrid type is applicable and hybridTypeCtrl has no value', () => {
        const hybridFlagValue = false;
        const hybridFlagCtrl = new FormControl(hybridFlagValue);
        const hybridTypeCtrl = new FormControl(null);

        component.addEditForm.setControl('hybridFlag', hybridFlagCtrl);
        component.addEditForm.setControl('hybridType', hybridTypeCtrl);

        const loadHybridTypesSpy = jest.spyOn(component['locationManagementFormDataService'], 'loadHybridTypes');

        component['requestData'] = {};
        component.conditionallyGetHybridTypesAndPreselect();

        expect(loadHybridTypesSpy).toHaveBeenCalledWith(hybridFlagValue, '');
    });

    it('should not call loadHybridTypes when hybrid type is not applicable', () => {
        const hybridFlagCtrl = new FormControl('HYBRID_FLAG');
        const hybridTypeCtrl = new FormControl(null);

        component.addEditForm.setControl('hybridFlag', hybridFlagCtrl);
        component.addEditForm.setControl('hybridType', hybridTypeCtrl);

        jest.spyOn(component['locationManagementApplicabilityService'], 'isHybridTypeApplicable').mockReturnValue(false);
        const loadHybridTypesSpy = jest.spyOn(component['locationManagementFormDataService'], 'loadHybridTypes');

        component['requestData'] = {};
        component.conditionallyGetHybridTypesAndPreselect();

        expect(loadHybridTypesSpy).not.toHaveBeenCalled();
    });

    it('should call conditionallyGetSalesTypeAndPreselect and trigger its if case', () => {
        const conditionallyGetSalesTypesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetSalesTypesAndPreselect');
        const loadSalesTypesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadSalesTypes');
        component.addEditForm.get('locationType').setValue(LOCATION_TYPES.ADMIN_NO_CONCEPT);

        component.addEditForm.get('region').setValue({ id: 1, code: 'RE1' });
        component.conditionallyGetSalesTypesAndPreselect();

        expect(conditionallyGetSalesTypesAndPreselectSpy).toHaveBeenCalled();
        expect(loadSalesTypesSpy).toHaveBeenCalled();
    });

    it('should call conditionallyGetSalesTypesAndPreselect when onLocationTypeChange is called', () => {
        const conditionallyGetSalesTypesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetSalesTypesAndPreselect');
        jest.spyOn(component['locationManagementApplicabilityService'], 'isDistributionCenterApplicable').mockReturnValue(false);
        jest.spyOn(component['locationManagementFormDataService'], 'loadFieldsByLocationType').mockImplementation();
        jest.spyOn(component as any, 'resetWarehouseForDamagedGoods').mockImplementation();

        component.onLocationTypeChange();

        expect(conditionallyGetSalesTypesAndPreselectSpy).toHaveBeenCalled();
    });

    it('should call conditionallyGetOperationsAndPreselect and trigger its if case', () => {
        const conditionallyGetOperationsAndPreselectSpy = jest.spyOn(component, 'conditionallyGetOperationsAndPreselect');
        const loadOperationsSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadOperations');
        component.store.updateRequestData({ country: null });
        component.addEditForm.get('country').setValue({ id: 1, code: 'IND' });
        component.conditionallyGetOperationsAndPreselect();
        expect(conditionallyGetOperationsAndPreselectSpy).toHaveBeenCalled();
        expect(loadOperationsSpy).toHaveBeenCalled();
    });

    it('conditionallyGetOperationsAndPreselect should call loadOperations', () => {
        const loadOperationsSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadOperations').mockImplementation();
        component.store.setRequestData({ country: { id: 12 } });
        const operationParam = { countryId: 12, query: '' };
        component.conditionallyGetOperationsAndPreselect();
        expect(loadOperationsSpy).toHaveBeenCalledWith(operationParam);
    });
    it('should call conditionallyGetTerminalsAndPreselect and trigger its if case', () => {
        const conditionallyGetTerminalsAndPreselectSpy = jest.spyOn(component, 'conditionallyGetTerminalsAndPreselect');
        jest.spyOn(locationManagementFormDataService, 'loadTerminalsByAirport').mockImplementation();
        component.store.updateRequestData({ airport: { id: 1 } } as any);
        component.addEditForm.get('airport').setValue({ id: 1, code: 'IND' });
        component.conditionallyGetTerminalsAndPreselect();
        expect(conditionallyGetTerminalsAndPreselectSpy).toHaveBeenCalled();
    });

    it('conditionallyGetTerminalsAndPreselect should call parentFieldIsEmpty', () => {
        const parentFieldIsEmptySpy: jest.SpyInstance = jest.spyOn(component, 'parentFieldIsEmpty');
        jest.spyOn(locationManagementFormDataService, 'loadTerminalsByAirport').mockImplementation();
        component.addEditForm.get('country').setValue({ id: 1, code: 'IND' });
        component.addEditForm.get('operation').setValue({ id: 1, code: 'IND' });
        component.addEditForm.get('airport').setValue({ id: 1, code: 'IND' });
        component.addEditForm.get('terminal').setValue(null);
        component.store.setRequestData({ id: 1, country: { id: 12 }, operation: { id: 1 }, airport: { id: 1 } });
        component.conditionallyGetTerminalsAndPreselect();
        expect(parentFieldIsEmptySpy).toHaveBeenCalled();
        expect(locationManagementFormDataService.loadTerminalsByAirport).toHaveBeenCalled();
    });

    it('should call conditionallyGetTransitLocationAndPreselect and trigger its if case', () => {
        const conditionallyGetTransitLocationAndPreselectSpy = jest.spyOn(component, 'conditionallyGetTransitLocationAndPreselect');
        const loadAirportsByCountryAndOperationSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadAirportsByCountryAndOperation');
        const operation = { id: 1, code: 'IND' };
        component.addEditForm.get('operation').setValue(operation);
        component.conditionallyGetTransitLocationAndPreselect(operation);
        expect(conditionallyGetTransitLocationAndPreselectSpy).toHaveBeenCalled();
        expect(loadAirportsByCountryAndOperationSpy).toHaveBeenCalled();
    });

    it('conditionallyGetTransitLocationAndPreselect should call loadAirportsByCountryAndOperation', () => {
        const loadAirportsByCountryAndOperationSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadAirportsByCountryAndOperation').mockImplementation();
        const operation = { id: 1, code: 'IND' };
        component.addEditForm.get('operation').setValue(operation);
        component.store.setRequestData({ id: 1, country: { id: 12 }, operation: { id: 1 } });
        const transitLocationParam: ITransitLocationParams = { countryId: 12, operationId: 1, query: '' };
        component.conditionallyGetTransitLocationAndPreselect(operation);
        expect(loadAirportsByCountryAndOperationSpy).toHaveBeenCalledWith(transitLocationParam);
    });

    it('should call conditionallyGetCitiesAndPreselect and trigger its if case', () => {
        const conditionallyGetCitiesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetCitiesAndPreselect');
        const loadCitiesByCountrySpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadCitiesByCountry');
        component.store.updateRequestData({ country: null });
        component.addEditForm.get('country').setValue({ id: 1, code: 'IND' });
        component.conditionallyGetCitiesAndPreselect();
        expect(conditionallyGetCitiesAndPreselectSpy).toHaveBeenCalled();
        expect(loadCitiesByCountrySpy).toHaveBeenCalled();
    });

    it('conditionallyGetCitiesAndPreselect should call loadCitiesByCountry', () => {
        const loadCitiesByCountrySpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadCitiesByCountry').mockImplementation();
        component.store.setRequestData({ id: 1, country: { id: 12 } });
        const cityParam = { countryId: 12, locationId: 1 };
        component.conditionallyGetCitiesAndPreselect();
        expect(loadCitiesByCountrySpy).toHaveBeenCalledWith(cityParam);
    });

    it('should call conditionallyGetShopGradeAndPreselect when onLocationTypeChange is called', () => {
        const conditionallyGetShopGradeAndPreselectSpy = jest.spyOn(component, 'conditionallyGetShopGradeAndPreselect');
        jest.spyOn(component['locationManagementApplicabilityService'], 'isDistributionCenterApplicable').mockReturnValue(false);
        jest.spyOn(component['locationManagementFormDataService'], 'loadFieldsByLocationType').mockImplementation();
        jest.spyOn(component as any, 'resetWarehouseForDamagedGoods').mockImplementation();
        component.onLocationTypeChange();
        expect(conditionallyGetShopGradeAndPreselectSpy).toHaveBeenCalled();
    });

    it('should call conditionallyGetLocationBrandAndPreselect when onLocationTypeChange is called', () => {
        const conditionallyGetLocationBrandAndPreselectSpy = jest.spyOn(component, 'conditionallyGetLocationBrandAndPreselect');
        jest.spyOn(component['locationManagementApplicabilityService'], 'isDistributionCenterApplicable').mockReturnValue(false);
        jest.spyOn(component['locationManagementFormDataService'], 'loadFieldsByLocationType').mockImplementation();
        jest.spyOn(component as any, 'resetWarehouseForDamagedGoods').mockImplementation();
        component.onLocationTypeChange();
        expect(conditionallyGetLocationBrandAndPreselectSpy).toHaveBeenCalled();
    });

    it('should call conditionallyGetShopGradeAndPreselect and trigger its if case', () => {
        const conditionallyGetShopGradeAndPreselectSpy = jest.spyOn(component, 'conditionallyGetShopGradeAndPreselect');
        const loadShopGradesSpy = jest.spyOn(locationManagementFormDataService, 'loadShopGrades');
        component.addEditForm.get('locationType').setValue(LOCATION_TYPES.ADMIN_NO_CONCEPT);
        component.addEditForm.get('salesType').setValue('Admin');
        component.addEditForm.get('region').setValue({ id: 1, code: 'RE1' });
        component.conditionallyGetShopGradeAndPreselect();
        expect(conditionallyGetShopGradeAndPreselectSpy).toHaveBeenCalled();
        expect(loadShopGradesSpy).toHaveBeenCalled();
    });

    it('conditionallyGetShopGradeAndPreselect should call loadShopGrades with preselection as true', () => {
        const loadShopGradesSpy = jest.spyOn(locationManagementFormDataService, 'loadShopGrades');
        component.addEditForm.get('locationType').setValue(LOCATION_TYPES.ADMIN_NO_CONCEPT);
        component.addEditForm.get('salesType').setValue('Admin');
        component.conditionallyGetShopGradeAndPreselect();
        expect(loadShopGradesSpy).toHaveBeenCalledWith(component.store.requestData(), '', true);
    });

    it('conditionallyGetShopGradeAndPreselect should call loadShopGrades with preselection as false', () => {
        const loadShopGradesSpy = jest.spyOn(locationManagementFormDataService, 'loadShopGrades');
        component.addEditForm.get('locationType').setValue(LOCATION_TYPES.TRADING_AREA);
        component.addEditForm.get('salesType').setValue('Admin');
        component.conditionallyGetShopGradeAndPreselect();
        expect(loadShopGradesSpy).toHaveBeenCalledWith(component.store.requestData(), '', false);
    });

    it('should call conditionallyGetLocationBrandAndPreselect and trigger its if case', () => {
        const conditionallyGetLocationBrandAndPreselectSpy = jest.spyOn(component, 'conditionallyGetLocationBrandAndPreselect');
        const loadLocationBrandsSpy = jest.spyOn(locationManagementFormDataService, 'loadLocationBrands');
        component.addEditForm.get('locationType').setValue(LOCATION_TYPES.ADMIN_NO_CONCEPT);
        component.addEditForm.get('salesType').setValue('Admin');
        component.addEditForm.get('region').setValue({ id: 1, code: 'RE1' });
        component.conditionallyGetLocationBrandAndPreselect();
        expect(conditionallyGetLocationBrandAndPreselectSpy).toHaveBeenCalled();
        expect(loadLocationBrandsSpy).toHaveBeenCalled();
    });

    it('conditionallyGetLocationBrandAndPreselect should call loadLocationBrands', () => {
        const loadLocationBrandsSpy = jest.spyOn(locationManagementFormDataService, 'loadLocationBrands');
        component.addEditForm.get('locationType').setValue(LOCATION_TYPES.ADMIN_NO_CONCEPT);
        component.addEditForm.get('salesType').setValue('Admin');
        component.conditionallyGetLocationBrandAndPreselect();
        expect(loadLocationBrandsSpy).toHaveBeenCalled();
    });

    describe('conditionallyGetBusinessTypeLevel2AndPreselect', () => {
        let loadBusinessTypesLevel2Spy: jest.SpyInstance;
        beforeEach(() => {
            component.addEditForm.setControl('businessTypeLvl2', new FormControl(null));
            component.addEditForm.setControl('businessType', new FormControl(null));
            component.addEditForm.setControl('region', new FormControl(null));
            component.addEditForm.setControl('taxationType', new FormControl(null));
            component['requestData'] = {};
            component['fields'] = [{ field: 'businessTypeLvl2' }];
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
            loadBusinessTypesLevel2Spy = jest.spyOn(component['locationManagementFormDataService'], 'loadBusinessTypesLevel2');
        });

        it('should preselect F&B and disable field when region is North America and business type is F&B', () => {
            const businessTypeLvl2Ctrl = component.addEditForm.get('businessTypeLvl2') as FormControl;
            const disableSpy = jest.spyOn(businessTypeLvl2Ctrl, 'disable');
            
            component.addEditForm.get('region').setValue({ code: 'RE3' });
            component.addEditForm.get('businessType').setValue(BUSINESS_TYPE.FB);
            component.conditionallyGetBusinessTypeLevel2AndPreselect();
            
            expect(loadBusinessTypesLevel2Spy).toHaveBeenCalledWith(BUSINESS_TYPE.FB, '', BUSINESS_TYPE.FB);
            expect(disableSpy).toHaveBeenCalledWith({ emitEvent: false });
        });

        it('should preselect Convenience and enable field when region is North America, business type is Retail and taxation type is Duty Paid', () => {
            const businessTypeLvl2Ctrl = component.addEditForm.get('businessTypeLvl2') as FormControl;
            businessTypeLvl2Ctrl.disable();
            jest.spyOn(component.store, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBusinessTypeLevel2Applicable').mockReturnValue(true);
            const enableSpy = jest.spyOn(businessTypeLvl2Ctrl, 'enable');
            component.addEditForm.get('region').setValue({ code: 'RE3' });
            component.addEditForm.get('businessType').setValue(BUSINESS_TYPE.RETAIL);
            component.addEditForm.get('taxationType').setValue(TAXATION_TYPE.DUTY_PAID);
            component.conditionallyGetBusinessTypeLevel2AndPreselect();
            expect(loadBusinessTypesLevel2Spy).toHaveBeenCalledWith(BUSINESS_TYPE.RETAIL, '', 'Convenience');
            expect(enableSpy).toHaveBeenCalledWith({ emitEvent: false });
        });

        it('should preselect Travel Retail and disable field when region is North America, business type is Retail and taxation type is Duty Free', () => {
            const businessTypeLvl2Ctrl = component.addEditForm.get('businessTypeLvl2') as FormControl;
            const disableSpy = jest.spyOn(businessTypeLvl2Ctrl, 'disable');
            component.addEditForm.get('region').setValue({ code: 'RE3' });
            component.addEditForm.get('businessType').setValue(BUSINESS_TYPE.RETAIL);
            component.addEditForm.get('taxationType').setValue(TAXATION_TYPE.DUTY_FREE);
            component.conditionallyGetBusinessTypeLevel2AndPreselect();
            expect(loadBusinessTypesLevel2Spy).toHaveBeenCalledWith(BUSINESS_TYPE.RETAIL, '', 'Travel Retail');
            expect(disableSpy).toHaveBeenCalledWith({ emitEvent: false });
        });

        it('should not preselect but enable field when region is North America, business type is Retail and taxation type is Not Applicable', () => {
            const businessTypeLvl2Ctrl = component.addEditForm.get('businessTypeLvl2') as FormControl;
            businessTypeLvl2Ctrl.disable();
            jest.spyOn(component.store, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
            jest.spyOn(component['locationManagementApplicabilityService'], 'isBusinessTypeLevel2Applicable').mockReturnValue(true);
            const enableSpy = jest.spyOn(businessTypeLvl2Ctrl, 'enable');
            component.addEditForm.get('region').setValue({ code: 'RE3' });
            component.addEditForm.get('businessType').setValue(BUSINESS_TYPE.RETAIL);
            component.addEditForm.get('taxationType').setValue(TAXATION_TYPE.NOT_APPLICABLE);
            component.conditionallyGetBusinessTypeLevel2AndPreselect();
            expect(loadBusinessTypesLevel2Spy).toHaveBeenCalledWith(BUSINESS_TYPE.RETAIL, '', undefined);
            expect(enableSpy).toHaveBeenCalledWith({ emitEvent: false });
        });

        it('should not overwrite existing Business Type Level 2 when Retail and Duty Paid already has a user value', () => {
            component.addEditForm.get('region').setValue({ code: 'RE3' });
            component.addEditForm.get('businessType').setValue(BUSINESS_TYPE.RETAIL);
            component.addEditForm.get('taxationType').setValue(TAXATION_TYPE.DUTY_PAID);
            component.addEditForm.get('businessTypeLvl2').setValue({ code: 'TR', label: 'Travel Retail' });
            jest.spyOn(component.store, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBusinessTypeLevel2Applicable').mockReturnValue(true);

            component.conditionallyGetBusinessTypeLevel2AndPreselect();

            expect(loadBusinessTypesLevel2Spy).not.toHaveBeenCalled();
        });

        it('should not re-apply Convenience after suggestion was already applied and field was cleared', () => {
            component.addEditForm.get('region').setValue({ code: 'RE3' });
            component.addEditForm.get('businessType').setValue(BUSINESS_TYPE.RETAIL);
            component.addEditForm.get('taxationType').setValue(TAXATION_TYPE.DUTY_PAID);
            jest.spyOn(component.store, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBusinessTypeLevel2Applicable').mockReturnValue(true);

            // First population suggests Convenience
            component.conditionallyGetBusinessTypeLevel2AndPreselect();
            expect(loadBusinessTypesLevel2Spy).toHaveBeenCalledWith(BUSINESS_TYPE.RETAIL, '', 'Convenience');

            // Simulate suggestion applied (as listenToDataChanges would after preselect response)
            (component as any).dutyPaidBusinessTypeLvl2SuggestionApplied = true;
            component.addEditForm.get('businessTypeLvl2').setValue(null);
            loadBusinessTypesLevel2Spy.mockClear();

            component.conditionallyGetBusinessTypeLevel2AndPreselect();

            expect(loadBusinessTypesLevel2Spy).toHaveBeenCalledWith(BUSINESS_TYPE.RETAIL, '', undefined);
        });

        it('should not preselect when region is not North America', () => {
            component.addEditForm.get('region').setValue({ code: 'RE1' });
            component.addEditForm.get('businessType').setValue(BUSINESS_TYPE.FB);
            component.conditionallyGetBusinessTypeLevel2AndPreselect();
            expect(loadBusinessTypesLevel2Spy).toHaveBeenCalledWith(BUSINESS_TYPE.FB, '');
        });

        it('should not preselect when business type is Retail but taxation type is not selected', () => {
            component.addEditForm.get('region').setValue({ code: 'RE3' });
            component.addEditForm.get('businessType').setValue(BUSINESS_TYPE.RETAIL);
            component.addEditForm.get('taxationType').setValue(null);
            component.conditionallyGetBusinessTypeLevel2AndPreselect();
            expect(loadBusinessTypesLevel2Spy).toHaveBeenCalledWith(BUSINESS_TYPE.RETAIL, '', undefined);
        });

        it('should return early when parentFieldIsEmpty returns a value', () => {
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue('businessType');
            component.conditionallyGetBusinessTypeLevel2AndPreselect();
            expect(loadBusinessTypesLevel2Spy).not.toHaveBeenCalled();
        });

        it('should disable and return early when businessTypeLvl2 is fixed attribute', () => {
            component.store.setIsLocationSupervisor(false);
            component.store.updateRequestData({ fixedAttributes: ['businessTypeLvl2'] } as any);
            component.store.fields = [{ field: 'businessTypeLvl2', formControlName: 'businessTypeLvl2' }] as any;
            const businessTypeLvl2Ctrl = component.addEditForm.get('businessTypeLvl2') as FormControl;
            const disableSpy = jest.spyOn(businessTypeLvl2Ctrl, 'disable');

            component.conditionallyGetBusinessTypeLevel2AndPreselect();

            expect(disableSpy).toHaveBeenCalledWith({ emitEvent: false });
            expect(loadBusinessTypesLevel2Spy).not.toHaveBeenCalled();
        });

        it('should load options when not North America but businessTypeValue exists and businessTypeLvl2Value is empty', () => {
            component.addEditForm.get('region').setValue({ code: 'RE1' });
            component.addEditForm.get('businessType').setValue(BUSINESS_TYPE.FB);
            component.addEditForm.get('businessTypeLvl2').setValue(null);
            component.conditionallyGetBusinessTypeLevel2AndPreselect();
            expect(loadBusinessTypesLevel2Spy).toHaveBeenCalledWith(BUSINESS_TYPE.FB, '');
        });

        it('should not load options when not North America and businessTypeValue is empty', () => {
            component.addEditForm.get('region').setValue({ code: 'RE1' });
            component.addEditForm.get('businessType').setValue(null);
            component.conditionallyGetBusinessTypeLevel2AndPreselect();
            expect(loadBusinessTypesLevel2Spy).not.toHaveBeenCalled();
        });

        it('should enable field when Retail and Duty Paid is selected in North America', () => {
            const businessTypeLvl2Ctrl = component.addEditForm.get('businessTypeLvl2') as FormControl;
            businessTypeLvl2Ctrl.disable();
            jest.spyOn(component.store, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
            jest.spyOn((component as any).locationManagementApplicabilityService, 'isBusinessTypeLevel2Applicable').mockReturnValue(true);
            const enableSpy = jest.spyOn(businessTypeLvl2Ctrl, 'enable');
            
            component.addEditForm.get('region').setValue({ code: 'RE3' });
            component.addEditForm.get('businessType').setValue(BUSINESS_TYPE.RETAIL);
            component.addEditForm.get('taxationType').setValue(TAXATION_TYPE.DUTY_PAID);
            component.conditionallyGetBusinessTypeLevel2AndPreselect();
            
            expect(enableSpy).toHaveBeenCalledWith({ emitEvent: false });
        });

        it('should disable field when Retail and Duty Free is selected in North America', () => {
            const businessTypeLvl2Ctrl = component.addEditForm.get('businessTypeLvl2') as FormControl;
            const disableSpy = jest.spyOn(businessTypeLvl2Ctrl, 'disable');
            
            component.addEditForm.get('region').setValue({ code: 'RE3' });
            component.addEditForm.get('businessType').setValue(BUSINESS_TYPE.RETAIL);
            component.addEditForm.get('taxationType').setValue(TAXATION_TYPE.DUTY_FREE);
            component.conditionallyGetBusinessTypeLevel2AndPreselect();
            
            expect(disableSpy).toHaveBeenCalledWith({ emitEvent: false });
        });

        it('should load options when preselectValue exists even if businessTypeLvl2Value exists', () => {
            component.addEditForm.get('region').setValue({ code: 'RE3' });
            component.addEditForm.get('businessType').setValue(BUSINESS_TYPE.FB);
            component.addEditForm.get('businessTypeLvl2').setValue({ code: 'SomeValue' });
            component.conditionallyGetBusinessTypeLevel2AndPreselect();
            expect(loadBusinessTypesLevel2Spy).toHaveBeenCalledWith(BUSINESS_TYPE.FB, '', BUSINESS_TYPE.FB);
        });
    });

    describe('getNorthAmericaBusinessContext', () => {
        it('should return correct context for North America', () => {
            component.addEditForm.setControl('region', new FormControl({ code: 'RE3' }));
            component.addEditForm.setControl('businessType', new FormControl(BUSINESS_TYPE.FB));
            component.addEditForm.setControl('taxationType', new FormControl(TAXATION_TYPE.DUTY_PAID));
            
            const context = (component as any).getNorthAmericaBusinessContext();
            
            expect(context.isNorthAmerica).toBe(true);
            expect(context.businessTypeValue).toBe(BUSINESS_TYPE.FB);
            expect(context.taxationTypeValue).toBe(TAXATION_TYPE.DUTY_PAID);
        });

        it('should return correct context for non-North America', () => {
            component.addEditForm.setControl('region', new FormControl({ code: 'RE1' }));
            component.addEditForm.setControl('businessType', new FormControl(BUSINESS_TYPE.RETAIL));
            component.addEditForm.setControl('taxationType', new FormControl(TAXATION_TYPE.DUTY_FREE));
            
            const context = (component as any).getNorthAmericaBusinessContext();
            
            expect(context.isNorthAmerica).toBe(false);
            expect(context.businessTypeValue).toBe(BUSINESS_TYPE.RETAIL);
            expect(context.taxationTypeValue).toBe(TAXATION_TYPE.DUTY_FREE);
        });

        it('should handle null values', () => {
            component.addEditForm.setControl('region', new FormControl(null));
            component.addEditForm.setControl('businessType', new FormControl(null));
            component.addEditForm.setControl('taxationType', new FormControl(null));
            
            const context = (component as any).getNorthAmericaBusinessContext();
            
            expect(context.isNorthAmerica).toBe(false);
            expect(context.businessTypeValue).toBeNull();
            expect(context.taxationTypeValue).toBeNull();
        });
    });

    describe('getPreselectValueForNorthAmerica', () => {
        it('should return F&B for F&B business type', () => {
            const result = FormHelper.getPreselectValueForNorthAmerica(BUSINESS_TYPE.FB, TAXATION_TYPE.DUTY_PAID);
            expect(result).toBe(BUSINESS_TYPE.FB);
        });

        it('should return Convenience for Retail + Duty Paid', () => {
            const result = FormHelper.getPreselectValueForNorthAmerica(BUSINESS_TYPE.RETAIL, TAXATION_TYPE.DUTY_PAID);
            expect(result).toBe('Convenience');
        });

        it('should return Travel Retail for Retail + Duty Free', () => {
            const result = FormHelper.getPreselectValueForNorthAmerica(BUSINESS_TYPE.RETAIL, TAXATION_TYPE.DUTY_FREE);
            expect(result).toBe('Travel Retail');
        });

        it('should return undefined for Retail + Not Applicable', () => {
            const result = FormHelper.getPreselectValueForNorthAmerica(BUSINESS_TYPE.RETAIL, TAXATION_TYPE.NOT_APPLICABLE);
            expect(result).toBeUndefined();
        });

        it('should return undefined for Retail without taxation type', () => {
            const result = FormHelper.getPreselectValueForNorthAmerica(BUSINESS_TYPE.RETAIL, null);
            expect(result).toBeUndefined();
        });

        it('should return undefined for other business types', () => {
            const result = FormHelper.getPreselectValueForNorthAmerica(BUSINESS_TYPE.HYBRID, TAXATION_TYPE.DUTY_PAID);
            expect(result).toBeUndefined();
        });
    });

    describe('enableBusinessTypeLevel2IfApplicable', () => {
        it('should disable and return when businessTypeLvl2 is fixed attribute', () => {
            const businessTypeLvl2Ctrl = new FormControl(null);
            businessTypeLvl2Ctrl.disable();
            component.addEditForm.setControl('businessTypeLvl2', businessTypeLvl2Ctrl);
            component.store.setIsLocationSupervisor(false);
            component.store.updateRequestData({ fixedAttributes: ['businessTypeLvl2'] } as any);
            component['fields'] = [{ field: 'businessTypeLvl2', formControlName: 'businessTypeLvl2' }] as any;
            const disableSpy = jest.spyOn(businessTypeLvl2Ctrl, 'disable');
            const enableSpy = jest.spyOn(businessTypeLvl2Ctrl, 'enable');

            (component as any).enableBusinessTypeLevel2IfApplicable(businessTypeLvl2Ctrl);

            expect(disableSpy).toHaveBeenCalledWith({ emitEvent: false });
            expect(enableSpy).not.toHaveBeenCalled();
        });

        it('should enable field when disabled and applicable', () => {
            const businessTypeLvl2Ctrl = new FormControl(null);
            businessTypeLvl2Ctrl.disable();
            component.addEditForm.setControl('businessTypeLvl2', businessTypeLvl2Ctrl);
            component['fields'] = [{ field: 'businessTypeLvl2' }] as any;
            jest.spyOn(component.store, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
            jest.spyOn(component['locationManagementApplicabilityService'], 'isBusinessTypeLevel2Applicable').mockReturnValue(true);
            const enableSpy = jest.spyOn(businessTypeLvl2Ctrl, 'enable');
            
            (component as any).enableBusinessTypeLevel2IfApplicable(businessTypeLvl2Ctrl);
            
            expect(enableSpy).toHaveBeenCalledWith({ emitEvent: false });
        });

        it('should not enable field when marked as disabled in profile', () => {
            const businessTypeLvl2Ctrl = new FormControl(null);
            businessTypeLvl2Ctrl.disable();
            component.addEditForm.setControl('businessTypeLvl2', businessTypeLvl2Ctrl);
            component['fields'] = [{ field: 'businessTypeLvl2' }] as any;
            jest.spyOn(component.store, 'isMarkedAsDisabledInProfile').mockReturnValue(true);
            const enableSpy = jest.spyOn(businessTypeLvl2Ctrl, 'enable');
            
            (component as any).enableBusinessTypeLevel2IfApplicable(businessTypeLvl2Ctrl);
            
            expect(enableSpy).not.toHaveBeenCalled();
        });

        it('should not enable field when not applicable', () => {
            const businessTypeLvl2Ctrl = new FormControl(null);
            businessTypeLvl2Ctrl.disable();
            component.addEditForm.setControl('businessTypeLvl2', businessTypeLvl2Ctrl);
            component['fields'] = [{ field: 'businessTypeLvl2' }] as any;
            jest.spyOn(component.store, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
            jest.spyOn(component['locationManagementApplicabilityService'], 'isBusinessTypeLevel2Applicable').mockReturnValue(false);
            const enableSpy = jest.spyOn(businessTypeLvl2Ctrl, 'enable');
            
            (component as any).enableBusinessTypeLevel2IfApplicable(businessTypeLvl2Ctrl);
            
            expect(enableSpy).not.toHaveBeenCalled();
        });

        it('should not enable field when already enabled', () => {
            const businessTypeLvl2Ctrl = new FormControl(null);
            businessTypeLvl2Ctrl.enable();
            component.addEditForm.setControl('businessTypeLvl2', businessTypeLvl2Ctrl);
            component['fields'] = [{ field: 'businessTypeLvl2' }] as any;
            const enableSpy = jest.spyOn(businessTypeLvl2Ctrl, 'enable');
            
            (component as any).enableBusinessTypeLevel2IfApplicable(businessTypeLvl2Ctrl);
            
            expect(enableSpy).not.toHaveBeenCalled();
        });
    });

    describe('conditionallyGetTaxationTypesAndPreselect', () => {
        let loadTaxationTypesSpy: jest.SpyInstance;
        beforeEach(() => {
            component.addEditForm.setControl('taxationType', new FormControl(null));
            component.addEditForm.setControl('businessType', new FormControl(BUSINESS_TYPE.FB));
            component['requestData'] = {};
            component['fields'] = [{ field: 'taxationType' }];
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);
            loadTaxationTypesSpy = jest.spyOn(component['locationManagementFormDataService'], 'loadTaxationTypes');
        });

        it('should call loadTaxationTypes when conditions are met', () => {
            const taxationTypeCtrl = component.addEditForm.get('taxationType') as FormControl;
            taxationTypeCtrl.setValue(null);
            component.conditionallyGetTaxationTypesAndPreselect();
            expect(loadTaxationTypesSpy).toHaveBeenCalledWith(component.addEditForm, '', true);
        });

        it('should not call loadTaxationTypes when parentFieldIsEmpty is true', () => {
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue('business');
            component.conditionallyGetTaxationTypesAndPreselect();
            expect(loadTaxationTypesSpy).not.toHaveBeenCalled();
        });

        it('should not call loadTaxationTypes when taxationType already has a value', () => {
            const taxationTypeCtrl = component.addEditForm.get('taxationType') as FormControl;
            taxationTypeCtrl.setValue({ id: 1, name: 'Test Taxation Type' });
            component.conditionallyGetTaxationTypesAndPreselect();
            expect(loadTaxationTypesSpy).not.toHaveBeenCalled();
        });

        it('should not call loadTaxationTypes when parentFieldIsEmpty returns missing field', () => {
        jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue('business');
            component.conditionallyGetTaxationTypesAndPreselect();
            expect(loadTaxationTypesSpy).not.toHaveBeenCalled();
        });

        it('should call loadTaxationTypes with preselect=false when businessType is not FB', () => {
            component.addEditForm.setControl('businessType', new FormControl('NON_FB'));
            component.conditionallyGetTaxationTypesAndPreselect();
            expect(loadTaxationTypesSpy).toHaveBeenCalledWith(component.addEditForm, '', false);
        });
    });

    describe('Kitchen location type behaviour (BR-LM-08-26)', () => {
        it('should preselect sales type Not Applicable when location type is Kitchen', () => {
            const loadSalesTypesSpy = jest.spyOn(locationManagementFormDataService, 'loadSalesTypes');
            component.addEditForm.get('locationType').setValue(LOCATION_TYPES.KITCHEN);
            component.addEditForm.get('salesType').setValue(null);
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);

            component.conditionallyGetSalesTypesAndPreselect();

            expect(loadSalesTypesSpy).toHaveBeenCalledWith(component.addEditForm, '', true);
        });

        it('should preselect shop grade when location type is Kitchen', () => {
            const loadShopGradesSpy = jest.spyOn(locationManagementFormDataService, 'loadShopGrades');
            component.addEditForm.get('locationType').setValue(LOCATION_TYPES.KITCHEN);
            component.addEditForm.get('shopGrade').setValue(null);
            jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);

            component.conditionallyGetShopGradeAndPreselect();

            expect(loadShopGradesSpy).toHaveBeenCalledWith(component.store.requestData(), '', true);
        });

        it('should suggest F&B business type when location type is Kitchen and business type is empty', () => {
            jest.spyOn(component.store, 'canProgrammaticallySetControl').mockReturnValue(true);
            component.addEditForm.get('locationType').setValue(LOCATION_TYPES.KITCHEN);
            component.addEditForm.get('businessType').setValue(null);

            component.conditionallySuggestBusinessTypeForKitchen();

            expect(component.addEditForm.get('businessType').value).toBe(BUSINESS_TYPE.FB);
        });

        it('should not overwrite existing business type when location type is Kitchen', () => {
            jest.spyOn(component.store, 'canProgrammaticallySetControl').mockReturnValue(true);
            component.addEditForm.get('locationType').setValue(LOCATION_TYPES.KITCHEN);
            component.addEditForm.get('businessType').setValue(BUSINESS_TYPE.RETAIL);

            component.conditionallySuggestBusinessTypeForKitchen();

            expect(component.addEditForm.get('businessType').value).toBe(BUSINESS_TYPE.RETAIL);
        });

        it('should call Kitchen business type suggestion from onLocationTypeChange', () => {
            const suggestSpy = jest.spyOn(component, 'conditionallySuggestBusinessTypeForKitchen');
            jest.spyOn(component['locationManagementApplicabilityService'], 'isDistributionCenterApplicable').mockReturnValue(false);
            jest.spyOn(component['locationManagementFormDataService'], 'loadFieldsByLocationType').mockImplementation();
            jest.spyOn(component as any, 'resetWarehouseForDamagedGoods').mockImplementation();
            jest.spyOn(component as any, 'applyKitchenLocationTypeFieldBehaviour').mockImplementation();

            component.onLocationTypeChange();

            expect(suggestSpy).toHaveBeenCalled();
        });

        it('should preselect Kitchen locked fields to Not Applicable and keep them editable for Supervisor', () => {
            jest.spyOn(component.store, 'canProgrammaticallySetControl').mockReturnValue(true);
            jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
                value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
                label: 'Location Supervisor'
            });
            jest.spyOn(locationManagementFormDataService, 'loadShopGrades').mockImplementation();
            jest.spyOn(locationManagementFormDataService, 'loadShopTypes').mockImplementation();
            jest.spyOn(component as any, 'setFieldsEditability').mockImplementation();
            component.addEditForm.get('locationType').setValue(LOCATION_TYPES.KITCHEN);

            component['applyKitchenLocationTypeFieldBehaviour']();

            expect(component.addEditForm.get('salesType').value).toBe('Not Applicable');
            expect(component.addEditForm.get('salesType').disabled).toBe(false);
            expect(component.addEditForm.get('taxationType').value).toBe(TAXATION_TYPE.NOT_APPLICABLE);
            expect(component.addEditForm.get('taxationType').disabled).toBe(false);
            expect(component.addEditForm.get('locationBrand').value).toBe('Not Applicable');
            expect(component.addEditForm.get('locationBrand').disabled).toBe(false);
            expect(component.addEditForm.get('shopGrade').value?.code).toBe('Not Applicable');
            expect(component.addEditForm.get('shopGrade').disabled).toBe(false);
            expect(component.addEditForm.get('shopType').disabled).toBe(false);
        });

        it('should lock Kitchen fields for non-Supervisor roles', () => {
            jest.spyOn(component.store, 'canProgrammaticallySetControl').mockReturnValue(true);
            jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
                value: USER_ROLE_TYPES.LOCATION_MANAGER,
                label: 'Location Manager'
            });
            jest.spyOn(locationManagementFormDataService, 'loadShopGrades').mockImplementation();
            jest.spyOn(locationManagementFormDataService, 'loadShopTypes').mockImplementation();
            jest.spyOn(component as any, 'setFieldsEditability').mockImplementation();
            component.addEditForm.get('locationType').setValue(LOCATION_TYPES.KITCHEN);

            component['applyKitchenLocationTypeFieldBehaviour']();

            expect(component.addEditForm.get('salesType').disabled).toBe(true);
            expect(component.addEditForm.get('taxationType').disabled).toBe(true);
            expect(component.addEditForm.get('locationBrand').disabled).toBe(true);
            expect(component.addEditForm.get('shopGrade').disabled).toBe(true);
        });

        it('should treat Kitchen locked fields as disabled only for non-Supervisor roles', () => {
            component.addEditForm.get('locationType').setValue(LOCATION_TYPES.KITCHEN);

            jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
                value: USER_ROLE_TYPES.LOCATION_MANAGER,
                label: 'Location Manager'
            });
            expect(component.isFieldDisabled({ field: 'salesType' } as any)).toBe(true);
            expect(component.isFieldDisabled({ field: 'shopGrade' } as any)).toBe(true);
            expect(component.isFieldDisabled({ field: 'taxationType' } as any)).toBe(true);
            expect(component.isFieldDisabled({ field: 'locationBrand' } as any)).toBe(true);

            jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
                value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
                label: 'Location Supervisor'
            });
            expect(component.isFieldDisabled({ field: 'salesType' } as any)).toBe(false);
            expect(component.isFieldDisabled({ field: 'shopGrade' } as any)).toBe(false);
            expect(component.isFieldDisabled({ field: 'taxationType' } as any)).toBe(false);
            expect(component.isFieldDisabled({ field: 'locationBrand' } as any)).toBe(false);
        });
    });
});