import { DecimalPipe } from '@angular/common';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ChangeDetectorRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule, UntypedFormBuilder } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { of } from 'rxjs';
import { LocationManagementAddEditComponent } from '../location-management-add-edit.component';

import { provideHttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowLeft, faReply, faSave, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { JhiAlertComponent } from 'app/core/components/alert/alert.component';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import { LocationManagementActionsService } from 'app/core/features/location-management/services/location-management-actions.service';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';
import { LocationManagementApplicabilityService } from 'app/core/features/location-management/services/location-management-applicability.service';
import { LocationManagementCopyStoreService } from 'app/core/features/location-management/services/location-management-copy-store.service';
import { LocationManagementFormDataService } from 'app/core/features/location-management/services/location-management-form-data.service';
import { LocationManagementHistoryDialogService } from 'app/core/features/location-management/services/location-management-history-dialog.service';
import { LocationManagementOptionsEditabilityService } from 'app/core/features/location-management/services/location-management-options-editability.service';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { LocationManagementTooltipService } from 'app/core/features/location-management/services/location-management-tooltip.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { LocationManagementVisibilityService } from 'app/core/features/location-management/services/location-management-visibility.service';
import { WorkingDaysService } from 'app/core/features/location-management/services/working-days.service';
import { LocationSizePanelService } from 'app/core/features/location-size/services/location-size-panel.service';
import { AccountService } from 'app/core/services/account.service';
import { AlertService } from 'app/core/services/alert.service';
import { HelperService } from 'app/core/services/helper.service';
import { UnitsOfMeasureBroadcastService } from 'app/shared/components/units-of-measure/units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { GLOBAL_SHOP_CODE_REQUIRED_FIELDS_DUFRY_GROUP, GLOBAL_SHOP_CODE_REQUIRED_FIELDS_NON_DUFRY_GROUP, TBC, TBC0 } from 'app/shared/constants/location-management-form-fields.constants';
import { DUFRY_GROUP } from 'app/shared/constants/location-management-general.constants';
import { CFIN_CODE_NOT_ASSIGNED, LOCAL_SITE_CODE_NOT_ASSIGNED, SAP_SITE_CODE_NOT_ASSIGNED } from 'app/shared/constants/location-management-messages.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { ILocationHistory } from 'app/shared/models/location-management-response-models';
import { GetAdjacentFieldPipe } from 'app/shared/pipes/get-adjacent-field.pipe';
import { SaveAsDraftTooltipPipe } from 'app/shared/pipes/save-as-draft-tooltip.pipe';
import { SaveAsDraftPipe } from 'app/shared/pipes/save-as-draft.pipe';
import { StatusPipe } from 'app/shared/pipes/status.pipe';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { StickyHeaderService } from 'app/shared/services/sticky-header.service';
import { ClipboardService } from 'ngx-clipboard';
import { BaseLocationManagementAddEditStoreService, LocationManagementAddEditStoreService } from '../location-management-add-edit.store.service';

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
let locationManagementFormDataService: LocationManagementFormDataService;


const REQUEST_DATA: ILocationDetails = {
    id: 1,
    airport: {type: {name: 'Airport'}},
    globalName: 'CoreName',
    company: {
        id: 1,
        code: 'ABC',
        region: {},
        subregion: {}
    },
    sapSiteCode: 'MOCKSAPSITECODE',
    localShopCode: 'MockLocalShopCode',
    country: {id: 1, code: 'RO'},
    branch: {id: 1},
    backOffice: {id: 1},
    businessType: 'Hybrid',
    workingDays: [],
    reasonMessages: [],
    fbMultiBrand: [1,3,5]
};

const LOCATION_HISTORY: ILocationHistory[] = [
    {id: 1, updatedBy: 'admin', updatedDate: new Date(), historyField: {history: ''}}
];

describe('LocationManagementAddEditComponent GlobalShopCode', () => {
    let component: LocationManagementAddEditComponent;
    let fixture: ComponentFixture<LocationManagementAddEditComponent>;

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
        jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });

        component.ngOnInit();

        // Set values that tests depend on but are not in REQUEST_DATA.
        component.addEditForm.get('group').setValue(DUFRY_GROUP, { emitEvent: false });
        component.addEditForm.get('globalCode').setValue(null, { emitEvent: false });
        component.addEditForm.get('globalCodeSmall').setValue(null, { emitEvent: false });
        component.addEditForm.get('locationMisCode').setValue(null, { emitEvent: false });
        component.addEditForm.get('countryMisCode').setValue(null, { emitEvent: false });
        component.addEditForm.get('branchMisCode').setValue(null, { emitEvent: false });
        component.addEditForm.get('backofficeMisCode').setValue(null, { emitEvent: false });
    });

    afterEach(() => {
        fixture?.destroy();
        TestBed.resetTestingModule();
    })

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should properly set global shop code required field for group dufry', () => {
        component.setGlobalShopCodeRequiredFields(DUFRY_GROUP);
        expect(component.globalShopCodeRequiredFields).toEqual(GLOBAL_SHOP_CODE_REQUIRED_FIELDS_DUFRY_GROUP);
    });

    it('should properly set global shop code required field for group non dufry', () => {
        component.setGlobalShopCodeRequiredFields('NonDufryGroup');
        expect(component.globalShopCodeRequiredFields).toEqual(GLOBAL_SHOP_CODE_REQUIRED_FIELDS_NON_DUFRY_GROUP);
    });

    it('should perform early return if globalShopCodeRequiredFields are empty and group is missing', () => {
        component.addEditForm.get('group')?.setValue(null);
        component.updateGlobalShopCode();
        expect(component.globalShopCodeRequiredFields).toBeUndefined();
    });

    it('should infer global shop code required fields from group when missing', () => {
        component.globalShopCodeRequiredFields = undefined;
        component.addEditForm.get('group')?.setValue(DUFRY_GROUP);

        component.updateGlobalShopCode();

        expect(component.globalShopCodeRequiredFields).toEqual(GLOBAL_SHOP_CODE_REQUIRED_FIELDS_DUFRY_GROUP);
    });

    it('should initialize global shop code for copied locations', () => {
        const setGlobalShopCodeRequiredFieldsSpy = jest.spyOn(component, 'setGlobalShopCodeRequiredFields');
        const updateGlobalShopCodeSpy = jest.spyOn(component, 'updateGlobalShopCode').mockImplementation(() => {});
        component.store.updateRequestData({ wasCopied: true });
        component.addEditForm.get('group')?.setValue(DUFRY_GROUP);

        (component as any).initializeGlobalShopCodeForCopiedLocation();

        expect(setGlobalShopCodeRequiredFieldsSpy).toHaveBeenCalledWith(DUFRY_GROUP);
        expect(updateGlobalShopCodeSpy).toHaveBeenCalled();
    });

    it('should call loadNewGlobalShopCode() when updateGlobalShopCode() and all required fields are complete', () => {
        const loadNewGlobalShopCodeSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService,'loadNewGlobalShopCode');

        component.globalShopCodeRequiredFields = GLOBAL_SHOP_CODE_REQUIRED_FIELDS_NON_DUFRY_GROUP;
        component.updateGlobalShopCode();

        expect(loadNewGlobalShopCodeSpy).toHaveBeenCalled();
    });

    it('should update title when calling updateGlobalShopCode() and not all fields are complete', () => {
        const updateTitleSpy: jest.SpyInstance = jest.spyOn(component, 'updateTitle');

        component.globalShopCodeRequiredFields = GLOBAL_SHOP_CODE_REQUIRED_FIELDS_NON_DUFRY_GROUP;
        component.addEditForm.get('country').reset();
        component.updateGlobalShopCode();

        expect(updateTitleSpy).toHaveBeenCalled();
    });

    describe('updateFieldWarnings', () => {
        beforeEach(() => {
            component.addEditForm = {
                controls: {
                    cfinUnknown: { value: false }
                }
            } as any;
        });

        it('should clear all warnings if fieldsWithWarnings is empty and hfmShopCode does not trigger special warning', () => {
            component.store.setRequestData({ fieldsWithWarnings: {}, alreadyInSubmitStatus: false });
            component.store.fields = [
                { field: 'field1', warning: 'Existing warning' },
                { field: 'hfmShopCode', warning: 'Some warning' }
            ] as any;
            component.FormHelper.updateFieldWarnings(component.addEditForm, component.store.requestData(), component.store.fields);
            expect(component.store.fields[0].warning).toBeNull();
            expect(component.store.fields[1].warning).toBe('');
        });

        it('should update fields with warnings based on fieldsWithWarnings map', () => {
            component.store.setRequestData({
                fieldsWithWarnings: {
                    field1: 'Warning for field1',
                    field3: 'Warning for field3'
                },
                alreadyInSubmitStatus: false
            });
            component.store.fields = [
                { field: 'field1', warning: null },
                { field: 'field2', warning: null },
                { field: 'field3', warning: null }
            ] as any;
            component.FormHelper.updateFieldWarnings(component.addEditForm, component.store.requestData(), component.store.fields);
            expect(component.store.fields[0].warning).toBe('Warning for field1');
            expect(component.store.fields[1].warning).toBeNull();
            expect(component.store.fields[2].warning).toBe('Warning for field3');
        });

        it('should handle the case where fields is null or undefined', () => {
            component.store.setRequestData({ fieldsWithWarnings: { field1: 'Some warning' }, alreadyInSubmitStatus: false });
            component.store.fields = null;
            expect(() => component.FormHelper.updateFieldWarnings(component.addEditForm, component.store.requestData(), component.store.fields)).not.toThrow();
        });

        it('should handle the case where requestData is null or undefined and still apply hfmShopCode logic', () => {
            component.store.setRequestData(null);
            component.store.fields = [{ field: 'field1', warning: 'Existing warning' }, { field: 'hfmShopCode', warning: 'warn' }] as any;
            component.FormHelper.updateFieldWarnings(component.addEditForm, component.store.requestData(), component.store.fields);
            expect(component.store.fields[0].warning).toBeNull();
            expect(component.store.fields[1].warning).toBe('');
        });

        it('should apply getWarningMessage() if field is hfmShopCode and cfinUnknown is true and alreadyInSubmitStatus is true', () => {
            component.store.setRequestData({ fieldsWithWarnings: {}, alreadyInSubmitStatus: true });
            component.addEditForm = {
                controls: {
                    cfinUnknown: { value: true }
                }
            } as any;

            component.store.fields = [{ field: 'hfmShopCode', warning: null }] as any;
            component.FormHelper.updateFieldWarnings(component.addEditForm, component.store.requestData(), component.store.fields);
            expect(component.store.fields[0].warning).toBe(CFIN_CODE_NOT_ASSIGNED);
        });

        it('should apply empty warning for hfmShopCode if cfinUnknown is false', () => {
            component.store.setRequestData({ fieldsWithWarnings: {}, alreadyInSubmitStatus: true });
            component.addEditForm = {
                controls: {
                    cfinUnknown: { value: false }
                }
            } as any;

            component.store.fields = [{ field: 'hfmShopCode', warning: null }] as any;
            component.FormHelper.updateFieldWarnings(component.addEditForm, component.store.requestData(), component.store.fields);
            expect(component.store.fields[0].warning).toBe('');
        });

        it('should prefer fieldsWithWarnings over getWarningMessage if both present', () => {
            component.store.setRequestData({
                fieldsWithWarnings: { hfmShopCode: 'Custom warning' },
                alreadyInSubmitStatus: true
            });
            component.addEditForm = {
                controls: {
                    cfinUnknown: { value: true }
                }
            } as any;

            component.store.fields = [{ field: 'hfmShopCode', warning: null }] as any;
            component.FormHelper.updateFieldWarnings(component.addEditForm, component.store.requestData(), component.store.fields);
            expect(component.store.fields[0].warning).toBe('Custom warning');
        });

        it('should apply SAP/Local site code warnings on approve when placeholder values are used', () => {
            component.store.setRequestData({ fieldsWithWarnings: {}, alreadyInSubmitStatus: true });
            component.addEditForm = {
                controls: {
                    cfinUnknown: { value: false },
                    sapSiteCode: { value: TBC0 },
                    localShopCode: { value: TBC }
                }
            } as any;
            component.store.fields = [{ field: 'sapSiteCode', warning: null }, { field: 'localShopCode', warning: null }] as any;

            component.FormHelper.updateFieldWarnings(component.addEditForm, component.store.requestData(), component.store.fields);

            expect(component.store.fields[0].warning).toBe(SAP_SITE_CODE_NOT_ASSIGNED);
            expect(component.store.fields[1].warning).toBe(LOCAL_SITE_CODE_NOT_ASSIGNED);
        });

        it('should not apply SAP/Local site code warnings if approve was not triggered', () => {
            component.store.setRequestData({ fieldsWithWarnings: {}, alreadyInSubmitStatus: false });
            component.addEditForm = {
                controls: {
                    cfinUnknown: { value: false },
                    sapSiteCode: { value: TBC0 },
                    localShopCode: { value: TBC }
                }
            } as any;
            component.store.fields = [{ field: 'sapSiteCode', warning: null }, { field: 'localShopCode', warning: null }] as any;

            component.FormHelper.updateFieldWarnings(component.addEditForm, component.store.requestData(), component.store.fields);

            expect(component.store.fields[0].warning).toBe('');
            expect(component.store.fields[1].warning).toBe('');
        });
    });
});