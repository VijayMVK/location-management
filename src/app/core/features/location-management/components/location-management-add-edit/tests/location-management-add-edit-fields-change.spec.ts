import { DecimalPipe } from '@angular/common';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ChangeDetectorRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule, UntypedFormBuilder } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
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
import { LOCATION_CHARACTERISTICS_SECTION } from 'app/core/features/location-management/costants/location-management-form-sections/location-characteristics-section';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import { LocationManagementActionsService } from 'app/core/features/location-management/services/location-management-actions.service';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';
import { LocationManagementApplicabilityService } from 'app/core/features/location-management/services/location-management-applicability.service';
import { LocationManagementCopyStoreService } from 'app/core/features/location-management/services/location-management-copy-store.service';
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
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { ILocationHistory } from 'app/shared/models/location-management-response-models';
import { GetAdjacentFieldPipe } from 'app/shared/pipes/get-adjacent-field.pipe';
import { SaveAsDraftTooltipPipe } from 'app/shared/pipes/save-as-draft-tooltip.pipe';
import { SaveAsDraftPipe } from 'app/shared/pipes/save-as-draft.pipe';
import { StatusPipe } from 'app/shared/pipes/status.pipe';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { StickyHeaderService } from 'app/shared/services/sticky-header.service';
import { ClipboardService } from 'ngx-clipboard';
import { LOCATION_STATUS_FIELD } from '../../../costants/location-management-form-sections/location-schedule-section';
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
let workingDaysService: WorkingDaysService;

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

describe('LocationManagementAddEditComponent Fields Change', () => {
    let component: LocationManagementAddEditComponent;
    let fixture: ComponentFixture<LocationManagementAddEditComponent>;
    let dialogMock: any;

    beforeEach(async () => {
        dialogMock = {
            open: jest.fn().mockReturnValue({
                afterClosed: jest.fn().mockReturnValue(of({ requestData: { mockData: 'test' } })),
            }),
        };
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
                { provide: MatDialog, useValue: dialogMock },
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
        workingDaysService = TestBed.inject(WorkingDaysService);


        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(REQUEST_DATA));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationManagementAddEditService, 'getLocationValidations').mockReturnValue(of({}));
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });

        // The spec uses the base store; isFixedAttributeField is implemented on BaseLocationManagementAddEditStoreService.
        (component.store as any).isMarkedAsDisabledInProfile = jest.fn().mockReturnValue(false);
        (component.store as any).isShopSizeDisabled = jest.fn().mockReturnValue(false);
        (component.store as any).isFormInFinalStatus = jest.fn().mockReturnValue(false);

        component.ngOnInit();
        component.store.fields = component.store.fields || LOCATION_CHARACTERISTICS_SECTION.fields;
        component.locationScheduleSectionRef = {
            computeRemainingWorkingDaysErrors: jest.fn().mockReturnValue([])
        } as any;
    });

    afterEach(() => {
        fixture.destroy();
        TestBed.resetTestingModule();
    })

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should remove error from regular field', () => {
        const contactEmailField: LocationAddEditFormField = LOCATION_CHARACTERISTICS_SECTION.fields.find(f => f.field === 'contactEmail');
        (component as any).setFieldsEditability = jest.fn();
        component.addEditForm = new FormBuilder().group({
            contactEmail: [''],
            gpsInformation: new FormBuilder().group({
                gpsLat: [''],
                gpsLong: ['']
            })
        });

        const event = { target: { value: 'adrian.ciurea@dufry.com' } };

        component.store.setFormErrors([
            {
                fieldName: 'contactEmail',
                errorMessage: 'Email is invalid.'
            }
        ]);
        component.onFieldChange(contactEmailField, event);

        expect(component.store.formErrors()).toEqual([]);
    });

    it('should remove error from gpsInformation latitude when onFieldChange() triggered', () => {
        const gpsInformationMainField: LocationAddEditFormField = LOCATION_CHARACTERISTICS_SECTION.fields.find(f => f.field === 'gpsInformation');
        const latitudeField: LocationAddEditFormField = gpsInformationMainField.subFields.find(f => f.field === 'gpsLat');
        const event = { target: { value: '55' } };
        (component as any).setFieldsEditability = jest.fn();
        component.addEditForm = new FormBuilder().group({
            contactEmail: [''],
            gpsInformation: new FormBuilder().group({
                gpsLat: [''],
                gpsLong: ['']
            })
        });


        component.store.setFormErrors([
            {
                fieldName: 'gpsLat',
                errorMessage: 'Latitude should be between -90 and 90 degrees.'
            }
        ]);
        component.onFieldChange(latitudeField, event);

        expect(component.store.formErrors()).toEqual([]);
    });

    it('should remove error from gpsInformation longitude when onFieldChange() triggered', () => {
        const gpsInformationMainField: LocationAddEditFormField = LOCATION_CHARACTERISTICS_SECTION.fields.find(f => f.field === 'gpsInformation');
        const longitudeField: LocationAddEditFormField = gpsInformationMainField.subFields.find(f => f.field === 'gpsLong');
        const event = { target: { value: '55' } };
        (component as any).setFieldsEditability = jest.fn();
        component.addEditForm = new FormBuilder().group({
            contactEmail: [''],
            gpsInformation: new FormBuilder().group({
                gpsLat: [''],
                gpsLong: ['']
            })
        });


        component.store.setFormErrors([
            {
                fieldName: 'gpsLong',
                errorMessage: 'Longitude should be between -180 and 180 degrees.'
            }
        ]);
        component.onFieldChange(longitudeField, event);

        expect(component.store.formErrors()).toEqual([]);
    });

    it('isFieldDisabled should check and return disablity', () => {
        const shopSize: LocationAddEditFormField = LOCATION_CHARACTERISTICS_SECTION.fields.find(f => f.field === 'shopSize');
        const totalCommercialSpaceField: LocationAddEditFormField = shopSize.subFields.find(f => f.field === 'totalCommercialSpace');
        component.addEditForm = new FormBuilder().group({
            businessTypeLvl2: [''],
            terminalPassengerType: [''],
            hybridType: [''],
            backOffice: [''],
            globalName: [''],
            shopSize: new FormBuilder().group({
                totalCommercialSpace: [''],
                totalContractualSpace: ['']
            })
        });
        component.locationCharacteristicsSectionRef = {
            disableShopSizeFieldsIfNotApplicable: jest.fn().mockReturnValue(false)
        } as any;
        const isDisabled = component.isFieldDisabled(totalCommercialSpaceField);
        expect(isDisabled).toEqual(false);
    });

    it('isFieldDisabled should return disable as true, if isShopSizeDisabled', () => {
        const shopSize: LocationAddEditFormField = LOCATION_CHARACTERISTICS_SECTION.fields.find(f => f.field === 'shopSize');
        const totalCommercialSpaceField: LocationAddEditFormField = shopSize.subFields.find(f => f.field === 'totalCommercialSpace');
        component.addEditForm = new FormBuilder().group({
            businessTypeLvl2: [''],
            terminalPassengerType: [''],
            hybridType: [''],
            backOffice: [''],
            globalName: [''],
            shopSize: new FormBuilder().group({
                totalCommercialSpace: [''],
                totalContractualSpace: ['']
            })
        });
        const totalCommercialSpaceCtrl = component.addEditForm.controls['shopSize']['controls']['totalCommercialSpace'];
        totalCommercialSpaceCtrl.disable();
        component.locationCharacteristicsSectionRef = {
            disableShopSizeFieldsIfNotApplicable: jest.fn().mockReturnValue(true)
        } as any;
        const isDisabled = component.isFieldDisabled(totalCommercialSpaceField);
        expect(isDisabled).toEqual(true);
    });

    it('should build global name with configured prefix and suffix', () => {
        component['globalNamePrefix'] = 'CUSTOM_PREFIX';
        component['globalNameSuffix'] = 'CUSTOM_SUFFIX';
        component['addEditForm'] = new FormBuilder().group({
            globalName: ['name']
        });

        const result = (component as any).getGlobalNameWithPrefixAndSuffix();

        expect(result).toBe('CUSTOM_PREFIX name CUSTOM_SUFFIX');
    });

    it('should return true only when branch is selected, backOffice is not selected, and no backOffices exist', () => {
        component['addEditForm'] = new FormBuilder().group({
            branch: ['branch-1'],
            backOffice: [null]
        });
        component['locationManagementFormDataService'] = <any>{ backOffices: [] };
        expect(component['selectedBranchHasNoBackOffices']()).toBe(true);
        component['addEditForm'].removeControl('branch');
        expect(component['selectedBranchHasNoBackOffices']()).toBe(false);
        component['addEditForm'].addControl('branch', new FormBuilder().control(null));
        expect(component['selectedBranchHasNoBackOffices']()).toBe(false);
        component['addEditForm'].get('branch').setValue('branch-1');
        component['addEditForm'].get('backOffice').setValue('backOffice-1');
        expect(component['selectedBranchHasNoBackOffices']()).toBe(false);
        component['addEditForm'].get('backOffice').setValue(null);
        component['locationManagementFormDataService'].backOffices = ['office-1'] as any;
        expect(component['selectedBranchHasNoBackOffices']()).toBe(false);
    });

    it('should trim whitespace from localStoreName, handle null and empty string correctly', () => {
        component['addEditForm'] = new FormBuilder().group({
            localStoreName: ['   store name   ']
        });
        component['trimLocalName']();
        expect(component['addEditForm'].get('localStoreName').value).toBe('store name');
        component['addEditForm'].get('localStoreName').setValue('');
        component['trimLocalName']();
        expect(component['addEditForm'].get('localStoreName').value).toBe('');
        component['addEditForm'].get('localStoreName').setValue(null);
        component['trimLocalName']();
        expect(component['addEditForm'].get('localStoreName').value).toBe('');
    });

    it('should return correct boolean based on field conditions', () => {
        const mockFieldLocationStatus = { field: LOCATION_STATUS_FIELD } as any;
        const mockFieldOther = { field: 'shopType' } as any;
        const hasValueSpy = jest.spyOn(component.helperService, 'fieldHasValue');
        const isDisabledSpy = jest.spyOn(component, 'isFieldDisabled');
        hasValueSpy.mockReturnValue(true);
        isDisabledSpy.mockReturnValue(false);
        component.store.setRequestData({ alreadyInSubmitStatus: false });
        let result = component.isDropdownCloseButtonDisplayed(mockFieldLocationStatus);
        expect(result).toBe(true);
        component.store.updateRequestData({ alreadyInSubmitStatus: true });
        result = component.isDropdownCloseButtonDisplayed(mockFieldLocationStatus);
        expect(result).toBe(true);
        component.store.updateRequestData({ alreadyInSubmitStatus: false });
        result = component.isDropdownCloseButtonDisplayed(mockFieldOther);
        expect(result).toBe(true);
        isDisabledSpy.mockReturnValue(true);
        result = component.isDropdownCloseButtonDisplayed(mockFieldOther);
        expect(result).toBe(false);
    });
});
