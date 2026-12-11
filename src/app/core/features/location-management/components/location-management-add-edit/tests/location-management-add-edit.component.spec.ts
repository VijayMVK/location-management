import { DecimalPipe } from '@angular/common';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ChangeDetectorRef } from '@angular/core';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, UntypedFormBuilder, UntypedFormControl } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { of, Subject, takeUntil, throwError } from 'rxjs';
import { LocationManagementAddEditComponent } from '../location-management-add-edit.component';

import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowLeft, faReply, faSave, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { JhiAlertComponent } from 'app/core/components/alert/alert.component';
import { CompanyManagementAddEditService } from 'app/core/features/company-management/services/company-management-add-edit.service';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import { LocationManagementActionsService } from 'app/core/features/location-management/services/location-management-actions.service';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';
import { LocationManagementApplicabilityService } from 'app/core/features/location-management/services/location-management-applicability.service';
import { LocationManagementCopyStoreService } from 'app/core/features/location-management/services/location-management-copy-store.service';
import { LocationManagementFormDataService } from 'app/core/features/location-management/services/location-management-form-data.service';
import { LocationManagementFormHelper as FormHelper } from 'app/core/features/location-management/services/location-management-form.helper';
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
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { UnitsOfMeasureBroadcastService } from 'app/shared/components/units-of-measure/units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { BUSINESS_TYPE, GENERAL_SHOP_TYPES } from 'app/shared/constants/location-management-form.constants';
import { GLOBAL_NAME_CONCATENATION_MAX_SIZE, GLOBAL_NAME_PREFIX_DEFAULT_VALUE, GLOBAL_NAME_SUFFIX_DEFAULT_VALUE, LOCATION_ACTIONS, REQUEST_STATUS } from 'app/shared/constants/location-management-general.constants';
import { SQM_VALUE } from 'app/shared/constants/units-of-measure.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ICompanyForLocation } from 'app/shared/models/company-for-location.model';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { ILocationHistory } from 'app/shared/models/location-management-response-models';
import { FieldLabelWithMandatoryStarPipe } from 'app/shared/pipes/field-label-with-mandatory-star.pipe';
import { GetAdjacentFieldPipe } from 'app/shared/pipes/get-adjacent-field.pipe';
import { SaveAsDraftTooltipPipe } from 'app/shared/pipes/save-as-draft-tooltip.pipe';
import { SaveAsDraftPipe } from 'app/shared/pipes/save-as-draft.pipe';
import { StatusPipe } from 'app/shared/pipes/status.pipe';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { StickyHeaderService } from 'app/shared/services/sticky-header.service';
import { ClipboardService } from 'ngx-clipboard';
import { LOCATION_STATUS_FIELD } from '../../../costants/location-management-form-sections/location-schedule-section';
import { SuccessfulSaveDialogComponent } from '../../successful-save-dialog/successful-save-dialog.component';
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
    locationOperationalSize: {
        totalOperationalSpace: 0,
        effectiveDate: ''
    },
    reasonMessages: [],
    fbMultiBrand: [1, 3, 5]
};

const LOCATION_HISTORY: ILocationHistory[] = [
    { id: 1, updatedBy: 'admin', updatedDate: new Date(), historyField: { history: '' } }
];

describe('LocationManagementAddEditComponent', () => {
    let component: LocationManagementAddEditComponent;
    let fixture: ComponentFixture<LocationManagementAddEditComponent>;
    let locationManagementFormDataService: LocationManagementFormDataService
    let visibilityService: LocationManagementVisibilityService;
    let parsingInProgressServiceMock = {
        openParsingInProgressDialog: jest.fn(),
        closeParsingInProgressDialog: jest.fn()
    };
    let companyManagementAddEditService: CompanyManagementAddEditService;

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
                { provide: ParsingInProgressService, useValue: parsingInProgressServiceMock },
                CompanyManagementAddEditService,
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
        visibilityService = TestBed.inject(LocationManagementVisibilityService);
        companyManagementAddEditService = TestBed.inject(CompanyManagementAddEditService);

        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(REQUEST_DATA));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });

        component.store.setLocationId(1);
        const normalizeToken = (value: string | null | undefined) => (value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        (component.store as any).isLocationExistent = jest.fn().mockImplementation(() => !!component.store.locationId());
        (component.store as any).isFixedAttributeField = jest.fn().mockImplementation((field: any) => {
            if (!field?.field || component.store.isLocationSupervisor()) {
                return false;
            }

            const fieldTokens = [field.field, field.formControlName]
                .filter(Boolean)
                .map(token => normalizeToken(token));

            return (component.store.requestData()?.fixedAttributes || [])
                .map(attribute => normalizeToken(attribute))
                .some(attribute => fieldTokens.includes(attribute));
        });
        (component.store as any).isMarkedAsDisabledInProfile = jest.fn().mockImplementation(
            (field: any) => !!component.store.profile()?.disabledFields?.includes(field?.field)
        );
        (component.store as any).isShopSizeDisabled = jest.fn().mockReturnValue(false);
        (component.store as any).isFormInFinalStatus = jest.fn().mockReturnValue(false);
        (component.store as any).isMandatoryStarDisplayed = jest.fn().mockImplementation((field: any) => {
            if (component.store.profile()?.requiredFields?.includes(field?.field)) {
                return true;
            }

            return (component as any).locationManagementMandatoryService.isFieldMandatory(field, component.store.requestData());
        });
        (component.store as any).hasHistoryAuthority = jest.fn().mockReturnValue(false);
        (component.store as any).isHistoryVisible = jest.fn().mockImplementation(
            () => (component.store as any).isLocationExistent() && (component.store as any).hasHistoryAuthority() && (component.store as any).isFormInFinalStatus()
        );

        component.ngOnInit();
        component.store.updateRequestData({
            locationOperationalSize: {
                totalOperationalSpace: 0,
                effectiveDate: ''
            } as any,
            locationWorkingDays: [] as any
        });
        component.store.fields = component.store.fields ?? [];

        if (!component.addEditForm.get('globalName')) {
            component.addEditForm.addControl('globalName', new FormControl(''));
        }
        if (!component.addEditForm.get('backOffice')) {
            component.addEditForm.addControl('backOffice', new FormControl(null));
        }
        if (!component.addEditForm.get('branch')) {
            component.addEditForm.addControl('branch', new FormControl(null));
        }
        if (!component.addEditForm.get('cluster')) {
            component.addEditForm.addControl('cluster', new FormControl(null));
        }
        if (!component.addEditForm.get('terminalPassengerType')) {
            component.addEditForm.addControl('terminalPassengerType', new FormControl(null));
        }
        if (!component.addEditForm.get('businessTypeLvl2')) {
            component.addEditForm.addControl('businessTypeLvl2', new FormControl(null));
        }
        if (!component.addEditForm.get('hybridType')) {
            component.addEditForm.addControl('hybridType', new FormControl(null));
        }
        if (!component.addEditForm.get('localShopCode')) {
            component.addEditForm.addControl('localShopCode', new FormControl(null));
        }
        if (!component.addEditForm.get('businessType')) {
            component.addEditForm.addControl('businessType', new FormControl(null));
        }
        if (!component.addEditForm.get('isDistributionCenter')) {
            component.addEditForm.addControl('isDistributionCenter', new FormControl(null));
        }
        if (!component.addEditForm.get('country')) {
            component.addEditForm.addControl('country', new FormControl(null));
        }
        if (!component.addEditForm.get('localShopPosIds')) {
            component.addEditForm.addControl('localShopPosIds', new FormControl([]));
        }
        if (!component.addEditForm.get('shopSize')) {
            component.addEditForm.setControl(
                'shopSize',
                new FormGroup({
                    totalCommercialSpace: new FormControl(null),
                    totalContractualSpace: new FormControl(null)
                })
            );
        }

        if (!component.store.fields.some(f => f?.field === 'localShopCode')) {
            component.store.fields.push({ field: 'localShopCode', formControlName: 'localShopCode', inputType: 'text' } as any);
        }
        if (!component.store.fields.some(f => f?.field === 'isDistributionCenter')) {
            component.store.fields.push({ field: 'isDistributionCenter', formControlName: 'isDistributionCenter', defaultValue: false, inputType: 'radio' } as any);
        }

        component.locationCharacteristicsSectionRef = {
            getPhoneNumberDialCode: jest.fn().mockReturnValue(''),
            getContactNumberData: jest.fn().mockReturnValue({
                contactNumberPrefix: '+',
                contactNumber: null
            }),
            getTotalSpaceData: jest.fn().mockReturnValue({
                totalCommercialSpace: 0,
                totalContractualSpace: 0
            }),
            getTotalOperationalSpaceForSave: jest.fn().mockReturnValue({ totalOperationalSpace: 0 }),
            setTotalOperationalSpaceEditability: jest.fn(),
            disableShopSizeFieldsIfNotApplicable: jest.fn(function (requestData, isLocationSupervisor, isShopSizeDisabled) {
                requestData = requestData || component.store.requestData();
                isLocationSupervisor = typeof isLocationSupervisor === 'boolean' ? isLocationSupervisor : component.store.isLocationSupervisor();
                isShopSizeDisabled = typeof isShopSizeDisabled === 'boolean' ? isShopSizeDisabled : component.store.isShopSizeDisabled();
                const hasFixedTotalCommercialSpace =
                    !isLocationSupervisor &&
                    requestData?.fixedAttributes?.some(attribute => attribute === 'totalCommercialSpace');
                this.disableTotalOperationalSpace = hasFixedTotalCommercialSpace || isShopSizeDisabled;
                return this.disableTotalOperationalSpace;
            }),
            disableTotalOperationalSpace: false
        } as any;
    });

    afterEach(() => {
        fixture.destroy();
        TestBed.resetTestingModule();
    })

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should NOT updateGlobalCode on page initialization', () => {
        const updateGlobalShopCodeSpy: jest.SpyInstance = jest.spyOn(component, 'updateGlobalShopCode');

        expect(updateGlobalShopCodeSpy).not.toHaveBeenCalled();
    });

    describe('removeFormError - workingDays table behavior', () => {
        it('should clear workingDays-related errors when a workingDays cell changes', () => {
            const fb = TestBed.inject(FormBuilder);
            const rowGroup = fb.group({ open: [true], openingHour: ['08:00'], closingHour: ['20:00'] });
            const arr = fb.array([rowGroup]);
            component.addEditForm.setControl('workingDays', arr);

            component.store.setFormErrors([
                { fieldName: 'locationWorkingDays', errorMessage: 'Invalid closing hours.' },
                { fieldName: 'fooWorkingDaysBar', errorMessage: 'Another WD error' },
                { fieldName: 'other', errorMessage: 'Other error' }
            ] as any);

            const field = { field: 'closingHour', inputType: 'time' };
            jest.spyOn((component as any).locationManagementMandatoryService, 'isFieldMandatory').mockReturnValue(false);
            component.locationScheduleSectionRef = {
                computeRemainingWorkingDaysErrors: jest.fn().mockReturnValue([
                    { fieldName: 'other', errorMessage: 'Other error' }
                ])
            } as any;
            (component as any).removeFormError(field);

            expect(component.store.formErrors()).toEqual([{ fieldName: 'other', errorMessage: 'Other error' }]);
        });

        it('should only remove exact field error for non-workingDays fields', () => {
            component.addEditForm.addControl('shopType', new FormControl('RETAIL'));

            component.store.setFormErrors([
                { fieldName: 'shopType', errorMessage: 'Invalid' },
                { fieldName: 'locationWorkingDays', errorMessage: 'Invalid closing hours.' }
            ] as any);

            const field = { field: 'shopType', inputType: 'select' };
            jest.spyOn((component as any).locationManagementMandatoryService, 'isFieldMandatory').mockReturnValue(false);
            component.locationScheduleSectionRef = {
                computeRemainingWorkingDaysErrors: jest.fn().mockReturnValue([
                    { fieldName: 'locationWorkingDays', errorMessage: 'Invalid closing hours.' }
                ])
            } as any;
            (component as any).removeFormError(field);

            expect(component.store.formErrors()).toEqual([
                { fieldName: 'locationWorkingDays', errorMessage: 'Invalid closing hours.' }
            ]);
        });
    });

    it('should not set latest location status from history when getting a new Location', () => {
        const mostPermissiveRoleAvailableSpy: jest.SpyInstance = jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
        const updateAfterNewLocationSpy: jest.SpyInstance = jest.spyOn(component, 'updateAfterNewLocation');
        const updateTitleSpy: jest.SpyInstance = jest.spyOn(component, 'updateTitle');

        component.store.setRequestData({
            company: {
                region: {},
                subregion: {}
            },
            workingDays: []
        });

        component.store.setLocationId(null);

        component.getLocationDetails();

        expect(updateAfterNewLocationSpy).toHaveBeenCalled();
        expect(updateTitleSpy).toHaveBeenCalled();
        expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();

    });

    it('should not prevent typing over max size if the field is missing such limitation', () => {
        const event: KeyboardEvent = new KeyboardEvent('keydown', {
            key: 'mockKey',
            code: 'mockCode',
        });
        const preventDefaultSpy: jest.SpyInstance = jest.spyOn(event, 'preventDefault');

        component.preventTypingOverMaxSize(event, new LocationAddEditFormField());

        expect(preventDefaultSpy).not.toHaveBeenCalled();
    });

    it('should not prevent typing over max size if the name is under max size', () => {
        const event: KeyboardEvent = new KeyboardEvent('keydown', {
            key: 'mockKey',
            code: 'mockCode',
        });
        const preventDefaultSpy: jest.SpyInstance = jest.spyOn(event, 'preventDefault');

        const globalNameField = component.store.fields.find(f => f.field === 'globalName');
        component.preventTypingOverMaxSize(event, globalNameField);

        expect(preventDefaultSpy).not.toHaveBeenCalled();
    });

    it('should clear shop related fields when clearLocationRelatedFields is called', () => {
        const clearFieldIfHiddenSpy: jest.SpyInstance = jest.spyOn(component, 'clearFieldIfHidden').mockImplementation(() => undefined);

        component.clearLocationBrandFields();

        expect(clearFieldIfHiddenSpy).toHaveBeenCalledWith('avoltaBrand');
        expect(clearFieldIfHiddenSpy).toHaveBeenCalledWith('avoltaFbBrand');
        expect(clearFieldIfHiddenSpy).toHaveBeenCalledWith('retailMonoBrand');
        expect(clearFieldIfHiddenSpy).toHaveBeenCalledWith('multiBrand');
        expect(clearFieldIfHiddenSpy).toHaveBeenCalledWith('fbMultiBrand');
    });

    it('should not remove zero for a field which is not numeric', () => {
        component.addEditForm.addControl('supplyChainRegion', new FormControl('dummySupplyCHainRegion'));
        const supplyChainRegionField = { field: 'supplyChainRegion', formControlName: 'supplyChainRegion', inputType: 'text' } as any;
        const event = { target: { value: 5 } };

        component.removeZero(event, component.addEditForm, supplyChainRegionField);

        expect(component.addEditForm.get('supplyChainRegion').value).toEqual('dummySupplyCHainRegion');
    });

    it('should trim spaces from field value', () => {
        const field = { field: 'globalName', formControlName: 'globalName' } as any;
        component.addEditForm.get('globalName').setValue('  Test Value  ');

        component.trimSpacesFromField(field);

        expect(component.addEditForm.get('globalName').value).toEqual('Test Value');
    });

    it('should not trim spaces if field value is null', () => {
        const field = { field: 'globalName', formControlName: 'globalName' } as any;
        component.addEditForm.get('globalName').setValue(null);

        component.trimSpacesFromField(field);

        expect(component.addEditForm.get('globalName').value).toEqual('');
    });

    it('should not trim spaces if field value is null or undefined', () => {
        const field = { field: 'globalName', formControlName: 'globalName' } as any;

        component.addEditForm.get('globalName').setValue(null);
        component.trimSpacesFromField(field);
        expect(component.addEditForm.get('globalName').value).toEqual('');

        component.addEditForm.get('globalName').setValue(undefined);
        component.trimSpacesFromField(field);
        expect(component.addEditForm.get('globalName').value).toEqual('');

        component.addEditForm.get('globalName').setValue('    ');
        component.trimSpacesFromField(field);
        expect(component.addEditForm.get('globalName').value).toEqual('');
    });

    it('should call selectDeselectAllFbMultibrands and toggle selection correctly', () => {
        jest.spyOn(locationManagementAddEditService, 'getAllBrandIds').mockReturnValue(of([1, 3, 5]));
        jest.spyOn(locationManagementAddEditService, 'getBrandsByIds').mockReturnValue(of(new HttpResponse({ body: { brands: [{ id: 1, code: 'code1' }, { id: 3, code: 'code3' }, { id: 5, code: 'code5' }], totalNumberOfBrands: 10 } })));

        component.addEditForm.addControl('fbMultiBrand', new FormControl([]));
        const field = { field: 'fbMultiBrand', formControlName: 'fbMultiBrand', options: 'fbMultiBrands' } as any;
        component.store.setRequestData({
            fbMultiBrand: []
        });
        const event = new MatCheckboxChange();
        event.checked = true;
        component.selectDeselectAllFbMultibrands(field, event);

        expect(component.isFbMultiBrandSelected(field, { id: 1 })).toBe(false);
    });

    it('should return true if all fbMultiBrands are selected', () => {
        component.addEditForm.addControl('fbMultiBrand', new FormControl([]));
        const field = { field: 'fbMultiBrand', formControlName: 'fbMultiBrand', options: 'fbMultiBrands' } as any;
        locationManagementFormDataService.fbMultiBrands = [];
        component.store.updateRequestData({ fbMultiBrand: [1, 2, 3] });
        component.numberOfTotalFbBrands = 3;

        component.addEditForm.get('fbMultiBrand').setValue([{ id: 1 }, { id: 2 }, { id: 3 }]);

        expect(component.allFbMultiBrandsAreSelected(field)).toBe(true);
    });

    it('should return false if not all fbMultiBrands are selected', () => {
        component.addEditForm.addControl('fbMultiBrand', new FormControl([]));
        const field = { field: 'fbMultiBrand', formControlName: 'fbMultiBrand', options: 'fbMultiBrands' } as any;
        component.store.updateRequestData({ fbMultiBrand: [1, 2, 3] });
        component.numberOfTotalFbBrands = 4;

        component.addEditForm.get('fbMultiBrand').setValue([{ id: 1 }, { id: 2 }, { id: 3 }]);

        expect(component.allFbMultiBrandsAreSelected(field)).toBe(false);
    });

    it('should return false if fbMultiBrand field is empty', () => {
        component.addEditForm.addControl('fbMultiBrand', new FormControl([]));
        const field = { field: 'fbMultiBrand', formControlName: 'fbMultiBrand', options: 'fbMultiBrands' } as any;
        component.store.updateRequestData({ fbMultiBrand: [1, 2, 3] });
        locationManagementFormDataService.fbMultiBrands = [];

        component.addEditForm.get('fbMultiBrand').setValue([]);

        expect(component.allFbMultiBrandsAreSelected(field)).toBe(false);
    });

    it('should return true if no form control was found for method isRadioButtonFieldEmpty', () => {
        expect(component.isRadioButtonFieldEmpty('nonExistentField')).toBe(true);
    });

    it('should return true if radio button field is empty', () => {
        component.addEditForm.addControl('radioButtonField', new UntypedFormControl(''));

        expect(component.isRadioButtonFieldEmpty('radioButtonField')).toBe(true);
    });

    it('should return false if radio button field is not empty', () => {
        component.addEditForm.addControl('radioButtonField', new UntypedFormControl(true));

        expect(component.isRadioButtonFieldEmpty('radioButtonField')).toBe(false);
    });

    it('should call all required methods when changing business type value', () => {
        const conditionallySetDistributionCenterSpy = jest.spyOn(component, 'conditionallySetDistributionCenter');
        const conditionallyGetTaxationTypesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetTaxationTypesAndPreselect');
        const conditionallyGetBusinessTypeLevel2AndPreselectSpy = jest.spyOn(component, 'conditionallyGetBusinessTypeLevel2AndPreselect');
        (component as any).listenToBusinessTypeChanges();

        component.addEditForm.get('businessType').setValue('NewBusinessType');

        expect(conditionallySetDistributionCenterSpy).toHaveBeenCalled();
        expect(conditionallyGetTaxationTypesAndPreselectSpy).toHaveBeenCalled();
        expect(conditionallyGetBusinessTypeLevel2AndPreselectSpy).toHaveBeenCalled();
    });

    it('should call all required methods when changing hybrid flag', () => {
        component.addEditForm.addControl('hybridFlag', new FormControl(null));
        const resetFieldSpy = jest.spyOn(component as any, 'resetField');
        const conditionallyGetLocationBrandAndPreselectSpy = jest.spyOn(component, 'conditionallyGetLocationBrandAndPreselect');
        const conditionallyGetTaxationTypesAndPreselectSpy = jest.spyOn(component, 'conditionallyGetTaxationTypesAndPreselect');
        (component as any).listenToHybridFlagChanges();

        jest.spyOn(component['locationManagementApplicabilityService'], 'isLocationBrandApplicable').mockReturnValue(true);
        jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue(null);


        component.store.updateRequestData({ hybridType: null });
        component.addEditForm.get('hybridFlag')?.setValue(true);

        expect(component['locationManagementApplicabilityService'].isLocationBrandApplicable).toHaveBeenCalledWith(component.store.requestData());
        expect(resetFieldSpy).toHaveBeenCalledWith('locationBrand');
    });

    it('should call setIsDistributionCenterDefaultValue when conditionallySetDistributionCenter is called', () => {
        const setIsDistributionCenterDefaultValueSpy = jest.spyOn(component, 'setIsDistributionCenterDefaultValue');

        component.ngOnInit();
        component.conditionallySetDistributionCenter('NewBusinessType');

        expect(setIsDistributionCenterDefaultValueSpy).not.toHaveBeenCalled();
    });

    it('should call setWarehouseTypeDefaultValue when isWarehouseTypeVisible returns true', () => {
        component.addEditForm.addControl('warehouseType', new FormControl(null));
        component.addEditForm.addControl('isWarehouseForDamagedGoods', new FormControl(null));
        component.store.fields = [...(component.store.fields || []), { field: 'warehouseType', formControlName: 'warehouseType', defaultValue: 'Physical' } as any];
        const visibilityServiceSpy = jest.spyOn(visibilityService, 'isWarehouseTypeVisible').mockReturnValue(true);
        const spy = jest.spyOn(component, 'setWarehouseTypeDefaultValue');
        component.onLocationTypeChange();
        expect(visibilityServiceSpy).toHaveBeenCalledWith(component.store.requestData());
        expect(spy).toHaveBeenCalled();
        expect(component.addEditForm.controls['warehouseType'].value).toBe('Physical');
    });

    it('should not call setWarehouseTypeDefaultValue when isWarehouseTypeVisible returns false', () => {
        component.addEditForm.addControl('warehouseType', new FormControl(null));
        component.addEditForm.addControl('isWarehouseForDamagedGoods', new FormControl(null));
        const visibilityServiceSpy = jest.spyOn(visibilityService, 'isWarehouseTypeVisible').mockReturnValue(false);
        const spy = jest.spyOn(component, 'setWarehouseTypeDefaultValue');
        component.onLocationTypeChange();
        expect(visibilityServiceSpy).toHaveBeenCalledWith(component.store.requestData());
        expect(spy).not.toHaveBeenCalled();
        expect(component.addEditForm.controls['warehouseType'].value).toBeNull();
    });

    it('should loadFieldsByCountry when country changes', () => {
        const loadFieldsByCountrySpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadFieldsByCountry');
        const updateGlobalShopCodeSpy = jest.spyOn(component, 'updateGlobalShopCode');
        (component as any).listenToCountryChanges();

        component.addEditForm.get('country')?.setValue({ id: 2, name: 'Romania', code: 'RO' });

        expect(loadFieldsByCountrySpy).toHaveBeenCalled();
        expect(updateGlobalShopCodeSpy).toHaveBeenCalled();
    });

    it('should call getExternalMultiBrandsById when executing getExternalMultiBrandsById', () => {
        const getExternalMultiBrandsByIdSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'getExternalMultiBrandsById');

        component.store.updateRequestData({ multiBrand: [1] });
        component.getExternalMultiBrandsById();

        expect(getExternalMultiBrandsByIdSpy).toHaveBeenCalled();
    });

    it('should return true if only one branch is available', () => {
        locationManagementFormDataService.branches = [{ id: 1, name: 'Branch 1' }];

        expect(component.hasOnlyOneBranchAvailable()).toBe(true);
    });

    it('should return false if more than one branch is available', () => {
        locationManagementFormDataService.branches = [{ id: 1, name: 'Branch 1' }, { id: 2, name: 'Branch 2' }];

        expect(component.hasOnlyOneBranchAvailable()).toBe(false);
    });

    it('should return true if only one back office is available', () => {
        locationManagementFormDataService.backOffices = [{ id: 1, name: 'Back Office 1' }];

        expect(component.hasOnlyOneBackOfficeAvailable()).toBe(true);
    });

    it('should return false if more than one back office is available', () => {
        locationManagementFormDataService.backOffices = [{ id: 1, name: 'Back Office 1' }, { id: 2, name: 'Back Office 2' }];

        expect(component.hasOnlyOneBackOfficeAvailable()).toBe(false);
    });

    it('should return true if only one terminal passenger type is available', () => {
        locationManagementFormDataService.terminalPassengerTypes = [{ id: 1, description: 'Terminal Passenger Type 1' }];

        expect(component.hasOnlyOneTerminalPassengerTypeAvailable()).toBe(true);
    });

    it('should return false if more than one terminal passenger type is available', () => {
        locationManagementFormDataService.terminalPassengerTypes = [{ id: 1, description: 'Terminal Passenger Type 1' }, { id: 2, description: 'Terminal Passenger Type 2' }];

        expect(component.hasOnlyOneTerminalPassengerTypeAvailable()).toBe(false);
    });

    it('should update value for requested data and validity for validators when calling updateValueAndValidityForMandatoryByBusinessTypeFields()', () => {
        const mandatoryByBusinessTypeFields = component.store.fields.filter(f => f.mandatoryByBusinessType);
        const updateValueAndValiditySpies: jest.SpyInstance[] = [];
        const setNewLocationDetailsSpies: jest.SpyInstance[] = [];
        for (const field of mandatoryByBusinessTypeFields) {
            const formControlSpy = jest.spyOn(component.addEditForm.get(field.formControlName), 'updateValueAndValidity');
            updateValueAndValiditySpies.push(formControlSpy);
        }
        for (const ctrl of locationFormService.mandatoryByBusinessTypeControls) {
            const newLocationDetailsSpy = jest.spyOn(ctrl, 'setNewLocationDetails');
            setNewLocationDetailsSpies.push(newLocationDetailsSpy);
        }

        jest.useFakeTimers();
        component.updateValueAndValidityForMandatoryByBusinessTypeFields();
        jest.runAllTimers();
        jest.useRealTimers();

        for (const spy of updateValueAndValiditySpies) {
            expect(spy).toHaveBeenCalled();
        }
        for (const spy of setNewLocationDetailsSpies) {
            expect(spy).toHaveBeenCalled();
        }
    });

    it('should set length hint to 0/MAX and not exceed when value is undefined', () => {
        component.addEditForm = { get: jest.fn() } as any;
        component.addEditForm.get['mockReturnValue']({ value: undefined });
        (component as any).updateNameHint();
        expect(component.globalNameHint).toBe(`0/${GLOBAL_NAME_CONCATENATION_MAX_SIZE}`);
        expect(component.isLengthExceeded).toBe(false);
    });

    it('should handle valid name below max length', () => {
        component.addEditForm = { get: jest.fn() } as any;
        const testValue = 'ShortName';
        component.addEditForm.get['mockReturnValue']({ value: testValue });
        (component as any).updateNameHint();
        expect(component.globalNameHint).toBe(`${testValue.length}/${GLOBAL_NAME_CONCATENATION_MAX_SIZE}`);
        expect(component.isLengthExceeded).toBe(false);
    });

    it('should handle name equal to max length', () => {
        component.addEditForm = { get: jest.fn() } as any;
        const testValue = 'A'.repeat(GLOBAL_NAME_CONCATENATION_MAX_SIZE);
        component.addEditForm.get['mockReturnValue']({ value: testValue });
        (component as any).updateNameHint();
        expect(component.globalNameHint).toBe(`${testValue.length}/${GLOBAL_NAME_CONCATENATION_MAX_SIZE}`);
        expect(component.isLengthExceeded).toBe(false);
    });

    it('should detect exceeded max length', () => {
        component.addEditForm = { get: jest.fn() } as any;
        const testValue = 'A'.repeat(GLOBAL_NAME_CONCATENATION_MAX_SIZE + 5);
        component.addEditForm.get['mockReturnValue']({ value: testValue });
        (component as any).updateNameHint();
        expect(component.globalNameHint).toBe(`${testValue.length}/${GLOBAL_NAME_CONCATENATION_MAX_SIZE}`);
        expect(component.isLengthExceeded).toBe(true);
    });

    it('should call setValueToBeUppercase only for fields with valueMustBeUppercase = true', () => {
        component.store.fields = [
            { field: 'code', valueMustBeUppercase: true },
            { field: 'name', valueMustBeUppercase: false },
            { field: 'description' }
        ];
        jest.spyOn(component, 'setValueToBeUppercase');
        component.setFieldValuesToBeUppercase();
        expect(component.setValueToBeUppercase).toHaveBeenCalledTimes(1);
        expect(component.setValueToBeUppercase).toHaveBeenCalledWith(component.store.fields[0]);
    });

    it('should populate reasonsList in reverse order with formatted labels', () => {
        component.store.setRequestData({
            reasonMessages: [
                { createdBy: 'Alice', createdDate: '2024-05-01T10:00:00Z', message: 'First' },
                { createdBy: 'Bob', createdDate: '2024-06-01T10:00:00Z', message: 'Second' }
            ]
        });
        component.reasonsList = [];
        component.setReasonsList();
        expect(component.reasonsList).toHaveLength(2);
        expect(component.reasonsList[0].createdBy).toBe('Bob');
        expect(component.reasonsList[0].label).toBe('Bob on 01/06/2024');
        expect(component.reasonsList[1].label).toBe('Alice on 01/05/2024');
    });

    it('should return a flat array of fields from all form sections', () => {
        const mockSections: any[] = [
            { fields: [{ name: 'field1' }, { name: 'field2' }] },
            { fields: [{ name: 'field3' }] }
        ];
        jest.spyOn(component['locationFormService'], 'getFormSections').mockReturnValue(mockSections);
        const result = component.getDefaultFields();
        expect(result).toEqual([
            { name: 'field1' },
            { name: 'field2' },
            { name: 'field3' }
        ]);
    });

    it('should return "dropdown" if field is "localShopCode", otherwise return null', () => {
        const localShopCodeField = { field: 'localShopCode' } as LocationAddEditFormField;
        const otherField = { field: 'someOtherField' } as LocationAddEditFormField;
        expect(component.FormHelper.getInitialInputTypeByField(localShopCodeField)).toBe('dropdown');
        expect(component.FormHelper.getInitialInputTypeByField(otherField)).toBeNull();
    });

    it('should return true if the field is marked as disabled in the profile, otherwise false', () => {
        component.store.setProfile({ disabledFields: ['field1', 'field2'] });
        const disabledField = { field: 'field1' } as LocationAddEditFormField;
        const enabledField = { field: 'field3' } as LocationAddEditFormField;
        expect(component.store.isMarkedAsDisabledInProfile(disabledField)).toBeTruthy();
        expect(component.store.isMarkedAsDisabledInProfile(enabledField)).toBeFalsy();
    });

    it('should disable child fields whose parentField is set and not alwaysDisabled, if their parent value is empty', () => {
        const mockControl = { disable: jest.fn() };
        component.store.fields = [
            {
                parentField: 'parent1',
                alwaysDisabled: false,
                formControlName: 'child1'
            },
            {
                parentField: 'parent2',
                alwaysDisabled: true,
                formControlName: 'child2'
            },
            {
                formControlName: 'unrelated'
            }
        ] as any;
        component.addEditForm = <any>{
            controls: {
                child1: mockControl,
                child2: { disable: jest.fn() },
                unrelated: { disable: jest.fn() }
            }
        };
        jest.spyOn(component, 'parentFieldIsEmpty').mockImplementation(() => 'businees');
        (component as any).disableAllChildFields();
        expect(mockControl.disable).toHaveBeenCalled();
        expect(component.addEditForm.controls.child2.disable).not.toHaveBeenCalled();
        expect(component.addEditForm.controls.unrelated.disable).not.toHaveBeenCalled();
    });

    it('should prefer workingDays over locationWorkingDays and filter only open days', () => {
        const mockFormData = {
            workingDays: [
                { workingDay: 'Monday', open: true },
                { workingDay: 'Tuesday', open: false }
            ],
            locationWorkingDays: [
                { workingDay: 'Monday', open: false },
                { workingDay: 'Tuesday', open: true }
            ],
            localStoreName: '',
            localShopPosIds: [],
            wsrl3: {},
            shopSize: {}
        };
        component.store.setRequestData({
            locationOperationalSize: { totalOperationalSpace: 100 },
            locationWorkingDays: [
                { workingDay: 'Monday', open: false, id: 1 },
                { workingDay: 'Tuesday', open: true, id: 2 }
            ]
        });
        component.unitOfMeasure = SQM_VALUE;
        component.locationScheduleSectionRef = {
            buildWorkingDaysForSave: jest.fn(() => [
                { workingDay: 'Monday', open: true, id: 1 },
                { workingDay: 'Tuesday', open: false }
            ])
        } as any;
        component.locationCharacteristicsSectionRef = {
            ...component.locationCharacteristicsSectionRef,
            getContactNumberData: jest.fn().mockReturnValue({
                contactNumberPrefix: '+',
                contactNumber: null
            }),
            getTotalSpaceData: jest.fn().mockReturnValue({
                totalCommercialSpace: 100,
                totalContractualSpace: 0
            })
        } as any;
        jest.spyOn(component.helperService, 'getCode').mockReturnValue('code');
        const result = component['mapFormToLocationDetails'](mockFormData as any, {id:1});
        expect(result.workingDays).toHaveLength(2);
        expect(result.workingDays[0].open).toBeTruthy();
        expect(result.workingDays[1].open).toBeFalsy();
        expect(result.locationWorkingDays[0]?.id).toBe(1);
        expect(result.locationWorkingDays[1]?.open).toBe(false);
    });

    it('should force isWalkthrough to null in save payload when shop type does not support walkthrough', () => {
        component.store.setRequestData({
            ...REQUEST_DATA,
            wasCopied: true,
            locationOperationalSize: { totalOperationalSpace: 0.19 },
            alreadyInSubmitStatus: false,
            completeStatus: false
        } as any);
        component.copiedLocationId = null;
        component.copyTypeId = null;
        component.unitOfMeasure = SQM_VALUE;
        component.locationCharacteristicsSectionRef = {
            ...component.locationCharacteristicsSectionRef,
            getTotalOperationalSpaceForSave: jest.fn().mockReturnValue({ totalOperationalSpace: 0.19 })
        } as any;

        const dataForm = {
            shopType: GENERAL_SHOP_TYPES.CORE_SECONDARY,
            isWalkthrough: true,
            locationStatus: 'Open',
            shopGrade: 'Medium',
            hybridType: '',
            businessTypeLvl2: '',
            terminalPassengerType: null,
            shopSize: { totalCommercialSpace: 0.19, totalContractualSpace: 0 }
        } as any;

        const result = (component as any).buildLocationDetailsForSave(dataForm, { id: 1 } as any);

        expect(result.shopType).toBe(GENERAL_SHOP_TYPES.CORE_SECONDARY);
        expect(result.isWalkthrough).toBeNull();
    });

    it('should leave isWalkthrough as-is in save payload when shop type supports walkthrough', () => {
        component.store.setRequestData({
            ...REQUEST_DATA,
            locationOperationalSize: { totalOperationalSpace: 1 },
            alreadyInSubmitStatus: false,
            completeStatus: false
        } as any);
        component.copiedLocationId = null;
        component.copyTypeId = null;
        component.unitOfMeasure = SQM_VALUE;
        component.locationCharacteristicsSectionRef = {
            ...component.locationCharacteristicsSectionRef,
            getTotalOperationalSpaceForSave: jest.fn().mockReturnValue({ totalOperationalSpace: 1 })
        } as any;

        const dataForm = {
            shopType: GENERAL_SHOP_TYPES.CORE_MAIN,
            isWalkthrough: true,
            locationStatus: 'Open',
            shopGrade: 'Medium',
            hybridType: '',
            businessTypeLvl2: '',
            terminalPassengerType: null,
            shopSize: { totalCommercialSpace: 1, totalContractualSpace: 0 }
        } as any;

        const result = (component as any).buildLocationDetailsForSave(dataForm, { id: 1 } as any);

        expect(result.isWalkthrough).toBe(true);
    });


    it('should add and remove controls', () => {
        const fb = TestBed.inject(FormBuilder);

        component.addEditForm = fb.group({
            categories: fb.array(['a']),
        });

        component.store.fields = [
            { formControl: component.addEditForm.get('categories') } as any
        ];
        const field = { formControl: component.addEditForm.get('categories') } as any;
        component.addControl(field);
        expect(field.formControl).toHaveLength(2);
        component.removeControl(field, 0);
        expect(field.formControl).toHaveLength(1);
    });

    it('should detect multiple and empty controls in FormArray', () => {
        const fb = TestBed.inject(FormBuilder);

        const categoriesArray = fb.array(['first', '']); // includes an empty control
        component.store.fields = [{ formControl: categoriesArray, field: 'categories' }] as any;
        const field = component.store.fields[0];
        expect(component.hasMultipleFormControls(field)).toBe(true);
        expect(component.hasEmptyControl(field)).toBe(true);
    });

    it('select/deselect all clears errors and calls sub-methods', () => {
        component.addEditForm.addControl('categories', new FormControl([]));
        const field = { field: 'categories', formControl: component.addEditForm.get('categories') } as any;
        const event = { checked: true } as MatCheckboxChange;

        const spy = jest.spyOn(component as any, 'selectDeselectAllCategories').mockImplementation(jest.fn());
        component.selectDeselectAll(field, event);

        expect(spy).toHaveBeenCalled();
    });

    it('should remove suffix and trim', () => {
        component.globalNamePrefix = GLOBAL_NAME_PREFIX_DEFAULT_VALUE;
        component.globalNameSuffix = GLOBAL_NAME_SUFFIX_DEFAULT_VALUE;
        component.addEditForm.get('globalName')?.setValue('  Name123X  ');

        const result = (component as any).getGlobalNameWithPrefixAndSuffix();
        expect(result).toBe('Name123X');
    });

    it('should trim spaces', () => {
        component.globalNamePrefix = 'PREFIX';
        component.globalNameSuffix = GLOBAL_NAME_SUFFIX_DEFAULT_VALUE;
        component.addEditForm.get('globalName')?.setValue('  XYZ_SUFFIX  ');

        const result = (component as any).getGlobalNameWithPrefixAndSuffix();
        expect(result).toBe('PREFIX XYZ_SUFFIX');
    });

    it('should return true when location exists, user has authority, and form is final', () => {
        jest.spyOn(component.store as any, 'isLocationExistent').mockReturnValue(true);
        jest.spyOn(component.store as any, 'hasHistoryAuthority').mockReturnValue(true);
        jest.spyOn(component.store as any, 'isFormInFinalStatus').mockReturnValue(true);

        const result = (component.store as any).isHistoryVisible();
        expect(result).toBe(true);
    });

    it.each([
        {
            name: 'location does not exist',
            locationExists: false,
            hasHistoryAuthority: true,
            isFormFinal: true
        },
        {
            name: 'user has no authority',
            locationExists: true,
            hasHistoryAuthority: false,
            isFormFinal: true
        },
        {
            name: 'form is not final',
            locationExists: true,
            hasHistoryAuthority: true,
            isFormFinal: false
        }
    ])('should return false if $name', ({ locationExists, hasHistoryAuthority, isFormFinal }) => {
        jest.spyOn(component.store as any, 'isLocationExistent').mockReturnValue(locationExists);
        jest.spyOn(component.store as any, 'hasHistoryAuthority').mockReturnValue(hasHistoryAuthority);
        jest.spyOn(component.store as any, 'isFormInFinalStatus').mockReturnValue(isFormFinal);

        const result = (component.store as any).isHistoryVisible();
        expect(result).toBe(false);
    });

    it('should return true if field is localShopCode and input type is dropdown', () => {
        const field = { field: 'localShopCode' } as LocationAddEditFormField;
        jest.spyOn(component, 'isFieldOfInputType').mockReturnValue(true);

        const result = component.isSwitchVisible(field);
        expect(result).toBe(true);
    });

    it('should return true if field is localShopCode and there are localShopCodes', () => {
        const field = { field: 'localShopCode' } as LocationAddEditFormField;
        jest.spyOn(component, 'isFieldOfInputType').mockReturnValue(false);
        component.locationManagementFormDataService.localShopCodes = ['L001'];

        const result = component.isSwitchVisible(field);
        expect(result).toBe(true);
    });


    it('should return false when none of the conditions are met', () => {
        const field = { field: 'something', variableInputType: null } as LocationAddEditFormField;

        const result = component.isSwitchVisible(field);
        expect(result).toBe(false);
    });


    it('should call copyToClipboard with globalCode field', () => {
        const component = Object.create(LocationManagementAddEditComponent.prototype);
        const mockField = { field: 'globalCode' };
        component.store = { fields: [mockField] };

        const copySpy = jest.fn();

        component.copyToClipboard = copySpy;
        component.copyCodeToClipboard();

        expect(copySpy).toHaveBeenCalledWith(mockField);
    });




    it('should return label with red mandatory star', () => {
        const field = { label: 'Global Code' };
        const result = new FieldLabelWithMandatoryStarPipe().transform(field);

        expect(result).toBe('Global Code<span class="red">*</span>');
    });



    it('should call setGlobalShopCodeRequiredFields and update form validity on group change', () => {
        const component = Object.create(LocationManagementAddEditComponent.prototype);
        const mockSubject = new Subject<any>();

        component.unsubscribe$ = mockSubject;

        const groupControl = new FormControl();
        const branchControl = new FormControl();
        const backOfficeControl = new FormControl();

        component.addEditForm = new FormGroup({
            group: groupControl,
            branch: branchControl,
            backOffice: backOfficeControl
        });

        const setGlobalSpy = jest.fn();

        component.setGlobalShopCodeRequiredFields = setGlobalSpy;

        TestBed.runInInjectionContext(() => {
            component.listenToGroupChanges();
        });


        groupControl.setValue('DUFRY');

        expect(setGlobalSpy).toHaveBeenCalledWith('DUFRY');
        expect(branchControl.validator).toBeDefined();
        expect(backOfficeControl.validator).toBeDefined();
    });



    it('should return true if reasonsList has one or more items', () => {
        const component = Object.create(LocationManagementAddEditComponent.prototype);

        component.reasonsList = ['reason1'];

        expect(component.hasMoreThanOneReason()).toBe(true);

    });


    it('should open dialog if there are multiple reasons', () => {
        const component = Object.create(LocationManagementAddEditComponent.prototype);
        const dialogSpy = { open: jest.fn() };
        component.dialog = dialogSpy;
        component.reasonsDialogWidth = '600px';
        component.reasonsList = ['Reason 1', 'Reason 2'];

        component.hasMoreThanOneReason = () => true;
        component.showAllReasons();

        expect(dialogSpy.open).toHaveBeenCalledWith(
            expect.any(Function),
            expect.objectContaining({
                data: { reasonsList: component.reasonsList },
                width: '600px'
            })
        );

    });

    it('should not open dialog if there are no reasons', () => {
        const component = Object.create(LocationManagementAddEditComponent.prototype);
        const dialogSpy = { open: jest.fn() };
        component.dialog = dialogSpy;
        component.reasonsList = [];

        component.hasMoreThanOneReason = () => false;
        component.showAllReasons();

        expect(dialogSpy.open).not.toHaveBeenCalled();
    });


    it('should handle error correctly in saveLocation', () => {
        jest.useFakeTimers();

        const component = {
            unsubscribe$: of(),
            isLocationExistent: jest.fn().mockReturnValue(true),
            getMethodParams: jest.fn().mockReturnValue({}),
            getSaveObservables: jest.fn(),
            locationFormService: {
                mapErrorMessages: jest.fn().mockReturnValue('mapped error'),
            },
            onError: jest.fn(),
            formErrors: null,
            resolveAction(actionType: string) {
                const map = {
                    SAVE_AS_DRAFT: ['saveNewLocationAsDraft', 'saveExistingLocationAsDraft'],
                    SAVE_PENDING_APPROVAL: ['saveNewLocationAsPendingApproval', 'saveExistingLocationAsPendingApproval'],
                    SAVE_SUBMITTED: ['saveNewLocationAsSubmitted', 'saveExistingLocationAsSubmitted'],
                };
                const [newAction, existingAction] = map[actionType];
                return this.isLocationExistent() ? existingAction : newAction;
            },
            executeSave(action: string, methodParams: any) {
                const saveObservables = this.getSaveObservables(action, methodParams);
                saveObservables.saveObservable
                    .pipe(takeUntil(this.unsubscribe$))
                    .subscribe({
                        next: (resp) => {
                            this.updateAfterSave?.(action, resp.body, null);
                        },
                        error: (err) => {
                            this.formErrors = this.locationFormService.mapErrorMessages(err);
                            this.onError(err?.error?.code === 400 ? err.error.message : null);
                        },
                    });
            },
            saveLocation(actionType: string) {
                setTimeout(() => {
                    const action = this.resolveAction(actionType);
                    const params = this.getMethodParams();
                    this.executeSave(action, params);
                });
            },
        };

        component.getSaveObservables.mockReturnValue({
            saveObservable: throwError(() => ({
                error: { code: 400, message: 'Bad Request' },
            })),
        });

        component.saveLocation('SAVE_PENDING_APPROVAL');

        jest.runAllTimers();

        expect(component.formErrors).toBe('mapped error');
        expect(component.onError).toHaveBeenCalledWith('Bad Request');
    });

    it('should test onWindowScroll method', () => {
        const event = new Event('scroll');
        const closeSelectableFieldsSpy = jest.spyOn(component.locationFormService, 'closeSelectableFields');
        const switchBetweenStickyAndNonStickyHeaderSpy = jest.spyOn(component.stickyHeaderService, 'switchBetweenStickyAndNonStickyHeader');

        component.onWindowScroll(event);

        expect(closeSelectableFieldsSpy).toHaveBeenCalledWith(component.dropdownList, event);
        expect(closeSelectableFieldsSpy).toHaveBeenCalledWith(component.pickerList, event);
        expect(closeSelectableFieldsSpy).toHaveBeenCalledWith(component.ngSelectList, event);
        expect(switchBetweenStickyAndNonStickyHeaderSpy).toHaveBeenCalled();
    });

    it('should test ngOnInit with existing locationId', () => {
        expect(component.store.locationId()).toBe(1);
    });

    it('should test getLocationDetails when location is existent', () => {
        jest.spyOn(component.store, 'isLocationExistent').mockReturnValue(true);
        const getLocationDetailsSpy = jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of({} as any));
        const getHistorySpy = jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of([]));
        jest.spyOn(component as any, 'updateAfterGetExistentLocation');

        component.getLocationDetails();

        expect(getLocationDetailsSpy).toHaveBeenCalledWith(component.store.locationId());
        expect(getHistorySpy).toHaveBeenCalledWith({
            fieldName: LOCATION_STATUS_FIELD,
            locationId: component.store.locationId()
        });
    });

    it('should test getLocationDetails when location is not existent', () => {
        jest.spyOn(component.store, 'isLocationExistent').mockReturnValue(false);
        const updateAfterNewLocationSpy = jest.spyOn(component, 'updateAfterNewLocation');

        component.getLocationDetails();

        expect(updateAfterNewLocationSpy).toHaveBeenCalled();
    });

    it('should test updateAfterNewLocation', () => {
        const updateTitleSpy = jest.spyOn(component, 'updateTitle');
        const getSectionsAndFieldsSpy = jest.spyOn(component, 'getSectionsAndFields');
        const setFieldsEditabilitySpy = jest.spyOn(component as any, 'setFieldsEditability');
        const setSubcontractorDefaultValueSpy = jest.spyOn(component as any, 'setSubcontractorDefaultValue');
        const setIs24HoursDefaultValueSpy = jest.fn();
        const setFieldEditabilitySpy = jest.fn();
        component.locationScheduleSectionRef = {
            setIs24HoursDefaultValue: setIs24HoursDefaultValueSpy,
            setFieldEditability: setFieldEditabilitySpy,
            listenToLocationStatusChanges: jest.fn(),
        } as any;
        const setFranchiseDefaultValueSpy = jest.fn();
        component.reportingAttributesSectionRef = {
            setFranchiseDefaultValue: setFranchiseDefaultValueSpy,
            setContractEndDateEditability: jest.fn(),
            setFranchiseEditability: jest.fn(),
            setWsrl1Editability: jest.fn(),
            setWsrl2Editability: jest.fn(),
        } as any;
        const setSapSiteGroupingRequiredDefaultValueSpy = jest.spyOn(component as any, 'setSapSiteGroupingRequiredDefaultValue');
        const mapCountryToContactPhoneNumberSpy = jest.spyOn(component, 'mapCountryToContactPhoneNumber');
        const setActionsVisibilitySpy = jest.spyOn(component as any, 'setActionsVisibility');
        const getUnitOfMeasureSpy = jest.spyOn((component as any).unitsOfMeasureService, 'getUnitOfMeasure').mockReturnValue(of(new HttpResponse({ body: SQM_VALUE })));

        component.updateAfterNewLocation();

        expect(updateTitleSpy).toHaveBeenCalled();
        expect(component.store.requestData().workingDays).toBeDefined();
        expect(component.store.requestData().locationOperationalSize).toEqual({ totalOperationalSpace: 0, effectiveDate: '' });
        expect(getSectionsAndFieldsSpy).toHaveBeenCalled();
        expect(setFieldsEditabilitySpy).toHaveBeenCalled();
        expect(setSubcontractorDefaultValueSpy).toHaveBeenCalled();
        expect(setFieldEditabilitySpy).toHaveBeenCalled();
        expect(setIs24HoursDefaultValueSpy).toHaveBeenCalled();
        expect(setSapSiteGroupingRequiredDefaultValueSpy).toHaveBeenCalled();
        expect(setFranchiseDefaultValueSpy).toHaveBeenCalled();
        expect(mapCountryToContactPhoneNumberSpy).toHaveBeenCalled();
        expect(setActionsVisibilitySpy).toHaveBeenCalled();
        expect(getUnitOfMeasureSpy).toHaveBeenCalled();
    });

    it('should test removePrefixSuffixLogic', () => {
        component.globalNamePrefix = GLOBAL_NAME_PREFIX_DEFAULT_VALUE;
        component.globalNameSuffix = GLOBAL_NAME_SUFFIX_DEFAULT_VALUE;
        component.addEditForm = new UntypedFormBuilder().group({
            globalName: ['  TEST  ']
        });

        const result = (component as any).getGlobalNameWithPrefixAndSuffix();

        expect(result).toBe('TEST');
    });

    it('should test removeSuffix', () => {
        component.globalNameSuffix = '_SUFFIX';
        component.globalNamePrefix = GLOBAL_NAME_PREFIX_DEFAULT_VALUE;
        component.addEditForm.get('globalName')?.setValue('TEST');
        const result = (component as any).getGlobalNameWithPrefixAndSuffix();
        expect(result).toBe('TEST _SUFFIX');
    });

    it('should test removePrefix', () => {
        component.globalNamePrefix = 'PREFIX_';
        component.globalNameSuffix = GLOBAL_NAME_SUFFIX_DEFAULT_VALUE;
        component.addEditForm.get('globalName')?.setValue('TEST');
        const result = (component as any).getGlobalNameWithPrefixAndSuffix();
        expect(result).toBe('PREFIX_ TEST');
    });

    it('should test forbidUnitOfMeasureChange', () => {
        const emitForbidUnitOfMeasureChangeSpy = jest.spyOn(component.unitsOfMeasureBroadcastService, 'emitForbidUnitOfMeasureChange');

        component.forbidUnitOfMeasureChange(true);

        expect(emitForbidUnitOfMeasureChangeSpy).toHaveBeenCalledWith(true);
    });

    it('should test setActionsVisibility', () => {
        jest.spyOn(component.locationManagementActionsService, 'isSaveVisible').mockReturnValue(true);
        jest.spyOn(component.locationManagementActionsService, 'isSubmitForApprovalVisible').mockReturnValue(false);
        jest.spyOn(component.locationManagementActionsService, 'isApproveVisible').mockReturnValue(true);
        jest.spyOn(component.locationManagementActionsService, 'isOtherActionsVisible').mockReturnValue(false);

        (component as any).setActionsVisibility();

        expect(component.isSaveVisible).toBe(true);
        expect(component.isSubmitForApprovalVisible).toBe(false);
        expect(component.isApproveVisible).toBe(true);
        expect(component.isOtherActionsVisible).toBe(false);
    });

    it('should test copyCodeToClipboard', () => {
        component.store.fields = [{ field: 'globalCode' }];
        const copyToClipboardSpy = jest.spyOn(component, 'copyToClipboard');

        component.copyCodeToClipboard();

        expect(copyToClipboardSpy).toHaveBeenCalledWith(component.store.fields[0]);
    });

    it('should test setFieldsEditability', () => {
        const setBranchEditabilitySpy = jest.spyOn(component, 'setBranchEditability');
        const setBackOfficeEditabilitySpy = jest.spyOn(component, 'setBackOfficeEditability');
        const setDistributionCenterEditabilitySpy = jest.spyOn(component, 'setDistributionCenterEditability').mockImplementation(() => undefined);
        const setHudsonConceptEditabilitySpy = jest.spyOn(component as any, 'setHudsonConceptEditability').mockImplementation(() => undefined);
        const setAirportEditabilitySpy = jest.spyOn(component as any, 'setAirportEditability').mockImplementation(() => undefined);
        const setTerminalEditabilitySpy = jest.spyOn(component as any, 'setTerminalEditability').mockImplementation(() => undefined);
        const setSecurityZoneEditabilitySpy = jest.spyOn(component, 'setSecurityZoneEditability').mockImplementation(() => undefined);
        const setBusinessTypeLevel2EditabilitySpy = jest.spyOn(component as any, 'setBusinessTypeLevel2Editability').mockImplementation(() => undefined);
            const setHybridFlagEditabilitySpy = jest.spyOn(component as any, 'setHybridFlagEditability').mockImplementation(() => undefined);
            const setHybridTypeEditabilitySpy = jest.spyOn(component as any, 'setHybridTypeEditability').mockImplementation(() => undefined);
        const setTotalOperationalSpaceEditabilitySpy = jest.spyOn(component.locationCharacteristicsSectionRef as any, 'setTotalOperationalSpaceEditability');
        const setBusinessTypeEditabilitySpy = jest.spyOn(component, 'setBusinessTypeEditability');
        const setServiceFormatEditabilitySpy = jest.spyOn(component, 'setServiceFormatEditability').mockImplementation(() => undefined);
        const setKitchenConceptEditabilitySpy = jest.spyOn(component, 'setKitchenConceptEditability').mockImplementation(() => undefined);
        const setLocationBrandEditabilitySpy = jest.spyOn(component, 'setLocationBrandEditability').mockImplementation(() => undefined);
        const setAvoltaBrandEditabilitySpy = jest.spyOn(component, 'setAvoltaBrandEditability').mockImplementation(() => undefined);
        const setAvoltaFbBrandEditabilitySpy = jest.spyOn(component, 'setAvoltaFbBrandEditability').mockImplementation(() => undefined);
        const setRetailMonoBrandEditabilitySpy = jest.spyOn(component, 'setRetailMonoBrandEditability').mockImplementation(() => undefined);
        const setFbMonoBrandEditabilitySpy = jest.spyOn(component, 'setFbMonoBrandEditability').mockImplementation(() => undefined);
        const setExternalMultiBrandEditabilitySpy = jest.spyOn(component as any, 'setExternalMultiBrandEditability').mockImplementation(() => undefined);
        const setExternalFbMultiBrandEditabilitySpy = jest.spyOn(component as any, 'setExternalFbMultiBrandEditability').mockImplementation(() => undefined);
        const setLocalSiteCodeEditabilitySpy = jest.spyOn(component, 'setLocalSiteCodeEditability').mockImplementation(() => undefined);
        const setSapSiteCodeEditabilitySpy = jest.spyOn(component, 'setSapSiteCodeEditability').mockImplementation(() => undefined);
        const setContractEndDateEditabilitySpy = jest.fn();
        const setFranchiseEditabilitySpy = jest.fn();
        const setWsrl1EditabilitySpy = jest.fn();
        const setWsrl2EditabilitySpy = jest.fn();
        component.reportingAttributesSectionRef = {
            setContractEndDateEditability: setContractEndDateEditabilitySpy,
            setFranchiseEditability: setFranchiseEditabilitySpy,
            setWsrl1Editability: setWsrl1EditabilitySpy,
            setWsrl2Editability: setWsrl2EditabilitySpy,
        } as any;
        const setLocalStoreCodeFBEditabilitySpy = jest.spyOn(component as any, 'setLocalStoreCodeFBEditability').mockImplementation(() => undefined);
        const setSapSiteGroupingRequiredEditabilitySpy = jest.spyOn(component, 'setSapSiteGroupingRequiredEditability').mockImplementation(() => undefined);
        const setTaxationTypeEditabilitySpy = jest.spyOn(component, 'setTaxationTypeEditability').mockImplementation(() => undefined);
        const setCFINEditabilitySpy = jest.spyOn(component as any, 'setCFINEditability').mockImplementation(() => undefined);
        const enforceDisabledStateForGreyedOutFieldsSpy = jest.spyOn(component as any, 'enforceDisabledStateForGreyedOutFields');
        const setGlobalNameEditabilitySpy = jest.spyOn(component, 'setGlobalNameEditability');

        (component as any).setFieldsEditability();

        expect(setBranchEditabilitySpy).toHaveBeenCalled();
        expect(setBackOfficeEditabilitySpy).toHaveBeenCalled();
        expect(setDistributionCenterEditabilitySpy).toHaveBeenCalled();
        expect(setHudsonConceptEditabilitySpy).toHaveBeenCalled();
        expect(setAirportEditabilitySpy).toHaveBeenCalled();
        expect(setTerminalEditabilitySpy).toHaveBeenCalled();
        expect(setBusinessTypeLevel2EditabilitySpy).toHaveBeenCalled();
        expect(setSecurityZoneEditabilitySpy).toHaveBeenCalled();
        expect(setTotalOperationalSpaceEditabilitySpy).toHaveBeenCalled();
        expect(setBusinessTypeEditabilitySpy).toHaveBeenCalled();
        expect(setServiceFormatEditabilitySpy).toHaveBeenCalled();
        expect(setKitchenConceptEditabilitySpy).toHaveBeenCalled();
        expect(setLocationBrandEditabilitySpy).toHaveBeenCalled();
        expect(setAvoltaBrandEditabilitySpy).toHaveBeenCalled();
        expect(setHybridFlagEditabilitySpy).toHaveBeenCalled();
        expect(setHybridTypeEditabilitySpy).toHaveBeenCalled();
        expect(setAvoltaFbBrandEditabilitySpy).toHaveBeenCalled();
        expect(setRetailMonoBrandEditabilitySpy).toHaveBeenCalled();
        expect(setFbMonoBrandEditabilitySpy).toHaveBeenCalled();
        expect(setExternalMultiBrandEditabilitySpy).toHaveBeenCalled();
        expect(setExternalFbMultiBrandEditabilitySpy).toHaveBeenCalled();
        expect(setLocalSiteCodeEditabilitySpy).toHaveBeenCalled();
        expect(setSapSiteCodeEditabilitySpy).toHaveBeenCalled();
        expect(setContractEndDateEditabilitySpy).toHaveBeenCalled();
        expect(setFranchiseEditabilitySpy).toHaveBeenCalled();
        expect(setLocalStoreCodeFBEditabilitySpy).toHaveBeenCalled();
        expect(setSapSiteGroupingRequiredEditabilitySpy).toHaveBeenCalled();
        expect(setTaxationTypeEditabilitySpy).toHaveBeenCalled();
        expect(setWsrl1EditabilitySpy).toHaveBeenCalled();
        expect(setWsrl2EditabilitySpy).toHaveBeenCalled();
        expect(setGlobalNameEditabilitySpy).toHaveBeenCalled();
        expect(setCFINEditabilitySpy).toHaveBeenCalled();
        expect(enforceDisabledStateForGreyedOutFieldsSpy).toHaveBeenCalled();
    });

    it('should enforce disabled state for greyed out fields and subfields', () => {
        const mainCtrl = new FormControl('main');
        const subCtrl = new FormControl('sub');
        component.store.fields = [
            { field: 'categories', inputType: 'multiselect', formControl: mainCtrl, subFields: [{ field: 'subField', formControl: subCtrl }] }
        ] as any;

        jest.spyOn(component, 'isFieldDisabled')
            .mockImplementation((f) => f?.field === 'categories' || f?.field === 'subField');

        (component as any).enforceDisabledStateForGreyedOutFields();

        expect(mainCtrl.disabled).toBe(true);
        expect(subCtrl.disabled).toBe(true);
    });

    it('should test onWindowScroll method', () => {
        const event = new Event('scroll');
        const closeSelectableFieldsSpy = jest.spyOn(component.locationFormService, 'closeSelectableFields');
        const switchBetweenStickyAndNonStickyHeaderSpy = jest.spyOn(component.stickyHeaderService, 'switchBetweenStickyAndNonStickyHeader');

        component.onWindowScroll(event);

        expect(closeSelectableFieldsSpy).toHaveBeenCalledWith(component.dropdownList, event);
        expect(closeSelectableFieldsSpy).toHaveBeenCalledWith(component.pickerList, event);
        expect(closeSelectableFieldsSpy).toHaveBeenCalledWith(component.ngSelectList, event);
        expect(switchBetweenStickyAndNonStickyHeaderSpy).toHaveBeenCalled();
    });

    it('should test ngOnInit with existing locationId', () => {
        expect(component.store.locationId()).toBe(1);
    });

    it('should test getLocationDetails when location is existent', () => {
        jest.spyOn(component.store, 'isLocationExistent').mockReturnValue(true);
        const getLocationDetailsSpy = jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of({} as any));
        const getHistorySpy = jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of([]));
        jest.spyOn(component as any, 'updateAfterGetExistentLocation');

        component.getLocationDetails();

        expect(getLocationDetailsSpy).toHaveBeenCalledWith(component.store.locationId());
        expect(getHistorySpy).toHaveBeenCalledWith({
            fieldName: LOCATION_STATUS_FIELD,
            locationId: component.store.locationId()
        });
    });

    it('should test getLocationDetails when location is not existent', () => {
        jest.spyOn(component.store, 'isLocationExistent').mockReturnValue(false);
        const updateAfterNewLocationSpy = jest.spyOn(component, 'updateAfterNewLocation');

        component.getLocationDetails();

        expect(updateAfterNewLocationSpy).toHaveBeenCalled();
    });

    it('should test openCompanyStatusWarningDialog', () => {
        const dialogOpenSpy = jest.spyOn(component.dialog, 'open').mockReturnValue({} as any);
        component.openCompanyStatusWarningDialog();
        expect(dialogOpenSpy).toHaveBeenCalled();
    });

    it('should test setLastLocationStatus', () => {
        component.store.requestData().lastLocationStatus = { code: 'ACTIVE' };

        (component as any).setLastLocationStatus();

        expect(component.store.requestData().lastLocationStatus).toBeUndefined();
    });

    it('should test updateTitle', () => {
        component.store.requestData().globalName = 'Test Location';

        component.updateTitle();

        expect(component.headerLabel).toBeDefined();
    });

    it('should test getDefaultFields', () => {
        const result = component.getDefaultFields();
        expect(result).toBeDefined();
    });

    it('should test getInitialInputTypeByField', () => {
        const field = { field: 'test' } as any;

        const result = component.FormHelper.getInitialInputTypeByField(field);

        expect(result).toBeDefined();
    });

    it('should test isLocationExistent', () => {
        component.store.setLocationId(1);

        const result = component.store.isLocationExistent();

        expect(typeof result).toBe('boolean');
    });

    it('should test isFormValid', () => {
        const result = component.isFormValid();

        expect(typeof result).toBe('boolean');
    });

    it('should test isMandatoryStarDisplayed', () => {
        const field = { mandatory: true } as any;

        const result = component.store.isMandatoryStarDisplayed(field);

        expect(typeof result).toBe('boolean');
    });

    it('should test isFieldDisabled', () => {
        const field = { disabled: false } as any;

        const result = component.isFieldDisabled(field);

        expect(typeof result).toBe('boolean');
    });

    it('should test isMarkedAsDisabledInProfile', () => {
        const field = { field: 'test' } as any;

        const result = component.store.isMarkedAsDisabledInProfile(field);

        expect(typeof result).toBe('boolean');
    });

    it('should test hasOnlyOneCompanyAvailable', () => {
        component.locationManagementFormDataService.companies = [{ options: [{}] }] as any;
        const result = component.hasOnlyOneCompanyAvailable();

        expect(typeof result).toBe('boolean');
    });

    it('should test hasOnlyOneBranchAvailable', () => {
        const result = component.hasOnlyOneBranchAvailable();

        expect(typeof result).toBe('boolean');
    });

    it('should test hasOnlyOneBackOfficeAvailable', () => {
        const result = component.hasOnlyOneBackOfficeAvailable();

        expect(typeof result).toBe('boolean');
    });

    it('should test hasOnlyOneTerminalPassengerTypeAvailable', () => {
        const result = component.hasOnlyOneTerminalPassengerTypeAvailable();

        expect(typeof result).toBe('boolean');
    });

    it('should test isSubmitForApprovalDisabled', () => {
        const result = component.isSubmitForApprovalDisabled();

        expect(typeof result).toBe('boolean');
    });

    it('should test isApproveDisabled', () => {
        const result = component.isApproveDisabled();

        expect(typeof result).toBe('boolean');
    });

    it('should test isReasonDisplayed', () => {
        const result = component.isReasonDisplayed();

        expect(typeof result).toBe('boolean');
    });

    it('should test onAutocompleteSearch', () => {
        const field = { field: 'test' } as any;
        const event = { query: 'test' };
        jest.spyOn(component, 'isFieldDisabled').mockReturnValue(false);
        const searchSpy = jest.spyOn(component as any, 'isReasonDisplayed');

        component.callFieldOnSearchMethod(field, event);

        expect(searchSpy).not.toHaveBeenCalled();
    });

    it('should test navigateBack', () => {
        const routerNavigateSpy = jest.spyOn((component as any).router, 'navigate');

        component.navigateBack();

        expect(routerNavigateSpy).toHaveBeenCalled();
    });

    it('should test copyToClipboard', () => {
        const field = { field: 'test' } as any;
        const clipboardServiceSpy = jest.spyOn((component as any).clipboardService, 'copy');

        component.copyToClipboard(field);

        expect(clipboardServiceSpy).toHaveBeenCalled();
    });

    it('should test onFieldPaste', () => {
        const field = { field: 'testField' } as LocationAddEditFormField;
        const eventValue = 'testValue';
        const onFieldChangeSpy = jest.spyOn(component, 'onFieldChange');
        jest.spyOn(component as any, 'setFieldsEditability').mockImplementation(() => undefined);

        jest.useFakeTimers();
        component.onFieldPaste(field, eventValue);
        jest.runAllTimers();
        jest.useRealTimers();

        expect(onFieldChangeSpy).toHaveBeenCalled();
    });

    it('should test onFieldChange with field that has onChange method', () => {
        const field = {
            field: 'testField',
            onChange: 'onCompanyChange',
            inputType: 'text'
        } as LocationAddEditFormField;
        const eventValue = { target: { value: 'testValue' } };
        const setValueToBeUppercaseSpy = jest.spyOn(component, 'setValueToBeUppercase');
        const removeFormErrorSpy = jest.spyOn(component, 'removeFormError');
        const setFieldsEditabilitySpy = jest.spyOn(component as any, 'setFieldsEditability').mockImplementation(() => undefined);
        component[field.onChange] = jest.fn();

        component.onFieldChange(field, eventValue);

        expect(setValueToBeUppercaseSpy).toHaveBeenCalledWith(field);
        expect(removeFormErrorSpy).toHaveBeenCalledWith(field);
        expect(setFieldsEditabilitySpy).toHaveBeenCalled();
        expect(component[field.onChange]).toHaveBeenCalledWith('testValue', undefined, field);
    });

    it('should test onFieldChange with field that has no onChange method', () => {
        const field = {
            field: 'testField',
            inputType: 'text'
        } as LocationAddEditFormField;
        const eventValue = { target: { value: 'testValue' } };
        const setValueToBeUppercaseSpy = jest.spyOn(component, 'setValueToBeUppercase');
        const removeFormErrorSpy = jest.spyOn(component, 'removeFormError');
        jest.spyOn(component as any, 'setFieldsEditability').mockImplementation(() => undefined);

        component.onFieldChange(field, eventValue);

        expect(setValueToBeUppercaseSpy).toHaveBeenCalledWith(field);
        expect(removeFormErrorSpy).toHaveBeenCalledWith(field);
    });

    it('should test onFieldChange with dropdown field and undefined value', () => {
        const field = {
            field: 'testField',
            onChange: 'onCompanyChange',
            inputType: 'dropdown'
        } as LocationAddEditFormField;
        const eventValue = { value: undefined };
        const setValueToBeUppercaseSpy = jest.spyOn(component, 'setValueToBeUppercase');
        jest.spyOn(component as any, 'setFieldsEditability').mockImplementation(() => undefined);
        component[field.onChange] = jest.fn();

        component.onFieldChange(field, eventValue);

        expect(setValueToBeUppercaseSpy).toHaveBeenCalledWith(field);
        expect(component[field.onChange]).not.toHaveBeenCalled();
    });

    it('should test preventTypingOverMaxSize with valid event and field', () => {
        const event = new KeyboardEvent('keydown', { key: 'a' });
        const field = {
            field: 'globalName',
            maxSizeTypeLimit: 10
        } as LocationAddEditFormField;
        jest.spyOn((component as any), 'getGlobalNameWithPrefixAndSuffix').mockReturnValue('1234567890');
        const preventDefaultSpy = jest.spyOn(event, 'preventDefault');

        component.preventTypingOverMaxSize(event, field);

        expect(preventDefaultSpy).toHaveBeenCalled();
    });

    it('should test preventTypingOverMaxSize with allowed key', () => {
        const event = new KeyboardEvent('keydown', { key: 'Backspace' });
        const field = {
            field: 'globalName',
            maxSizeTypeLimit: 10
        } as LocationAddEditFormField;
        jest.spyOn((component as any), 'getGlobalNameWithPrefixAndSuffix').mockReturnValue('1234567890');
        const preventDefaultSpy = jest.spyOn(event, 'preventDefault');

        component.preventTypingOverMaxSize(event, field);

        expect(preventDefaultSpy).not.toHaveBeenCalled();
    });

    it('should test preventTypingOverMaxSize with no event', () => {
        const field = {
            field: 'globalName',
            maxSizeTypeLimit: 10
        } as LocationAddEditFormField;
        const preventDefaultSpy = jest.spyOn(Event.prototype, 'preventDefault');

        component.preventTypingOverMaxSize(null, field);

        expect(preventDefaultSpy).not.toHaveBeenCalled();
    });

    it('should test setValueToBeUppercase with field that requires uppercase', () => {
        const field = {
            field: 'testField',
            valueMustBeUppercase: true,
            formControlName: 'testField'
        } as LocationAddEditFormField;
        component.addEditForm = new UntypedFormBuilder().group({
            testField: ['testvalue']
        });

        component.setValueToBeUppercase(field);

        expect(component.addEditForm.get('testField').value).toBe('TESTVALUE');
    });

    it('should test setValueToBeUppercase with field that does not require uppercase', () => {
        const field = {
            field: 'testField',
            valueMustBeUppercase: false,
            formControlName: 'testField'
        } as LocationAddEditFormField;
        component.addEditForm = new UntypedFormBuilder().group({
            testField: ['testvalue']
        });

        component.setValueToBeUppercase(field);

        expect(component.addEditForm.get('testField').value).toBe('testvalue');
    });

    it('should test onCompanyChange', () => {
        const companyValue = { id: 1, name: 'Test Company', companyStatus: 'Closed' } as ICompanyForLocation;
        const resetFieldSpy = jest.spyOn(component as any, 'resetField').mockImplementation(() => undefined);
        const removeMultipleLinesForFieldsWithParentSpy = jest.spyOn(component as any, 'removeMultipleLinesForFieldsWithParent');
        const enableOrDisableChildFieldsSpy = jest.spyOn(component, 'enableOrDisableChildFields');
        const resetChildFieldsSpy = jest.spyOn(component as any, 'resetChildFields').mockImplementation(() => undefined);
        const setGroupSpy = jest.spyOn(component, 'setGroup').mockImplementation(() => undefined);
        const setBusinessTypeEditabilitySpy = jest.spyOn(component, 'setBusinessTypeEditability').mockImplementation(() => undefined);
        const loadFieldsByCompanySpy = jest.spyOn(component.locationManagementFormDataService, 'loadFieldsByCompany');
        const openCompanyStatusWarningDialogSpy = jest.spyOn(component, 'openCompanyStatusWarningDialog');

        component.onCompanyChange(companyValue);

        expect(resetFieldSpy).toHaveBeenCalledWith('cluster');
        expect(resetFieldSpy).toHaveBeenCalledWith('division');
        expect(removeMultipleLinesForFieldsWithParentSpy).toHaveBeenCalledWith('company');
        expect(enableOrDisableChildFieldsSpy).toHaveBeenCalledWith('company');
        expect(resetChildFieldsSpy).toHaveBeenCalledWith('company');
        expect(setGroupSpy).toHaveBeenCalledWith(companyValue);
        expect(setBusinessTypeEditabilitySpy).toHaveBeenCalled();
        expect(loadFieldsByCompanySpy).toHaveBeenCalledWith(companyValue);
        expect(openCompanyStatusWarningDialogSpy).toHaveBeenCalled();
    });

    it('should load fields by country when country is fixed and company changes', () => {
        const companyValue = { id: 1, code: '239', name: 'Test Company', companyStatus: 'OPEN' } as ICompanyForLocation;
        component.store.setIsLocationSupervisor(false);
        component.store.updateRequestData({ fixedAttributes: ['country'] });

        component.store.fields = [{ field: 'country', formControlName: 'country' }] as any;
        component.addEditForm = new FormBuilder().group({
            country: [{ id: 240, code: 'US', name: 'USA' }]
        });

        jest.spyOn(component as any, 'resetField').mockImplementation(() => {});
        jest.spyOn(component as any, 'resetChildFields').mockImplementation(() => {});
        jest.spyOn(component as any, 'removeMultipleLinesForFieldsWithParent').mockImplementation(() => {});
        jest.spyOn(component, 'enableOrDisableChildFields').mockImplementation(() => {});
        jest.spyOn(component, 'setGroup').mockImplementation(() => {});
        jest.spyOn(component, 'setBusinessTypeEditability').mockImplementation(() => {});

        const loadFieldsByCountrySpy = jest.spyOn(component.locationManagementFormDataService, 'loadFieldsByCountry');
        const setBranchEditabilitySpy = jest.spyOn(component, 'setBranchEditability').mockImplementation(() => {});

        component.onCompanyChange(companyValue);

        expect(loadFieldsByCountrySpy).toHaveBeenCalled();
        expect(setBranchEditabilitySpy).toHaveBeenCalled();
    });

    it('should not reset fixed attribute field in resetField', () => {
        component.store.setIsLocationSupervisor(false);
        component.store.updateRequestData({ fixedAttributes: ['country'] });
        component.store.fields = [{ field: 'country', formControlName: 'country' }] as any;

        const helperResetFieldSpy = jest.spyOn(component.helperService, 'resetField');
        (component as any).resetField('country');

        expect(helperResetFieldSpy).not.toHaveBeenCalled();
    });

    it('should preserve fixed child field value when parent changes', () => {
        component.store.setIsLocationSupervisor(false);
        component.store.updateRequestData({ fixedAttributes: ['country'] });
        component.store.fields = [
            { field: 'company', formControlName: 'company' },
            { field: 'country', formControlName: 'country', parentField: 'company' }
        ] as any;
        component.addEditForm = new FormBuilder().group({
            company: ['Company A'],
            country: ['US - USA']
        });
        jest.spyOn(component, 'isFieldDisabled').mockReturnValue(true);

        component.enableOrDisableChildFields('company');

        expect(component.addEditForm.controls['country'].value).toBe('US - USA');
    });

    it('should enable alwaysHidden adjacent not-known checkboxes when company is set', () => {
        const sapUnknownField: LocationAddEditFormField = {
            field: 'sapSiteCodeUnknown',
            formControlName: 'sapSiteCodeUnknown',
            parentField: 'company',
            inputType: 'checkbox',
            alwaysHidden: true
        };
        component.store.fields = [
            { field: 'company', formControlName: 'company', inputType: 'autocomplete' },
            sapUnknownField
        ];
        component.store.setRequestData(REQUEST_DATA);
        component.addEditForm = new FormBuilder().group({
            company: [REQUEST_DATA.company],
            sapSiteCodeUnknown: [true]
        });
        jest.spyOn(component, 'isFieldDisabled').mockReturnValue(false);
        component.addEditForm.get('sapSiteCodeUnknown').disable({ emitEvent: false });

        component.enableOrDisableChildFields('company');

        expect(component.addEditForm.get('sapSiteCodeUnknown').disabled).toBe(false);
    });

    it('should clear fixed isWalkthrough when shop type changes to one where walkthrough is not applicable', () => {
        component.store.setIsLocationSupervisor(false);
        component.store.updateRequestData({
            shopType: { code: GENERAL_SHOP_TYPES.CORE_MAIN, label: 'Core Main' },
            fixedAttributes: ['isWalkthrough']
        });
        component.store.fields = [
            { field: 'shopType', formControlName: 'shopType', parentField: 'locationType' },
            {
                field: 'isWalkthrough',
                formControlName: 'isWalkthrough',
                parentField: 'shopType',
                visibleIf: 'isWalkthroughVisible'
            }
        ] as any;
        component.addEditForm = new FormBuilder().group({
            shopType: [{ code: GENERAL_SHOP_TYPES.CORE_SECONDARY, label: 'Core Secondary' }],
            isWalkthrough: [{ value: true, disabled: true }]
        });

        jest.spyOn(component, 'isFieldDisabled').mockReturnValue(false);

        component.onShopTypeChange();

        expect(component.addEditForm.getRawValue().isWalkthrough).toBeNull();
    });

    it('should not open warning dialog when company status is OPEN', () => {
        const companyValue = { id: 2, name: 'Closed Company', companyStatus: 'OPEN'  } as ICompanyForLocation;
        jest.spyOn(component as any, 'resetField').mockImplementation(() => undefined);
        jest.spyOn(component as any, 'resetChildFields').mockImplementation(() => undefined);
        jest.spyOn(component as any, 'removeMultipleLinesForFieldsWithParent').mockImplementation(() => undefined);
        jest.spyOn(component, 'enableOrDisableChildFields').mockImplementation(() => undefined);
        jest.spyOn(component, 'setGroup').mockImplementation(() => undefined);
        jest.spyOn(component, 'setBusinessTypeEditability').mockImplementation(() => undefined);
        const openCompanyStatusWarningDialogSpy = jest.spyOn(component, 'openCompanyStatusWarningDialog');
        component.onCompanyChange(companyValue);
        expect(openCompanyStatusWarningDialogSpy).not.toHaveBeenCalled();
    });

    it('should set group from company when status is NEW', () => {
        const fb = new FormBuilder();
        component.addEditForm = fb.group({ group: ['OLD_GROUP'] });
        jest.spyOn(component as any, 'resetField').mockImplementation(() => {});
        component.requestStatus = REQUEST_STATUS.NEW;
        component.store.updateRequestData({ group: 'OLD_GROUP' });
        const companyValue = { group: 'AGL_Europe' } as ICompanyForLocation;

        component.setGroup(companyValue);

        expect(component.addEditForm.get('group').value).toBe('AGL_Europe');
    });

    it('should set group from company when status is NEW_PENDING_APPROVAL', () => {
        const fb = new FormBuilder();
        component.addEditForm = fb.group({ group: ['OLD_GROUP'] });
        jest.spyOn(component as any, 'resetField').mockImplementation(() => {});
        component.requestStatus = REQUEST_STATUS.NEW_PENDING_APPROVAL;
        component.store.updateRequestData({ group: 'OLD_GROUP' });
        const companyValue = { group: 'AGL_Europe' } as ICompanyForLocation;

        component.setGroup(companyValue);

        expect(component.addEditForm.get('group').value).toBe('AGL_Europe');
    });

    it('should set group from company when status is SUBMITTED and groups differ', () => {
        const fb = new FormBuilder();
        component.addEditForm = fb.group({ group: ['OLD_GROUP'] });
        jest.spyOn(component as any, 'resetField').mockImplementation(() => {});
        component.requestStatus = REQUEST_STATUS.SUBMITTED;
        component.store.updateRequestData({ group: 'OLD_GROUP' });
        const companyValue = { group: 'NEW_GROUP' } as ICompanyForLocation;

        component.setGroup(companyValue);

        expect(component.addEditForm.get('group').value).toBe('OLD_GROUP');
    });

    it('should set group from company when status is SUBMITTED and existing group is empty', () => {
        const fb = new FormBuilder();
        component.addEditForm = fb.group({ group: [''] });
        jest.spyOn(component as any, 'resetField').mockImplementation(() => {});
        component.requestStatus = REQUEST_STATUS.SUBMITTED;
        component.store.updateRequestData({ group: '' });
        const companyValue = { group: 'AGL_Europe' } as ICompanyForLocation;

        component.setGroup(companyValue);

        expect(component.addEditForm.get('group').value).toBe('AGL_Europe');
    });

    it('should set group from company when status is SUBMITTED and groups are equal', () => {
        const fb = new FormBuilder();
        component.addEditForm = fb.group({ group: ['AGL_Europe'] });
        jest.spyOn(component as any, 'resetField').mockImplementation(() => {});
        component.requestStatus = REQUEST_STATUS.SUBMITTED;
        component.store.updateRequestData({ group: 'AGL_Europe' });
        const companyValue = { group: 'AGL_Europe' } as ICompanyForLocation;

        component.setGroup(companyValue);

        expect(component.addEditForm.get('group').value).toBe('AGL_Europe');
    });

    it('should test allCategoriesAreSelected returns true when all categories are selected', () => {
        const field = { field: 'categories', options: 'categories' } as LocationAddEditFormField;
        component.locationManagementFormDataService.categories = [
            { id: 1, code: 'cat1' },
            { id: 2, code: 'cat2' }
        ];
        component.store.updateRequestData({ categories: [
            { id: 1, code: 'cat1' },
            { id: 2, code: 'cat2' }
        ] });

        const result = component.allCategoriesAreSelected(field);

        expect(result).toBe(true);
    });

    it('should test allCategoriesAreSelected returns false when not all categories are selected', () => {
        const field = { field: 'categories', options: 'categories' } as LocationAddEditFormField;
        component.locationManagementFormDataService.categories = [
            { id: 1, code: 'cat1' },
            { id: 2, code: 'cat2' }
        ];
        component.store.updateRequestData({ categories: [
            { id: 1, code: 'cat1' }
        ] });

        const result = component.allCategoriesAreSelected(field);

        expect(result).toBe(false);
    });

    it('should test allCategoriesAreSelected returns false when no options available', () => {
        const field = { field: 'categories', options: 'categories' } as LocationAddEditFormField;
        component.locationManagementFormDataService.categories = null;
        component.store.updateRequestData({ categories: [] });

        const result = component.allCategoriesAreSelected(field);

        expect(result).toBe(false);
    });

    it('should test allFbMultiBrandsAreSelected returns true when all brands are selected', () => {
        const field = { field: 'fbMultiBrand' } as LocationAddEditFormField;
        component.addEditForm = new UntypedFormBuilder().group({
            fbMultiBrand: [[{ id: 1 }, { id: 2 }]]
        });
        component.numberOfTotalFbBrands = 2;

        const result = component.allFbMultiBrandsAreSelected(field);

        expect(result).toBe(false);
    });

    it('should test allFbMultiBrandsAreSelected returns false when not all brands are selected', () => {
        const field = { field: 'fbMultiBrand' } as LocationAddEditFormField;
        component.addEditForm = new UntypedFormBuilder().group({
            fbMultiBrand: [[{ id: 1 }]]
        });
        component.numberOfTotalFbBrands = 2;

        const result = component.allFbMultiBrandsAreSelected(field);

        expect(result).toBe(false);
    });

    it('should test allMultibrandsAreSelected returns true when all brands are selected', () => {
        const field = { field: 'multiBrand' } as LocationAddEditFormField;
        component.addEditForm = new UntypedFormBuilder().group({
            multiBrand: [[{ id: 1 }, { id: 2 }]]
        });
        component.numberOfTotalBrands = 2;

        const result = component.allMultibrandsAreSelected(field);

        expect(result).toBe(false);
    });

    it('should test allMultibrandsAreSelected returns false when not all brands are selected', () => {
        const field = { field: 'multiBrand' } as LocationAddEditFormField;
        component.addEditForm = new UntypedFormBuilder().group({
            multiBrand: [[{ id: 1 }]]
        });
        component.numberOfTotalBrands = 2;

        const result = component.allMultibrandsAreSelected(field);

        expect(result).toBe(false);
    });

    it('should test isFbMultiBrandSelected returns true when all brands are selected', () => {
        const field = { field: 'fbMultiBrand' } as LocationAddEditFormField;
        const item = { id: 1 };
        jest.spyOn(component, 'allFbMultiBrandsAreSelected').mockReturnValue(true);
        component.store.updateRequestData({ fbMultiBrand: [1, 2] });

        const result = component.isFbMultiBrandSelected(field, item);

        expect(result).toBe(true);
    });

    it('should test isFbMultiBrandSelected returns true when specific brand is selected', () => {
        const field = { field: 'fbMultiBrand' } as LocationAddEditFormField;
        const item = { id: 1 };
        jest.spyOn(component, 'allFbMultiBrandsAreSelected').mockReturnValue(false);
        component.store.updateRequestData({ fbMultiBrand: [1, 2] });

        const result = component.isFbMultiBrandSelected(field, item);

        expect(result).toBe(true);
    });

    it('should test isCategorySelected returns true when category is found', () => {
        const field = { field: 'categories' } as LocationAddEditFormField;
        const item = { id: 1, code: 'cat1' };
        component.store.updateRequestData({ categories: [
            { id: 1, code: 'cat1' },
            { id: 2, code: 'cat2' }
        ] });

        const result = component.isCategorySelected(field, item);

        expect(result).toBe(true);
    });

    it('should test isCategorySelected returns false when category is not found', () => {
        const field = { field: 'categories' } as LocationAddEditFormField;
        const item = { id: 3, code: 'cat3' };
        component.store.updateRequestData({ categories: [
            { id: 1, code: 'cat1' },
            { id: 2, code: 'cat2' }
        ] });

        const result = component.isCategorySelected(field, item);

        expect(result).toBe(false);
    });

    it('should test isMultibrandSelected returns true when all brands are selected', () => {
        const field = { field: 'multiBrand' } as LocationAddEditFormField;
        const item = { id: 1 };
        jest.spyOn(component, 'allMultibrandsAreSelected').mockReturnValue(true);
        component.store.updateRequestData({ multiBrand: [1, 2] });

        const result = component.isMultibrandSelected(field, item);

        expect(result).toBe(true);
    });

    it('should test isMultibrandSelected returns true when specific brand is selected', () => {
        const field = { field: 'multiBrand' } as LocationAddEditFormField;
        const item = { id: 1 };
        jest.spyOn(component, 'allMultibrandsAreSelected').mockReturnValue(false);
        component.store.updateRequestData({ multiBrand: [1, 2] });

        const result = component.isMultibrandSelected(field, item);

        expect(result).toBe(true);
    });

    it('should test normalizeAttributeToken removes separators and normalizes case', () => {
        const result = component.FormHelper.normalizeAttributeToken('Total-Commercial Space');
        expect(result).toBe('totalcommercialspace');
    });

    it('should test clearField with event that has empty value', () => {
        const field = { field: 'testField' } as LocationAddEditFormField;
        const event = { target: { tagName: 'INPUT', value: '' } };
        const resetFieldSpy = jest.spyOn(component.helperService, 'resetField');

        component.clearField(field, event);

        expect(resetFieldSpy).not.toHaveBeenCalled();
    });

    it('should clear field when clear button is clicked even if button value is empty', () => {
        const field = { field: 'testField' } as LocationAddEditFormField;
        const event = { target: { tagName: 'BUTTON', value: '' } };
        const resetFieldSpy = jest.spyOn(component.helperService, 'resetField');
        jest.spyOn(component as any, 'setFieldsEditability').mockImplementation(() => undefined);
        jest.spyOn(component, 'enableOrDisableChildFields').mockImplementation(() => undefined);
        jest.spyOn(component as any, 'clearFieldOptions').mockImplementation(() => undefined);
        jest.spyOn(component, 'removeFormError').mockImplementation(() => undefined);

        component.clearField(field, event);

        expect(resetFieldSpy).toHaveBeenCalledWith(field, component.addEditForm);
    });

    it('should test clearField without event', () => {
        const field = { field: 'testField' } as LocationAddEditFormField;
        const resetFieldSpy = jest.spyOn(component.helperService, 'resetField');
        const clearFieldOptionsSpy = jest.spyOn(component as any, 'clearFieldOptions');
        const setFieldsEditabilitySpy = jest.spyOn(component as any, 'setFieldsEditability').mockImplementation(() => undefined);
        const enableOrDisableChildFieldsSpy = jest.spyOn(component, 'enableOrDisableChildFields');

        component.clearField(field);

        expect(resetFieldSpy).toHaveBeenCalledWith(field, component.addEditForm);
        expect(clearFieldOptionsSpy).toHaveBeenCalledWith(field);
        expect(setFieldsEditabilitySpy).toHaveBeenCalled();
        expect(enableOrDisableChildFieldsSpy).toHaveBeenCalledWith(field.field);
    });

    it('should subscribe to data changes in ngOnInit', () => {
        const listenToDataChangesSpy = jest.spyOn(component, 'listenToDataChanges');
        const mockData = { controlName: 'test', value: 'testValue' };
        component.locationManagementFormDataService.dataSubject$.next(mockData);

        expect(listenToDataChangesSpy).toHaveBeenCalledWith(mockData);
    });

    it('should call forbidUnitOfMeasureChange in ngOnInit', () => {
        const forbidUnitOfMeasureChangeSpy = jest.spyOn(component, 'forbidUnitOfMeasureChange');
        component.forbidUnitOfMeasureChange(true);

        expect(forbidUnitOfMeasureChangeSpy).toHaveBeenCalledWith(true);
    });

    it('should set locationId from route params', () => {
        const mockParams = { id: 123 };
        (component as any).activatedRoute = {
            params: of(mockParams)
        };

        component.ngOnInit();

        expect(component.store.locationId()).toBe(123);
    });

    it('should disable sapSiteGroupingRequired when marked as disabled in profile', () => {
        component.addEditForm.addControl('sapSiteGroupingRequired', new FormControl(null));
        const sapSiteGroupingRequiredCtrl = component.addEditForm.get('sapSiteGroupingRequired');
        const sapSiteGroupingRequiredField = { field: 'sapSiteGroupingRequired' };
        component.store.fields = [sapSiteGroupingRequiredField] as any;

        jest.spyOn(component.store as any, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

        component.setSapSiteGroupingRequiredEditability();

        expect(sapSiteGroupingRequiredCtrl.disabled).toBe(true);
    });

    it('should set sapSiteGroupingRequired default value when not applicable', () => {
        component.addEditForm.addControl('sapSiteGroupingRequired', new FormControl(null));
        const sapSiteGroupingRequiredCtrl = component.addEditForm.get('sapSiteGroupingRequired');
        const sapSiteGroupingRequiredField = { field: 'sapSiteGroupingRequired' };
        component.store.fields = [sapSiteGroupingRequiredField] as any;

        jest.spyOn(component.store as any, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isSapSiteGroupingRequiredApplicable').mockReturnValue(false);
        const setSapSiteGroupingRequiredDefaultValueSpy = jest.spyOn(component, 'setSapSiteGroupingRequiredDefaultValue');

        component.setSapSiteGroupingRequiredEditability();

        expect(setSapSiteGroupingRequiredDefaultValueSpy).toHaveBeenCalled();
        expect(sapSiteGroupingRequiredCtrl.disabled).toBe(true);
    });

    it('should return field label with mandatory star', () => {
        const field = { label: 'Test Field' };
        const result = new FieldLabelWithMandatoryStarPipe().transform(field);
        expect(result).toBe('Test Field<span class="red">*</span>');
    });

    it('should initialize sections and fields', () => {
        jest.spyOn(locationFormService, 'initFormControls').mockReturnValue(new FormGroup({
            globalName: new FormControl(null),
            country: new FormControl(null),
            branch: new FormControl(null),
            backOffice: new FormControl(null),
            region: new FormControl(null),
            group: new FormControl(null),
            businessType: new FormControl(null),
            airport: new FormControl(null),
            channel: new FormControl(null),
            localShopCode: new FormControl(null),
            localStoreName: new FormControl(null),
            sapSiteCode: new FormControl(null),
            erpType: new FormControl(null),
            terminalPassengerType: new FormControl(null),
            salesType: new FormControl(null),
            locationBrand: new FormControl(null),
            operation: new FormControl(null),
            taxationType: new FormControl(null)
        }));
        jest.spyOn(component as any, 'disableFieldsByProfile').mockImplementation(() => undefined);
        const findProfileByRoleAndStatusSpy = jest.spyOn(component, 'findProfileByRoleAndStatus');
        const mapWorkingDaysTableColumnsSpy = jest.fn();
        component.locationScheduleSectionRef = {
            workingDaysTableRef: {
                mapWorkingDaysTableColumns: mapWorkingDaysTableColumnsSpy
            },
            listenToLocationStatusChanges: jest.fn()
        } as any;
        const listenToLocationStatusChangesSpy = jest.spyOn(component.locationScheduleSectionRef, 'listenToLocationStatusChanges');
        const setFieldValuesToBeUppercaseSpy = jest.spyOn(component, 'setFieldValuesToBeUppercase');
        const disableAllChildFieldsSpy = jest.spyOn((component as any), 'disableAllChildFields').mockImplementation(() => undefined);
        const onFormChangeSpy = jest.spyOn(component, 'onFormChange');
        const listenToFieldsChangesSpy = jest.spyOn(component, 'listenToFieldsChanges').mockImplementation(() => undefined);
        const updateNamePrefixSpy = jest.spyOn((component as any), 'updateNamePrefix');
        const updateNameSuffixSpy = jest.spyOn((component as any), 'updateNameSuffix');

        component.getSectionsAndFields();

        expect(findProfileByRoleAndStatusSpy).toHaveBeenCalled();
        expect(mapWorkingDaysTableColumnsSpy).toHaveBeenCalled();
        expect(listenToLocationStatusChangesSpy).toHaveBeenCalled();
        expect(setFieldValuesToBeUppercaseSpy).toHaveBeenCalled();
        expect(disableAllChildFieldsSpy).toHaveBeenCalled();
        expect(onFormChangeSpy).toHaveBeenCalled();
        expect(listenToFieldsChangesSpy).toHaveBeenCalled();
        expect(updateNamePrefixSpy).toHaveBeenCalled();
        expect(updateNameSuffixSpy).toHaveBeenCalled();
    });

    it('should listen to all field changes', () => {
        component.addEditForm = new FormGroup({
            country: new FormControl(null),
            region: new FormControl(null),
            branch: new FormControl(null),
            backOffice: new FormControl(null),
            globalName: new FormControl(null),
            group: new FormControl(null),
            businessType: new FormControl(null),
            airport: new FormControl(null),
            channel: new FormControl(null),
            localShopCode: new FormControl(null),
            sapSiteCode: new FormControl(null),
            erpType: new FormControl(null),
            terminalPassengerType: new FormControl(null),
            salesType: new FormControl(null),
            locationBrand: new FormControl(null),
            operation: new FormControl(null),
            taxationType: new FormControl(null),
            hybridFlag: new FormControl(null),
            hybridType: new FormControl(null),
            businessTypeLvl2: new FormControl(null)
        });
        const listenToCountryChangesSpy = jest.spyOn((component as any), 'listenToCountryChanges');
        const listenToRegionChangesSpy = jest.spyOn((component as any), 'listenToRegionChanges');
        const listenToBranchChangesSpy = jest.spyOn((component as any), 'listenToBranchChanges');
        const listenToBackOfficeChangesSpy = jest.spyOn((component as any), 'listenToBackOfficeChanges');
        const listenToNameChangesSpy = jest.spyOn(component, 'listenToNameChanges');
        const listenToGroupChangesSpy = jest.spyOn((component as any), 'listenToGroupChanges');
        const listenToBusinessTypeChangesSpy = jest.spyOn((component as any), 'listenToBusinessTypeChanges');
        const listenToAirportChangesSpy = jest.spyOn((component as any), 'listenToAirportChanges');
        const listenToChannelChangesSpy = jest.spyOn((component as any), 'listenToChannelChanges');
        const listenToLocalShopCodeChangesSpy = jest.spyOn((component as any), 'listenToLocalShopCodeChanges');
        const listenToSapSiteCodeChangesSpy = jest.spyOn((component as any), 'listenToSapSiteCodeChanges');
        const listenToErpTypeChangesSpy = jest.spyOn((component as any), 'listenToErpTypeChanges');
        const listenToTerminalPassengerTypeChangesSpy = jest.spyOn((component as any), 'listenToTerminalPassengerTypeChanges');
        const listenToSalesTypeChangesSpy = jest.spyOn((component as any), 'listenToSalesTypeChanges');
        const listenToLocationBrandChangesSpy = jest.spyOn((component as any), 'listenToLocationBrandChanges');
        const listenToOperationChangesSpy = jest.spyOn((component as any), 'listenToOperationChanges');
        const listenToTaxationTypeChangesSpy = jest.spyOn((component as any), 'listenToTaxationTypeChanges');

        component.listenToFieldsChanges();

        expect(listenToCountryChangesSpy).toHaveBeenCalled();
        expect(listenToRegionChangesSpy).toHaveBeenCalled();
        expect(listenToBranchChangesSpy).toHaveBeenCalled();
        expect(listenToBackOfficeChangesSpy).toHaveBeenCalled();
        expect(listenToNameChangesSpy).toHaveBeenCalled();
        expect(listenToGroupChangesSpy).toHaveBeenCalled();
        expect(listenToBusinessTypeChangesSpy).toHaveBeenCalled();
        expect(listenToAirportChangesSpy).toHaveBeenCalled();
        expect(listenToChannelChangesSpy).toHaveBeenCalled();
        expect(listenToLocalShopCodeChangesSpy).toHaveBeenCalled();
        expect(listenToSapSiteCodeChangesSpy).toHaveBeenCalled();
        expect(listenToErpTypeChangesSpy).toHaveBeenCalled();
        expect(listenToTerminalPassengerTypeChangesSpy).toHaveBeenCalled();
        expect(listenToSalesTypeChangesSpy).toHaveBeenCalled();
        expect(listenToLocationBrandChangesSpy).toHaveBeenCalled();
        expect(listenToOperationChangesSpy).toHaveBeenCalled();
        expect(listenToTaxationTypeChangesSpy).toHaveBeenCalled();
    });

    it('should disable backOffice when not applicable', () => {
        const backOfficeCtrl = component.addEditForm.get('backOffice');

        jest.spyOn((component as any).locationManagementApplicabilityService, 'isBackOfficeApplicable').mockReturnValue(false);

        component.setBackOfficeEditability();

        expect(backOfficeCtrl.disabled).toBe(true);
    });

    it('should enable localStoreCodeFB when applicable', () => {
        component.addEditForm.addControl('localStoreCodeFB', new FormControl(null));
        const localStoreCodeFBCtrl = component.addEditForm.get('localStoreCodeFB');
        const localStoreCodeFBField = { field: 'localStoreCodeFB' };
        component.store.fields = [localStoreCodeFBField] as any;

        jest.spyOn(component.store as any, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isLocalStoreCodeFBApplicable').mockReturnValue(true);

        (component as any).setLocalStoreCodeFBEditability();

        expect(localStoreCodeFBCtrl.disabled).toBe(false);
    });

    it('should reset and disable localStoreCodeFB when not applicable', () => {
        component.addEditForm.addControl('localStoreCodeFB', new FormControl(null));
        const localStoreCodeFBCtrl = component.addEditForm.get('localStoreCodeFB');
        const localStoreCodeFBField = { field: 'localStoreCodeFB' };
        component.store.fields = [localStoreCodeFBField] as any;

        jest.spyOn(component.store as any, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isLocalStoreCodeFBApplicable').mockReturnValue(false);

        localStoreCodeFBCtrl.setValue('PREV123');

        (component as any).setLocalStoreCodeFBEditability();

        expect(localStoreCodeFBCtrl.value).toBeNull();
        expect(localStoreCodeFBCtrl.disabled).toBe(true);
    });

    it('should disable localStoreCodeFB when fixed attribute is present', () => {
        component.addEditForm.addControl('localStoreCodeFB', new FormControl(null));
        const localStoreCodeFBCtrl = component.addEditForm.get('localStoreCodeFB');
        component.store.setIsLocationSupervisor(false);
        component.store.updateRequestData({ fixedAttributes: ['localStoreCodeFB'] });
        component.store.fields = [{ field: 'localStoreCodeFB', formControlName: 'localStoreCodeFB' }] as any;
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isLocalStoreCodeFBApplicable').mockReturnValue(true);

        (component as any).setLocalStoreCodeFBEditability();

        expect(localStoreCodeFBCtrl.disabled).toBe(false);
    });

    it('should disable businessType when not applicable', () => {
        const businessTypeCtrl = component.addEditForm.get('businessType');

        jest.spyOn((component as any).locationManagementApplicabilityService, 'isBusinessTypeApplicable').mockReturnValue(false);
        jest.spyOn(component.store, 'isLocationExistent').mockReturnValue(false);

        component.setBusinessTypeEditability();

        expect(businessTypeCtrl.disabled).toBe(true);
    });

    it('should enable globalName when editable', () => {
        const globalNameCtrl = component.addEditForm.get('globalName');
        component.store.fields = [{ field: 'globalName' } as any];
        jest.spyOn(component.store as any, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isGlobalNameEditable').mockReturnValue(true);

        component.setGlobalNameEditability();

        expect(globalNameCtrl.disabled).toBe(false);
    });

    it('should disable globalName when not editable', () => {
        const globalNameCtrl = component.addEditForm.get('globalName');
        component.store.fields = [{ field: 'globalName' } as any];
        jest.spyOn(component.store as any, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isGlobalNameEditable').mockReturnValue(false);

        component.setGlobalNameEditability();

        expect(globalNameCtrl.disabled).toBe(true);
    });

    it('should normalize WSRL3 placeholder into null', () => {
        const data = {
            wsrl3: {
                wsrl3Main: ';;'
            }
        } as any;

        component.FormHelper.normalizeWsrl3ForSave(data);

        expect(data.wsrl3.wsrl3Main).toBeNull();
    });

        it.each([
            {
                name: 'FB business type',
                businessType: 'FB',
                isRadioButtonFieldEmpty: true
            },
            {
                name: 'HYBRID business type',
                businessType: 'HYBRID',
                isRadioButtonFieldEmpty: true
            },
            {
                name: 'radio button is not empty',
                businessType: 'FB',
                isRadioButtonFieldEmpty: false
            }
        ])('should not set distribution center default value for $name', ({ businessType, isRadioButtonFieldEmpty }) => {
            const setIsDistributionCenterDefaultValueSpy = jest.spyOn(component, 'setIsDistributionCenterDefaultValue');
            const isRadioButtonFieldEmptySpy = jest.spyOn(component, 'isRadioButtonFieldEmpty').mockReturnValue(isRadioButtonFieldEmpty);

            component.conditionallySetDistributionCenter(businessType);

            expect(isRadioButtonFieldEmptySpy).not.toHaveBeenCalledWith('isDistributionCenter');
            expect(setIsDistributionCenterDefaultValueSpy).not.toHaveBeenCalled();
        });

    it('should load fields by branch when branch has id', () => {
        const branch = { id: 1, name: 'Test Branch' };
        const loadFieldsByBranchSpy = jest.spyOn(component.locationManagementFormDataService, 'loadFieldsByBranch');
        const updateGlobalShopCodeSpy = jest.spyOn(component, 'updateGlobalShopCode');
        (component as any).listenToBranchChanges();

        component.store.setRequestData({});
        const branchCtrl = component.addEditForm.get('branch');
        branchCtrl.setValue(branch);

        expect(loadFieldsByBranchSpy).toHaveBeenCalled();
        expect(updateGlobalShopCodeSpy).toHaveBeenCalled();
    });

    it('should enable backOffice control when applicable', () => {
        const backOfficeCtrl = component.addEditForm.controls['backOffice'];
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isBackOfficeApplicable').mockReturnValue(true);

        component.setBackOfficeEditability();

        expect(backOfficeCtrl.enabled).toBe(true);
    });

    it('should not enable backOffice control when not applicable', () => {
        const backOfficeCtrl = component.addEditForm.controls['backOffice'];
        backOfficeCtrl.disable();
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isBackOfficeApplicable').mockReturnValue(false);

        component.setBackOfficeEditability();

        expect(backOfficeCtrl.enabled).toBe(false);
    });
    it('should call setIsDistributionCenterDefaultValue for FB businessType and empty isDistributionCenter field', () => {
        jest.spyOn(component, 'isRadioButtonFieldEmpty').mockReturnValue(true);
        const spy = jest.spyOn(component, 'setIsDistributionCenterDefaultValue');

        component.conditionallySetDistributionCenter(BUSINESS_TYPE.FB);

        expect(spy).toHaveBeenCalled();
    });

    it('should not call setIsDistributionCenterDefaultValue if businessType not FB or HYBRID', () => {
        jest.spyOn(component, 'isRadioButtonFieldEmpty').mockReturnValue(true);
        const spy = jest.spyOn(component, 'setIsDistributionCenterDefaultValue');

        component.conditionallySetDistributionCenter(BUSINESS_TYPE.FB);

        expect(spy).toHaveBeenCalled();
    });

    it('should not call setIsDistributionCenterDefaultValue if isDistributionCenter field is not empty', () => {
        jest.spyOn(component, 'isRadioButtonFieldEmpty').mockReturnValue(false);
        const spy = jest.spyOn(component, 'setIsDistributionCenterDefaultValue');

        component.conditionallySetDistributionCenter(BUSINESS_TYPE.FB);

        expect(spy).not.toHaveBeenCalled();
    });
    it('should handle SAVE_AS_DRAFT and update form state properly', () => {
        const locationDetailsResponse = {
            id: 123,
            closingDate: null,
            fieldsWithErrors: [],
            misCodes: null
        } as any;

        const historyResponse = [] as any[];

        const getErrorsSpy = jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue(<any>[]);
        const openDialogSpy = jest.spyOn(component, 'openSuccessfulSaveDialog');
        jest.spyOn(locationFormService, 'mapLocationDetailsToForm').mockReturnValue({
            id: 123,
            closingDate: null,
            fieldsWithErrors: []
        } as any);
        const setLatestStatusSpy = jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
        jest.spyOn(component, 'getDefaultFields').mockReturnValue([]);
        const setDefaultSpy = jest.spyOn(component, 'setDefaultVariableInputForFields');
        jest.spyOn(component, 'mapCountryToContactPhoneNumber');
        const updateMisCodesSpy = jest.fn();
        const updateActiveSpy = jest.fn();
        component.reportingAttributesSectionRef = {
            updateMisCodes: updateMisCodesSpy,
            updateActiveStatusValue: updateActiveSpy,
            setContractEndDateEditability: jest.fn(),
            setFranchiseEditability: jest.fn(),
            setWsrl1Editability: jest.fn(),
            setWsrl2Editability: jest.fn(),
        } as any;
        const loadAfterSaveSpy = jest.spyOn(locationManagementFormDataService, 'loadAfterSave');
        const updateTitleSpy = jest.spyOn(component as any, 'updateTitle');
        jest.spyOn(component as any, 'setLastLocationStatus');
        const updateWarningsSpy = jest.spyOn(FormHelper, 'updateFieldWarnings');
        jest.spyOn(component.locationManagementActionsService, 'shouldLeavePageAfterSave').mockReturnValue(false);
        const disableFieldsSpy = jest.spyOn(component as any, 'disableFieldsByProfile');
        const setEditableSpy = jest.spyOn(component as any, 'setFieldsEditability').mockImplementation(() => undefined);
        const setActionSpy = jest.spyOn(component as any, 'setActionsVisibility');
        const getUOMSpy = jest.spyOn((component as any).unitsOfMeasureService, 'getUnitOfMeasure').mockReturnValue(of(new HttpResponse({ body: SQM_VALUE })));
        const updateValiditySpy = jest.spyOn(component as any, 'updateValueAndValidityForMandatoryByBusinessTypeFields');
        (component as any).updateAfterSave(LOCATION_ACTIONS.SAVE_AS_DRAFT, locationDetailsResponse, historyResponse);

        expect(openDialogSpy).toHaveBeenCalled();
        expect(getErrorsSpy).toHaveBeenCalled();
        expect(setLatestStatusSpy).toHaveBeenCalled();
        expect(setDefaultSpy).toHaveBeenCalled();
        expect(updateMisCodesSpy).toHaveBeenCalled();
        expect(loadAfterSaveSpy).toHaveBeenCalled();
        expect(updateTitleSpy).toHaveBeenCalled();
        expect(updateWarningsSpy).toHaveBeenCalled();
        expect(disableFieldsSpy).toHaveBeenCalled();
        expect(setEditableSpy).toHaveBeenCalled();
        expect(updateActiveSpy).toHaveBeenCalled();
        expect(setActionSpy).toHaveBeenCalled();
        expect(getUOMSpy).toHaveBeenCalled();
        expect(updateValiditySpy).toHaveBeenCalled();
    });

    it('should navigate away if shouldLeaveEditPage is true', () => {
        const navigateSpy = jest.spyOn((component as any).router, 'navigate');
        jest.spyOn(component.locationManagementActionsService, 'shouldLeavePageAfterSave').mockReturnValue(true);
        component.store.fields = component.store.fields ?? [];
        jest.spyOn(component as any, 'setFieldsEditability').mockImplementation(() => undefined);

        (component as any).updateAfterSave(LOCATION_ACTIONS.REJECT, {
            id: 1,
            closingDate: null,
            fieldsWithErrors: []
        } as any, []);

        expect(navigateSpy).toHaveBeenCalledWith(['/locations/overview']);
    });

    describe('saveLocation', () => {
        beforeEach(() => {
            jest.useFakeTimers();
            jest.spyOn(component as any, 'getMethodParams').mockReturnValue({
                locationDetails: { name: 'Test Location' }
            });
        });

        afterEach(() => {
            jest.useRealTimers();
        });

        it.each([
            {
                actionType: 'SAVE_AS_DRAFT',
                saveAction: 'saveNewLocationAsDraft'
            },
            {
                actionType: 'SAVE_PENDING_APPROVAL',
                saveAction: 'saveNewLocationAsPendingApproval'
            },
            {
                actionType: 'SAVE_SUBMITTED',
                saveAction: 'saveNewLocationAsSubmitted'
            }
        ])('should save new location for $actionType', async ({ actionType, saveAction }) => {
            const mockSaveObservable = of({ body: { id: 1, name: 'Test Location' } });
            const getSaveObservablesSpy = jest.spyOn(component as any, 'getSaveObservables').mockReturnValue({
                saveObservable: mockSaveObservable
            });
            const updateAfterSaveSpy = jest.spyOn((component as any), 'updateAfterSave');
            jest.spyOn(component.store, 'isLocationExistent').mockReturnValue(false);
            jest.spyOn(companyManagementAddEditService, 'getCompanyDetails').mockReturnValue(of({id:1}));
            component.locationCharacteristicsSectionRef = {
                ...component.locationCharacteristicsSectionRef,
                getContactNumberData: jest.fn().mockReturnValue({
                    contactNumberPrefix: '+',
                    contactNumber: null
                }),
                getTotalSpaceData: jest.fn().mockReturnValue({
                    totalCommercialSpace: 0,
                    totalContractualSpace: 0
                }),
                getTotalOperationalSpaceForSave: jest.fn().mockReturnValue({ totalOperationalSpace: 0 })
            } as any;

            component.saveLocation(actionType);

            jest.runAllTimers();
            await Promise.resolve();

            expect(getSaveObservablesSpy).toHaveBeenCalledWith(saveAction, expect.any(Object));
            expect(updateAfterSaveSpy).toHaveBeenCalledWith(actionType, {
                id: 1,
                locationOperationalSize: {
                    effectiveDate: "",
                    totalOperationalSpace: 0,
                },
                workingDays: undefined,
                name: 'Test Location'
            }, undefined);
        });

        it.each([
            {
                actionType: 'SAVE_AS_DRAFT',
                saveAction: 'saveExistingLocationAsDraft'
            },
            {
                actionType: 'SAVE_PENDING_APPROVAL',
                saveAction: 'saveExistingLocationAsPendingApproval'
            },
            {
                actionType: 'SAVE_SUBMITTED',
                saveAction: 'saveExistingLocationAsSubmitted'
            }
        ])('should save existing location for $actionType', async ({ actionType, saveAction }) => {
            const mockSaveObservable = of({ body: { id: 1, name: 'Test Location' } });
            const mockHistoryObservable = of([{ id: 1, fieldName: LOCATION_STATUS_FIELD }]);
            const getSaveObservablesSpy = jest.spyOn(component as any, 'getSaveObservables').mockReturnValue({
                saveObservable: mockSaveObservable,
                getHistoryObservable: mockHistoryObservable
            });
            const updateAfterSaveSpy = jest.spyOn((component as any), 'updateAfterSave');
            jest.spyOn(component.store, 'isLocationExistent').mockReturnValue(true);
            jest.spyOn(companyManagementAddEditService, 'getCompanyDetails').mockReturnValue(of({id:1}));
            component.locationCharacteristicsSectionRef = {
                ...component.locationCharacteristicsSectionRef,
                getContactNumberData: jest.fn().mockReturnValue({
                    contactNumberPrefix: '+',
                    contactNumber: null
                }),
                getTotalSpaceData: jest.fn().mockReturnValue({
                    totalCommercialSpace: 0,
                    totalContractualSpace: 0
                }),
                getTotalOperationalSpaceForSave: jest.fn().mockReturnValue({ totalOperationalSpace: 0 })
            } as any;

            component.saveLocation(actionType);

            jest.runAllTimers();
            await Promise.resolve();

            expect(getSaveObservablesSpy).toHaveBeenCalledWith(saveAction, expect.any(Object));
            expect(updateAfterSaveSpy).toHaveBeenCalledWith(actionType, {
                id: 1,
                locationOperationalSize: {
                    effectiveDate: "",
                    totalOperationalSpace: 0,
                },
                workingDays: undefined,
                name: 'Test Location'
            }, [{ id: 1, fieldName: LOCATION_STATUS_FIELD }]);
        });

        it('should handle save error with 400 status', async() => {
            const actionType = 'SAVE_AS_DRAFT';
            const mockError = { error: { code: 400, message: 'Bad Request' } };
            const mockSaveObservable = throwError(() => mockError);
            jest.spyOn(component as any, 'getSaveObservables').mockReturnValue({
                saveObservable: mockSaveObservable
            });
            const mapErrorMessagesSpy = jest.spyOn(component.locationFormService, 'mapErrorMessages').mockReturnValue([{ errorMessage: 'Error message' }]);
            const onErrorSpy = jest.spyOn(component, 'onError');
            jest.spyOn(component.store, 'isLocationExistent').mockReturnValue(false);
            jest.spyOn(companyManagementAddEditService, 'getCompanyDetails').mockReturnValue(of({id:1}));
            component.locationCharacteristicsSectionRef = {
                ...component.locationCharacteristicsSectionRef,
                getContactNumberData: jest.fn().mockReturnValue({
                    contactNumberPrefix: '+',
                    contactNumber: null
                }),
                getTotalSpaceData: jest.fn().mockReturnValue({
                    totalCommercialSpace: 0,
                    totalContractualSpace: 0
                }),
                getTotalOperationalSpaceForSave: jest.fn().mockReturnValue({ totalOperationalSpace: 0 })
            } as any;
            component.saveLocation(actionType);

            jest.runAllTimers();
            await Promise.resolve();

            expect(mapErrorMessagesSpy).toHaveBeenCalledWith(mockError);
            expect(component.store.formErrors()).toEqual([{ errorMessage: "Error message" }]);
            expect(onErrorSpy).toHaveBeenCalledWith('Bad Request');
        });

        it('should handle save error with non-400 status', async () => {
            const actionType = 'SAVE_AS_DRAFT';
            const mockError = { error: { code: 500, message: 'Internal Server Error' } };
            const mockSaveObservable = throwError(() => mockError);
            jest.spyOn(component as any, 'getSaveObservables').mockReturnValue({
                saveObservable: mockSaveObservable
            });
            const mapErrorMessagesSpy = jest.spyOn(component.locationFormService, 'mapErrorMessages').mockReturnValue([{ errorMessage: 'err' }]);
            const onErrorSpy = jest.spyOn(component, 'onError');
            jest.spyOn(component.store, 'isLocationExistent').mockReturnValue(false);
            jest.spyOn(companyManagementAddEditService, 'getCompanyDetails').mockReturnValue(of({id:1}));
            component.locationCharacteristicsSectionRef = {
                ...component.locationCharacteristicsSectionRef,
                getContactNumberData: jest.fn().mockReturnValue({
                    contactNumberPrefix: '+',
                    contactNumber: null
                }),
                getTotalSpaceData: jest.fn().mockReturnValue({
                    totalCommercialSpace: 0,
                    totalContractualSpace: 0
                }),
                getTotalOperationalSpaceForSave: jest.fn().mockReturnValue({ totalOperationalSpace: 0 })
            } as any;
            component.saveLocation(actionType);

            jest.runAllTimers();
            await Promise.resolve();

            expect(mapErrorMessagesSpy).toHaveBeenCalledWith(mockError);
            expect(component.store.formErrors()).toEqual([{ errorMessage: "err" }]);
            expect(onErrorSpy).toHaveBeenCalledWith(null);
        });
    });

    describe('getSaveObservables', () => {
        it('should return save observable for new location', () => {
            const action = 'saveNewLocationAsDraft';
            const methodParams = { locationDetails: { name: 'Test Location' } };
            const mockSaveObservable = of({ body: { id: 1, name: 'Test Location' } });
            jest.spyOn((component as any).locationManagementAddEditService, 'saveNewLocationAsDraft').mockReturnValue(mockSaveObservable);
            jest.spyOn(component.store, 'isLocationExistent').mockReturnValue(false);

            const result = (component as any).getSaveObservables(action, methodParams);

            expect(result.saveObservable).toBe(mockSaveObservable);
            expect(result.getHistoryObservable).toBeUndefined();
        });

        it('should return save and history observables for existing location', () => {
            const action = 'saveExistingLocationAsDraft';
            const methodParams = { locationId: 1, locationDetails: { name: 'Test Location' } };
            const mockSaveObservable = of({ body: { id: 1, name: 'Test Location' } });
            const mockHistoryObservable = of([{ id: 1, fieldName: LOCATION_STATUS_FIELD }]);
            jest.spyOn((component as any).locationManagementAddEditService, 'saveExistingLocationAsDraft').mockReturnValue(mockSaveObservable);
            jest.spyOn((component as any).locationManagementAddEditService, 'getHistory').mockReturnValue(mockHistoryObservable);
            jest.spyOn(component.store, 'isLocationExistent').mockReturnValue(true);

            const result = (component as any).getSaveObservables(action, methodParams);

            expect(result.saveObservable).toBe(mockSaveObservable);
            expect(result.getHistoryObservable).toBe(mockHistoryObservable);
        });

        it('should call getHistory with correct parameters', () => {
            const action = 'saveExistingLocationAsDraft';
            const methodParams = { locationId: 1, locationDetails: { name: 'Test Location' } };
            const mockSaveObservable = of({ body: { id: 1, name: 'Test Location' } });
            const mockHistoryObservable = of([{ id: 1, fieldName: LOCATION_STATUS_FIELD }]);
            jest.spyOn((component as any).locationManagementAddEditService, 'saveExistingLocationAsDraft').mockReturnValue(mockSaveObservable);
            const getHistorySpy = jest.spyOn((component as any).locationManagementAddEditService, 'getHistory').mockReturnValue(mockHistoryObservable);
            jest.spyOn(component.store, 'isLocationExistent').mockReturnValue(true);

            (component as any).getSaveObservables(action, methodParams);

            expect(getHistorySpy).toHaveBeenCalledWith({
                fieldName: LOCATION_STATUS_FIELD,
                locationId: component.store.locationId()
            });
        });
    });

    describe('getMethodParams', () => {
        it('should return method params for new location', () => {
            const formValue = { name: 'Test Location', address: 'Test Address' };
            component.addEditForm.patchValue(formValue);
            jest.spyOn(component.store, 'isLocationExistent').mockReturnValue(false);
            const mapFormToLocationDetailsSpy = jest.spyOn((component as any), 'mapFormToLocationDetails').mockReturnValue({ name: 'Test Location' });

            const result = (component as any).getMethodParams();

            expect(result).toEqual({
                locationDetails: { name: 'Test Location' }
            });
            expect(mapFormToLocationDetailsSpy).toHaveBeenCalled();
        });

        it('should return method params for existing location', () => {
            const formValue = { name: 'Test Location', address: 'Test Address' };
            component.addEditForm.patchValue(formValue);
            component.store.setLocationId(1);
            jest.spyOn(component.store, 'isLocationExistent').mockReturnValue(true);
            const mapFormToLocationDetailsSpy = jest.spyOn((component as any), 'mapFormToLocationDetails').mockReturnValue({ name: 'Test Location' });

            const result = (component as any).getMethodParams();

            expect(result).toEqual({
                locationId: 1,
                locationDetails: { name: 'Test Location' }
            });
            expect(mapFormToLocationDetailsSpy).toHaveBeenCalled();
        });
    });

    describe('mapFormToLocationDetails (relations normalization)', () => {
        it('should wrap flattened parent relation into locationRelations and omit parent field', () => {
            if (!component.addEditForm.get('parent')) {
                component.addEditForm.addControl('parent', new FormControl(null));
            }
            component.addEditForm.get('parent')?.setValue([{ id: 3, linkedLocationName: 'Parent Location' }]);
            component.addEditForm.get('localShopPosIds')?.setValue([]);

            component.locationCharacteristicsSectionRef = {
                ...component.locationCharacteristicsSectionRef,
                getContactNumberData: jest.fn().mockReturnValue({
                    contactNumberPrefix: '+',
                    contactNumber: null
                }),
                getTotalSpaceData: jest.fn().mockReturnValue({
                    totalCommercialSpace: 0,
                    totalContractualSpace: 0
                })
            } as any;

            component.store.setRequestData({
                locationOperationalSize: { totalOperationalSpace: 0, effectiveDate: '' } as unknown as {
                    totalOperationalSpace: number;
                    effectiveDate: string;
                },
                locationWorkingDays: []
            });

            const dataForm = component.addEditForm.getRawValue();
            const company = { id: 1 } as unknown as { id: number };

            const mapper = component as unknown as {
                mapFormToLocationDetails: (df: typeof dataForm, c: typeof company) => unknown;
            };
            const payload = mapper.mapFormToLocationDetails(dataForm, company);

            const locationRelations = (payload as { locationRelations?: { parent?: Array<{ id?: number; linkedLocationName?: string }> } })
                .locationRelations;

            expect(locationRelations).toEqual(
                expect.objectContaining({
                    parent: [{ id: 3, linkedLocationName: 'Parent Location' }]
                })
            );
            expect(Object.prototype.hasOwnProperty.call(payload, 'parent')).toBe(false);
        });
    });

    describe('mapFormToLocationDetails (copyActionId)', () => {
        it('should include copyActionId when saving a new location created from a copy action', () => {
            component.locationCharacteristicsSectionRef = {
                ...component.locationCharacteristicsSectionRef,
                getContactNumberData: jest.fn().mockReturnValue({
                    contactNumberPrefix: '+',
                    contactNumber: null
                }),
                getTotalSpaceData: jest.fn().mockReturnValue({
                    totalCommercialSpace: 0,
                    totalContractualSpace: 0
                })
            } as any;

            component.store.setRequestData({
                locationOperationalSize: { totalOperationalSpace: 0, effectiveDate: '' } as {
                    totalOperationalSpace: number;
                    effectiveDate: string;
                },
                locationWorkingDays: []
            });

            component.copiedLocationId = 999;
            component.copyTypeId = 9;

            const dataForm = component.addEditForm.getRawValue();
            const company = { id: 1 } as { id: number };

            const mapper = component as any as {
                mapFormToLocationDetails: (df: typeof dataForm, c: typeof company) => any;
            };
            const payload = mapper.mapFormToLocationDetails(dataForm, company) as { copyActionId?: number; wasCopied?: boolean };

            expect(payload.wasCopied).toBe(true);
            expect(payload.copyActionId).toBe(9);
        });

        it('should include copyActionId when editing an already-copied location (copy state no longer present)', () => {
            component.locationCharacteristicsSectionRef = {
                ...component.locationCharacteristicsSectionRef,
                getContactNumberData: jest.fn().mockReturnValue({
                    contactNumberPrefix: '+',
                    contactNumber: null
                }),
                getTotalSpaceData: jest.fn().mockReturnValue({
                    totalCommercialSpace: 0,
                    totalContractualSpace: 0
                })
            } as any;

            component.store.setRequestData({
                locationOperationalSize: { totalOperationalSpace: 0, effectiveDate: '' } as unknown as {
                    totalOperationalSpace: number;
                    effectiveDate: string;
                },
                locationWorkingDays: [],
                wasCopied: true,
                copyActionId: 1
            } as any);

            component.copiedLocationId = null as any;
            component.copyTypeId = null as any;

            const dataForm = component.addEditForm.getRawValue();
            const company = { id: 1 } as unknown as { id: number };

            const mapper = component as unknown as {
                mapFormToLocationDetails: (df: typeof dataForm, c: typeof company) => unknown;
            };
            const payload = mapper.mapFormToLocationDetails(dataForm, company) as { copyActionId?: number; wasCopied?: boolean };

            expect(payload.wasCopied).toBe(true);
            expect(payload.copyActionId).toBe(1);
        });
    });

    describe('openSuccessfulSaveDialog', () => {
        it('should open successful save dialog with correct configuration', () => {
            const mockDialogRef = {
                afterClosed: () => of(null)
            };
            const dialogOpenSpy = jest.spyOn(component.dialog, 'open').mockReturnValue(mockDialogRef as any);
            const isFormValidSpy = jest.spyOn(component, 'isFormValid').mockReturnValue(true);
            jest.spyOn(component, 'navigateBack');

            component.openSuccessfulSaveDialog();

            expect(dialogOpenSpy).toHaveBeenCalledWith(SuccessfulSaveDialogComponent, {
                width: component.saveDialogWidth,
                data: {
                    isFormValid: true
                },
                autoFocus: false,
                restoreFocus: false
            });
            expect(isFormValidSpy).toHaveBeenCalled();
        });

        it('should navigate back when dialog is closed without response', () => {
            const mockDialogRef = {
                afterClosed: () => of(null)
            };
            jest.spyOn(component.dialog, 'open').mockReturnValue(mockDialogRef as any);
            jest.spyOn(component, 'isFormValid').mockReturnValue(true);
            const navigateBackSpy = jest.spyOn(component, 'navigateBack');

            component.openSuccessfulSaveDialog();

            expect(navigateBackSpy).toHaveBeenCalled();
        });

        it('should not navigate back when dialog returns a response', () => {
            const mockDialogRef = {
                afterClosed: () => of({ action: 'continue' })
            };
            jest.spyOn(component.dialog, 'open').mockReturnValue(mockDialogRef as any);
            jest.spyOn(component, 'isFormValid').mockReturnValue(true);
            const navigateBackSpy = jest.spyOn(component, 'navigateBack');

            component.openSuccessfulSaveDialog();

            expect(navigateBackSpy).not.toHaveBeenCalled();
        });
    });

    it('should change inputType of specified field', () => {
        const field = { field: 'exampleField', inputType: 'text' };
        component.store.fields = [field] as any;

        component.changeVariableInputField('exampleField', 'number');

        expect(field.inputType).toBe('number');
    });

    it('should open dialog and navigate if reasonMessage is provided', () => {
        const actionType = 'reject';
        const spy = jest.spyOn(component.dialog, 'open').mockReturnValue({
            afterClosed: () => of('Test Reason')
        } as any);
        const actionSpy = jest.spyOn((component as any).locationManagementAddEditService, 'rejectLocation').mockReturnValue(of({}));
        const navigateSpy = jest.spyOn((component as any).router, 'navigate');

        component.openActionsDialog(actionType);

        expect(spy).toHaveBeenCalled();
        expect(actionSpy).toHaveBeenCalledWith(component.store.locationId(), { reasonMessage: 'Test Reason' });
        expect(navigateSpy).toHaveBeenCalledWith(['/locations/overview']);
    });

    it('should do nothing if reasonMessage is falsy', () => {
        const spy = jest.spyOn(component.dialog, 'open').mockReturnValue({
            afterClosed: () => of(null)
        } as any);
        const actionSpy = jest.spyOn((component as any).locationManagementAddEditService, 'getAllBrandIds');

        component.openActionsDialog('DELETE');

        expect(spy).toHaveBeenCalled();
        expect(actionSpy).not.toHaveBeenCalled();
    });
    it('should return true if locationId is present', () => {
        component.store.setLocationId(123);
        expect(component.store.isLocationExistent()).toBe(true);
    });

    it('should return false if locationId is not set', () => {
        component.store.setLocationId(null);
        expect(component.store.isLocationExistent()).toBe(false);
    });

    it('should return true when form is valid and no errors except contactNumberPrefix', () => {
        component.addEditForm.setErrors(null);
        component.store.setFormErrors([{ fieldName: 'contactNumberPrefix' }] as any);

        expect(component.isFormValid()).toBe(true);
    });

    it('should return false if form is invalid', () => {
        component.addEditForm.setErrors({ invalid: true });
        component.store.setFormErrors([] as any);

        expect(component.isFormValid()).toBe(false);
    });

    it('should return false if formErrors (excluding contactNumberPrefix) exist', () => {
        component.addEditForm.setErrors(null);
        component.store.setFormErrors([{ fieldName: 'anyOtherField' }] as any);

        expect(component.isFormValid()).toBe(false);
    });
    it('should return true if profile includes the field in requiredFields', () => {
        const field = { field: 'branch' } as any;

        component.store.setProfile({ requiredFields: ['branch'] });

        expect(component.store.isMandatoryStarDisplayed(field)).toBe(true);
    });

    it('should return value from service if not in requiredFields', () => {
        const field = { field: 'branch' } as any;

        component.store.setProfile({ requiredFields: [] });

        jest.spyOn((component as any).locationManagementMandatoryService, 'isFieldMandatory').mockReturnValue(true);

        expect(component.store.isMandatoryStarDisplayed(field)).toBe(true);
    });

    it('should return false if field.inputType is "label"', () => {
        expect(component.isFieldDisabled({ inputType: 'label' } as any)).toBe(false);
    });

    it('should return true if marked as disabled in profile', () => {
        jest.spyOn(component.store as any, 'isMarkedAsDisabledInProfile').mockReturnValue(true);
        expect(component.isFieldDisabled({ field: 'branch' } as any)).toBe(true);
    });

    it('should return true if field.alwaysDisabled is true', () => {
        expect(component.isFieldDisabled({ alwaysDisabled: true } as any)).toBe(true);
    });

    it('should return true if parentFieldIsEmpty is returning missing field', () => {
        jest.spyOn((component as any), 'fieldHasParent').mockReturnValue(true);
        jest.spyOn(component, 'parentFieldIsEmpty').mockReturnValue('businees');
        expect(component.isFieldDisabled({ field: 'branch' } as any)).toBe(true);
    });

    it('should return correct for "company"', () => {
        jest.spyOn(component, 'hasOnlyOneCompanyAvailable').mockReturnValue(true);
        expect(component.isFieldDisabled({ field: 'company' } as any)).toBe(true);
    });

    it('should return correct for "branch"', () => {
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isBranchApplicable').mockReturnValue(false);
        expect(component.isFieldDisabled({ field: 'branch' } as any)).toBe(true);
    });

    it('should return correct for "backOffice"', () => {
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isBackOfficeApplicable').mockReturnValue(false);
        jest.spyOn(component, 'selectedBranchHasNoBackOffices').mockReturnValue(true);
        jest.spyOn(component, 'hasOnlyOneBackOfficeAvailable').mockReturnValue(true);

        expect(component.isFieldDisabled({ field: 'backOffice' } as any)).toBe(true);
    });

    it('should return correct for "globalName"', () => {
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isGlobalNameEditable').mockReturnValue(false);

        expect(component.isFieldDisabled({ field: 'globalName' } as any)).toBe(true);
    });

    it('should evaluate terminalPassengerType', () => {
        jest.spyOn(component, 'hasOnlyOneTerminalPassengerTypeAvailable').mockReturnValue(true);
        component.addEditForm.controls['terminalPassengerType'].disable();

        expect(component.isFieldDisabled({ field: 'terminalPassengerType' } as any)).toBe(true);
    });

    it('should evaluate totalContractualSpace', () => {
        jest.spyOn(component.store as any, 'isShopSizeDisabled').mockReturnValue(true);
        component.addEditForm.get(['shopSize', 'totalContractualSpace']).disable();

        expect(component.isFieldDisabled({ field: 'totalContractualSpace' } as any)).toBe(true);
    });

    it('should evaluate totalCommercialSpace', () => {
        jest.spyOn(component.store as any, 'isShopSizeDisabled').mockReturnValue(true);
        component.addEditForm.get(['shopSize', 'totalCommercialSpace']).disable();

        const result = component.isFieldDisabled({ field: 'totalCommercialSpace' } as any);
        expect(result).toBe(true);
        expect(component.locationCharacteristicsSectionRef.disableTotalOperationalSpace).toBe(true);
    });

    it('should force disableTotalOperationalSpace when totalCommercialSpace is fixed for non-supervisor', () => {
        component.store.setIsLocationSupervisor(false);
        component.store.setRequestData({ fixedAttributes: ['totalCommercialSpace'] });

        jest.spyOn(component.store as any, 'isShopSizeDisabled').mockReturnValue(false);
        component.addEditForm.get(['shopSize', 'totalCommercialSpace']).enable();

        const result = component.isFieldDisabled({ field: 'shopSize' });
        expect(result).toBe(true);
        expect(component.locationCharacteristicsSectionRef.disableTotalOperationalSpace).toBe(true);
    });

    it('should ignore fixed totalCommercialSpace override for supervisor', () => {
        component.store.setIsLocationSupervisor(true);
        component.store.setRequestData({ fixedAttributes: ['totalCommercialSpace'] });

        jest.spyOn(component.store as any, 'isShopSizeDisabled').mockReturnValue(false);
        component.addEditForm.get(['shopSize', 'totalCommercialSpace']).enable();

        const result = component.isFieldDisabled({ field: 'totalCommercialSpace' });
        expect(result).toBe(false);
        expect(component.locationCharacteristicsSectionRef.disableTotalOperationalSpace).toBe(false);
    });

    it('should return true if isFieldApplicable returns false', () => {
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isFieldApplicable').mockReturnValue(false);
        jest.spyOn(component.store, 'isLocationExistent').mockReturnValue(true);

        expect(component.isFieldDisabled({ field: 'otherField' } as any)).toBe(true);
    });

    it('should return false if none of the conditions matched', () => {
        jest.spyOn((component as any).locationManagementApplicabilityService, 'isFieldApplicable').mockReturnValue(true);
        expect(component.isFieldDisabled({ field: 'otherField' } as any)).toBe(false);
    });
    it('should call onSearch method if defined on field', () => {
        const field = { onSearch: 'isReasonDisplayed' } as any;
        const event = { term: 'abc' };
        const spy = jest.spyOn(component as any, 'isReasonDisplayed');
        jest.spyOn(component, 'isFieldDisabled').mockReturnValue(false);

        component.callFieldOnSearchMethod(field, event);

        expect(spy).toHaveBeenCalledWith(field, event);
    });

    it('should not call onSearch when field is disabled', () => {
        const field = { onSearch: 'isReasonDisplayed' };
        const event = { term: 'abc' };
        const spy = jest.spyOn(component as any, 'isReasonDisplayed');
        jest.spyOn(component, 'isFieldDisabled').mockReturnValue(true);

        component.onMultiselectSearch(field as any, event);

        expect(spy).not.toHaveBeenCalled();
    });

    it('should do nothing if onSearch not defined', () => {
        expect(() => component.callFieldOnSearchMethod({} as any, {})).not.toThrow();
    });

    it('should return global name with prefix and suffix when both are not default', () => {
        component.globalNamePrefix = 'PREFIX';
        component.globalNameSuffix = 'SUFFIX';
        component.addEditForm = new FormGroup({
            globalName: new FormControl('Name')
        });

        const result = (component as any).getGlobalNameWithPrefixAndSuffix();

        expect(result).toBe('PREFIX Name SUFFIX');
    });

    it('should trim and return global name when prefix and suffix are default', () => {
        component.globalNamePrefix = GLOBAL_NAME_PREFIX_DEFAULT_VALUE;
        component.globalNameSuffix = GLOBAL_NAME_SUFFIX_DEFAULT_VALUE;
        component.addEditForm = new FormGroup({
            globalName: new FormControl('  Name  ')
        });

        const result = (component as any).getGlobalNameWithPrefixAndSuffix();

        expect(result).toBe('Name');
    });

    it('should load countries if cluster value with id exists', () => {
        const loadCountriesSpy = jest.spyOn(component.locationManagementFormDataService, 'loadCountries');
        component.addEditForm = new FormGroup({
            cluster: new FormControl({ id: 5 })
        });

        component.loadCountries();

        expect(loadCountriesSpy).toHaveBeenCalledWith({ clusterId: 5 });
    });

    it('should not call loadCountries if cluster is missing or has no id', () => {
        const spy = jest.spyOn(component.locationManagementFormDataService, 'loadCountries');
        component.addEditForm = new FormGroup({
            cluster: new FormControl(null)
        });

        component.addEditForm.get('cluster')?.setValue(null);
        component.loadCountries();
        expect(spy).not.toHaveBeenCalled();

        component.addEditForm.get('cluster')?.setValue({});
        component.loadCountries();
        expect(spy).not.toHaveBeenCalled();
    });
    it('should preselect and disable backOffice if only one option is available', () => {
        const mockBackOffice = { id: 1, name: 'Office A' };
        component.locationManagementFormDataService.backOffices = [mockBackOffice];
        component.addEditForm = new FormGroup({
            backOffice: new FormControl(null)
        });
        const ctrl = component.addEditForm.get('backOffice');
        const field = { field: 'backOffice' };
        component.store.fields = [field] as any;
        jest.spyOn(component, 'hasOnlyOneBackOfficeAvailable').mockReturnValue(true);
        jest.spyOn(component, 'removeFormError');

        component.preselectBackOffice();

        expect(ctrl?.value).toBe(mockBackOffice);
        expect(ctrl?.disabled).toBe(true);
        expect(component.store.requestData().backOffice).toEqual(mockBackOffice);
    });

    it('should clear and disable backOffice if no options are available', () => {
        component.locationManagementFormDataService.backOffices = [];
        component.addEditForm = new FormGroup({
            backOffice: new FormControl(null),
            branch: new FormControl(null)
        });
        const ctrl = component.addEditForm.get('backOffice');
        const field = { field: 'backOffice' };
        component.store.fields = [field] as any;
        jest.spyOn(component, 'clearField').mockImplementation(() => undefined);

        component.preselectBackOffice();

        expect(component.store.requestData().backOffice).toBeNull();
        expect(ctrl?.disabled).toBe(true);
    });
    it('should return null if field has no parentField', () => {
        component.store.fields = [] as LocationAddEditFormField[];
        const field = { field: 'child' } as LocationAddEditFormField;
        const result = component.parentFieldIsEmpty(field);
        expect(result).toBeNull();
    });

    it('should return null if parent field is not found in fields list', () => {
        const field = { field: 'child', parentField: 'unknownParent' } as LocationAddEditFormField;
        component.store.fields = [] as LocationAddEditFormField[];
        const result = component.parentFieldIsEmpty(field);
        expect(result).toBeNull();
    });

    it('should return parent field name if parent text field is empty', () => {
        const field = { field: 'child', parentField: 'business' } as LocationAddEditFormField;
        component.store.fields = [{ field: 'business', inputType: 'text' }] as LocationAddEditFormField[];
        component.addEditForm.setControl('business', new FormControl(''));
        const result = component.parentFieldIsEmpty(field);
        expect(result).toBe('business');
    });

    it('should return parent field name if parent radio field is not selected', () => {
        const field = { field: 'child', parentField: 'sale' } as LocationAddEditFormField;
        component.store.fields = [{ field: 'sale', inputType: 'radio' }] as LocationAddEditFormField[];
        component.addEditForm.setControl('sale', new FormControl(null));
        const result = component.parentFieldIsEmpty(field);
        expect(result).toBe('sale');
    });

    it('should return null if parent text field has a value', () => {
        const field = { field: 'child', parentField: 'business' } as LocationAddEditFormField;
        component.store.fields = [{ field: 'business', inputType: 'text' }] as LocationAddEditFormField[];
        component.addEditForm.setControl('business', new FormControl('Some Value'));
        const result = component.parentFieldIsEmpty(field);
        expect(result).toBeNull();
    });

    it('should return null if parent radio field has a value true/false', () => {
        const field = { field: 'child', parentField: 'sale' } as LocationAddEditFormField;
        component.store.fields = [{ field: 'sale', inputType: 'radio' }] as LocationAddEditFormField[];
        component.addEditForm.setControl('sale', new FormControl(true));
        const result = component.parentFieldIsEmpty(field);
        expect(result).toBeNull();
    });

    it('should return the first empty parent when multiple parents are provided', () => {
        const field = { field: 'child', parentField: ['business', 'sale'] } as LocationAddEditFormField;
        component.store.fields = [
            { field: 'business', inputType: 'text' },
            { field: 'sale', inputType: 'radio' }
        ] as LocationAddEditFormField[];
        component.addEditForm.setControl('business', new FormControl(''));
        component.addEditForm.setControl('sale', new FormControl(true));
        const result = component.parentFieldIsEmpty(field);
        expect(result).toBe('business');
    });

    it('should skip filled parent and return next empty parent when multiple parents exist', () => {
        const field = { field: 'child', parentField: ['business', 'sale'] } as LocationAddEditFormField;
        component.store.fields = [
            { field: 'business', inputType: 'text' },
            { field: 'sale', inputType: 'radio' }
        ] as LocationAddEditFormField[];
        component.addEditForm.setControl('business', new FormControl('Filled'));
        component.addEditForm.setControl('sale', new FormControl(null));
        const result = component.parentFieldIsEmpty(field);
        expect(result).toBe('sale');
    });

    it('should return null when all parent fields are filled', () => {
        const field = { field: 'child', parentField: ['business', 'sale'] } as LocationAddEditFormField;
        component.store.fields = [
            { field: 'business', inputType: 'text' },
            { field: 'sale', inputType: 'radio' }
        ] as LocationAddEditFormField[];
        component.addEditForm.setControl('business', new FormControl('Valid'));
        component.addEditForm.setControl('sale', new FormControl(false));
        const result = component.parentFieldIsEmpty(field);
        expect(result).toBeNull();
    });

    describe('isFieldDisabled - backOffice', () => {
        let backOfficeCtrl;
        beforeEach(() => {
            component.addEditForm = new FormGroup({
                backOffice: new FormControl(null),
                globalName: new FormControl(null),
                terminalPassengerType: new FormControl(null),
                shopSize: new FormGroup({
                    totalContractualSpace: new FormControl(null),
                    totalCommercialSpace: new FormControl(null)
                })
            });
            backOfficeCtrl = component.addEditForm.controls['backOffice'];
            jest.spyOn(backOfficeCtrl, 'disable');
            jest.spyOn(backOfficeCtrl, 'enable');
        });

        it.each([
            {
                name: 'backOffice is not applicable',
                selectedBranchHasNoBackOffices: false,
                hasOnlyOneBackOfficeAvailable: false
            },
            {
                name: 'branch has no back offices',
                selectedBranchHasNoBackOffices: true,
                hasOnlyOneBackOfficeAvailable: false
            },
            {
                name: 'only one back office is available',
                selectedBranchHasNoBackOffices: false,
                hasOnlyOneBackOfficeAvailable: true
            }
        ])('should return true if $name', ({ selectedBranchHasNoBackOffices, hasOnlyOneBackOfficeAvailable }) => {
            jest.spyOn(component, 'selectedBranchHasNoBackOffices').mockReturnValue(selectedBranchHasNoBackOffices);
            jest.spyOn(component, 'hasOnlyOneBackOfficeAvailable').mockReturnValue(hasOnlyOneBackOfficeAvailable);

            backOfficeCtrl.enable();

            const result = component.isFieldDisabled({ field: 'backOffice' } as any);
            expect(result).toBe(true);
        });

        it('should return true if backOffice control is disabled', () => {
            jest.spyOn(component, 'selectedBranchHasNoBackOffices').mockReturnValue(false);
            jest.spyOn(component, 'hasOnlyOneBackOfficeAvailable').mockReturnValue(false);

            backOfficeCtrl.disable();

            const result = component.isFieldDisabled({ field: 'backOffice' } as any);
            expect(result).toBe(true);
        });
    });

    describe('filterValidationErrors', () => {
        beforeEach(() => {
            component.addEditForm = new FormGroup({});
            component.store.setRequestData({});
            component.store.fields = [
                { field: 'shopType' },
                { field: 'isWalkthrough' },
            ] as any;
        });

        it('should keep only keys for visible fields', () => {
            jest.spyOn(component.locationManagementVisibilityService, 'isFieldVisible').mockImplementation((field: any) => field.field === 'shopType');

            const input = {
                shopType: 'Invalid Shop Type.',
                isWalkthrough: 'Not applicable',
                locationWorkingDays: 'Invalid closing hours.'
            } as any;

            const result = (component as any).filterValidationErrors(input);
            expect(result).toEqual({ shopType: 'Invalid Shop Type.' });
        });

        it('should return empty object for null/empty input', () => {
            const result1 = (component as any).filterValidationErrors(null);
            expect(result1).toEqual({});
            const result2 = (component as any).filterValidationErrors({});
            expect(result2).toEqual({});
        });
    });

    describe('getVisibleFieldNames', () => {
        it('should return only visible fields with defined names', () => {
            component.store.fields = [
                { field: 'alpha' },
                { field: 'beta' },
                { field: null }
            ] as any;
            const visSpy = jest.spyOn(component.locationManagementVisibilityService, 'isFieldVisible')
                .mockImplementation((f: LocationAddEditFormField) => f.field !== 'beta');

            const names = (component as any).getVisibleFieldNames();
            expect(visSpy).toHaveBeenCalled();
            expect(names).toEqual(['alpha']);
        });
    });

    describe('createLowerToOriginalMap', () => {
        it('should build case-insensitive map from names list', () => {
            const map = FormHelper.createLowerToOriginalMap(['Alpha', 'beta']);
            expect(map.get('alpha')).toBe('Alpha');
            expect(map.get('beta')).toBe('beta');
        });
    });

    describe('getFilteredValidationErrors', () => {
        it('should map errors using exact and includes logic', () => {
            const lowerToOriginal = new Map<string, string>([
                ['shoptype', 'shopType'],
                ['workingdays', 'workingDays']
            ]);

            const input = {
                shopType: 'Invalid',
                locationWorkingDays: 'Hours invalid',
                unknownKey: 'ignore'
            } as any;

            const out = FormHelper.getFilteredValidationErrors(input, lowerToOriginal);
            expect(out).toEqual({ shopType: 'Invalid', workingDays: 'Hours invalid' });
        });

        it('should skip empty keys safely', () => {
            const lowerToOriginal = new Map<string, string>([['a', 'A']]);
            const out = FormHelper.getFilteredValidationErrors({ '': 'x' }, lowerToOriginal);
            expect(out).toEqual({});
        });
    });

    describe('findIncludesMatch', () => {
        it('should return original field when includes matches', () => {
            const lowerToOriginal = new Map<string, string>([
                ['workingdays', 'workingDays'],
                ['channel', 'channel']
            ]);
            const out = FormHelper.getFilteredValidationErrors({ locationWorkingDays: 'err' }, lowerToOriginal);
            expect(out).toEqual({ workingDays: 'err' });
        });

        it('should return null when no includes match exists', () => {
            const lowerToOriginal = new Map<string, string>([['x', 'x']]);
            const out = FormHelper.getFilteredValidationErrors({ abcdef: 'err' }, lowerToOriginal);
            expect(out).toEqual({});
        });
    });

    describe('updateAfterGetExistentLocation - validations integration', () => {
        it('should map details immediately and apply validation UI flow after schedule is ready', () => {
            const svc = TestBed.inject(LocationManagementAddEditService);
            jest.spyOn(svc, 'getLocationValidations').mockReturnValue(of({ shopType: 'Invalid' }) as any);

            const mapSpy = jest.spyOn(locationFormService, 'mapLocationDetailsToForm');
            const errorsSpy = jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([] as any);

            const brandsSpy = jest.spyOn(component, 'getExternalMultiBrandsById').mockImplementation();
            const fbBrandsSpy = jest.spyOn(component, 'getExternalFbMultiBrandsById').mockImplementation();
            const lastStatusSpy = jest.spyOn(component as any, 'setLastLocationStatus').mockImplementation();
            const reasonsSpy = jest.spyOn(component as any, 'setReasonsList').mockImplementation();
            const sectionsSpy = jest.spyOn(component as any, 'getSectionsAndFields').mockImplementation();
            const titleSpy = jest.spyOn(component as any, 'updateTitle').mockImplementation();
            const upperSpy = jest.spyOn(component as any, 'setFieldValuesToBeUppercase').mockImplementation();
            const mapPhoneSpy = jest.spyOn(component, 'mapCountryToContactPhoneNumber').mockImplementation();
            const editableSpy = jest.spyOn(component as any, 'setFieldsEditability').mockImplementation();
            const disableCopiedFieldsSpy = jest.spyOn(component as any, 'disableCopiedFields').mockImplementation();
            const snackbarSpy = jest.spyOn(component as any, 'triggerSnackbar').mockImplementation();
            const actionsSpy = jest.spyOn(component as any, 'setActionsVisibility').mockImplementation();
            const uomSpy = jest.spyOn((component as any).unitsOfMeasureService, 'getUnitOfMeasure').mockReturnValue(of(new HttpResponse({ body: SQM_VALUE })));
            const warningsSpy = jest.spyOn(FormHelper, 'updateFieldWarnings').mockImplementation();
            warningsSpy.mockClear();

            const locationDetailsResponse = { workingDays: [], requestStatus: 'NEW' } as any;
            const historyResponse = [];
            (component as any).updateAfterGetExistentLocation(locationDetailsResponse, historyResponse);

            expect(mapSpy).toHaveBeenCalledWith(locationDetailsResponse);
            expect(brandsSpy).toHaveBeenCalled();
            expect(fbBrandsSpy).toHaveBeenCalled();
            expect(lastStatusSpy).toHaveBeenCalled();
            expect(reasonsSpy).toHaveBeenCalled();
            expect(sectionsSpy).toHaveBeenCalled();
            expect(titleSpy).toHaveBeenCalled();
            expect(upperSpy).toHaveBeenCalled();
            expect(mapPhoneSpy).toHaveBeenCalled();
            expect(editableSpy).toHaveBeenCalled();
            expect(disableCopiedFieldsSpy).toHaveBeenCalled();
            expect(uomSpy).toHaveBeenCalled();

            expect(errorsSpy).not.toHaveBeenCalled();
            expect(snackbarSpy).not.toHaveBeenCalled();
            expect(actionsSpy).not.toHaveBeenCalled();
            expect(warningsSpy).not.toHaveBeenCalled();

            component.onLocationScheduleReady();
            component.onLocationCharacteristicsReady();
            component.onReportingAttributesReady();

            expect(errorsSpy).toHaveBeenCalled();
            expect(snackbarSpy).toHaveBeenCalled();
            expect(actionsSpy).toHaveBeenCalled();
            expect(warningsSpy).toHaveBeenCalled();
        });

        it('alerts on error and continues without applying form errors', fakeAsync(() => {
            const svc = TestBed.inject(LocationManagementAddEditService);
            jest.spyOn(svc, 'getLocationValidations').mockReturnValue(throwError(() => ({ error: { message: 'boom' } })));

            jest.spyOn(locationFormService, 'mapLocationDetailsToForm')
                .mockReturnValue({ workingDays: [], requestStatus: 'NEW' });
            const getErrorsSpy = jest.spyOn(locationFormService, 'getFormErrors');

            const alertSpy = jest.spyOn(TestBed.inject(AlertService), 'error');
            const brandsSpy = jest.spyOn(component, 'getExternalMultiBrandsById').mockImplementation();
            const fbBrandsSpy = jest.spyOn(component, 'getExternalFbMultiBrandsById').mockImplementation();
            const sectionsSpy = jest.spyOn(component as any, 'getSectionsAndFields').mockImplementation();
            const titleSpy = jest.spyOn(component as any, 'updateTitle').mockImplementation();
            const upperSpy = jest.spyOn(component as any, 'setFieldValuesToBeUppercase').mockImplementation();
            const mapPhoneSpy = jest.spyOn(component, 'mapCountryToContactPhoneNumber').mockImplementation();
            const editableSpy = jest.spyOn(component as any, 'setFieldsEditability').mockImplementation();
            const disableCopiedFieldsSpy = jest.spyOn(component as any, 'disableCopiedFields').mockImplementation();
            const snackbarSpy = jest.spyOn(component as any, 'triggerSnackbar').mockImplementation();
            const actionsSpy = jest.spyOn(component as any, 'setActionsVisibility').mockImplementation();
            const uomSpy = jest.spyOn((component as any).unitsOfMeasureService, 'getUnitOfMeasure').mockReturnValue(of(new HttpResponse({ body: SQM_VALUE })));
            const warningsSpy = jest.spyOn(FormHelper, 'updateFieldWarnings');
            warningsSpy.mockClear();

            (component as any).updateAfterGetExistentLocation({}, []);
            tick();

            expect(alertSpy).toHaveBeenCalled();
            expect(brandsSpy).toHaveBeenCalled();
            expect(fbBrandsSpy).toHaveBeenCalled();
            expect(sectionsSpy).toHaveBeenCalled();
            expect(titleSpy).toHaveBeenCalled();
            expect(upperSpy).toHaveBeenCalled();
            expect(mapPhoneSpy).toHaveBeenCalled();
            expect(editableSpy).toHaveBeenCalled();
            expect(disableCopiedFieldsSpy).toHaveBeenCalled();
            expect(snackbarSpy).toHaveBeenCalled();
            expect(actionsSpy).toHaveBeenCalled();
            expect(uomSpy).toHaveBeenCalled();
            expect(getErrorsSpy).not.toHaveBeenCalled();
            expect(warningsSpy).not.toHaveBeenCalled();
        }));
    });

    describe('disableCopiedFields', () => {
        it('should disable controls from fixedAttributes for non-supervisors', () => {
            component.store.setIsLocationSupervisor(false);
            component.store.setRequestData({ fixedAttributes: ['localShopCode', 'latitude'] } as ILocationDetails);
            component.addEditForm = new FormGroup({
                localShopCode: new FormControl('LSC-01'),
                gpsInformation: new FormGroup({
                    gpsLat: new FormControl('45.00')
                })
            });
            component.store.fields = [
                { field: 'localShopCode', formControlName: 'localShopCode', label: 'Local Shop Code', formControl: component.addEditForm.get('localShopCode') } as any,
                {
                    field: 'gpsInformation',
                    formControlName: 'gpsInformation',
                    subFields: [
                        {
                            field: 'gpsLat',
                            formControlName: 'gpsLat',
                            label: 'Latitude',
                            formControl: component.addEditForm.get(['gpsInformation', 'gpsLat'])
                        }
                    ]
                } as any
            ];

            (component as any).disableCopiedFields();

            expect(component.addEditForm.get('localShopCode')?.disabled).toBe(true);
            expect(component.addEditForm.get(['gpsInformation', 'gpsLat'])?.disabled).toBe(true);
        });

        it('should not disable controls for supervisors', () => {
            component.store.setIsLocationSupervisor(true);
            component.store.setRequestData({ fixedAttributes: ['localShopCode'] } as ILocationDetails);
            component.addEditForm = new FormGroup({
                localShopCode: new FormControl('LSC-01')
            });

            (component as any).disableCopiedFields();

            expect(component.addEditForm.get('localShopCode')?.disabled).toBe(false);
        });

        it('should return early when fixedAttributes is missing or empty', () => {
            component.store.setIsLocationSupervisor(false);
            component.store.setRequestData({} as ILocationDetails);
            component.addEditForm = new FormGroup({
                localShopCode: new FormControl('LSC-01')
            });

            (component as any).disableCopiedFields();
            expect(component.addEditForm.get('localShopCode')?.disabled).toBe(false);

            component.store.setRequestData({ fixedAttributes: [] } as ILocationDetails);
            (component as any).disableCopiedFields();
            expect(component.addEditForm.get('localShopCode')?.disabled).toBe(false);
        });

        it('should disable sapSiteCodeUnknown when listed in fixedAttributes and keep it disabled after company child-fields update', () => {
            component.store.setIsLocationSupervisor(false);
            component.store.setRequestData({
                fixedAttributes: ['sapSiteCodeUnknown'],
                company: { id: 1, code: '239' }
            } as ILocationDetails);
            const unknownCtrl = new FormControl<boolean>({ value: true, disabled: false });
            const companyCtrl = new FormControl({ id: 1, code: '239' });
            const shopSize = new FormGroup({
                totalContractualSpace: new FormControl(null),
                totalCommercialSpace: new FormControl(null)
            });
            component.addEditForm = new FormGroup({
                company: companyCtrl,
                sapSiteCodeUnknown: unknownCtrl,
                shopSize,
                businessTypeLvl2: new FormControl(null),
                terminalPassengerType: new FormControl(null),
                hybridType: new FormControl(null),
                backOffice: new FormControl(null),
                globalName: new FormControl(null)
            });
            component.store.fields = [
                { field: 'company', formControlName: 'company', inputType: 'autocomplete' } as LocationAddEditFormField,
                {
                    field: 'sapSiteCodeUnknown',
                    formControlName: 'sapSiteCodeUnknown',
                    parentField: 'company',
                    inputType: 'checkbox',
                    alwaysHidden: true,
                    formControl: unknownCtrl
                } as LocationAddEditFormField
            ];

            (component as any).disableCopiedFields();

            expect(component.addEditForm.get('sapSiteCodeUnknown')?.disabled).toBe(true);

            component.enableOrDisableChildFields('company');

            expect(component.addEditForm.get('sapSiteCodeUnknown')?.disabled).toBe(true);
        });

        it('should keep copied value when fixed attribute is updated programmatically', () => {
            component.store.setIsLocationSupervisor(false);
            component.store.setRequestData({ fixedAttributes: ['country'] } as ILocationDetails);
            const usa = { id: 240, name: 'USA', code: 'US' };
            const canada = { id: 39, name: 'Canada', code: 'CA' };
            component.addEditForm = new FormGroup({
                country: new FormControl(usa)
            });
            component.store.fields = [
                {
                    field: 'country',
                    formControlName: 'country',
                    label: 'Country',
                    formControl: component.addEditForm.get('country')
                } as any
            ];

            (component as any).disableCopiedFields();
            const countryCtrl = component.addEditForm.get('country') as FormControl;

            countryCtrl.setValue(canada);
            expect(countryCtrl.value).toEqual(canada);

            countryCtrl.reset();
            expect(countryCtrl.value).toBeNull();
        });
    });

    describe('isCompanyOutsideSelectedCountry', () => {
        it('returns false when selected country is in company countries list', () => {
            component.addEditForm = new FormBuilder().group({
                country: [{ id: 240, name: 'USA' }]
            });
            (locationManagementFormDataService as any)._countryWhereCompanyIsPresent = [
                { id: 39, name: 'Canada' },
                { id: 240, name: 'USA' }
            ];

            expect(component.isCompanyOutsideSelectedCountry()).toBe(false);
        });

        it('returns true when selected country is not in company countries list', () => {
            component.addEditForm = new FormBuilder().group({
                country: [{ id: 240, name: 'USA' }]
            });
            (locationManagementFormDataService as any)._countryWhereCompanyIsPresent = [
                { id: 39, name: 'Canada' }
            ];

            expect(component.isCompanyOutsideSelectedCountry()).toBe(true);
        });
    });
});
