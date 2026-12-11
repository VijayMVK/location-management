import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationManagementAddEditComponent } from '../location-management-add-edit.component';
import { ReactiveFormsModule, FormsModule, UntypedFormBuilder, FormControl } from '@angular/forms';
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
import { ILocationHistory } from 'app/shared/models/location-management-response-models';
import { provideHttpClient } from '@angular/common/http';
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
import { MandatoryForDraftService } from 'app/core/features/location-size/services/mandatory-for-draft.service';
import { LocationManagementAddEditStoreService, BaseLocationManagementAddEditStoreService } from '../location-management-add-edit.store.service';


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

describe('LocationManagementAddEditComponent', () => {
    let component: LocationManagementAddEditComponent;
    let fixture: ComponentFixture<LocationManagementAddEditComponent>;

    const ensureMinimalFormAndFields = (requestData: ILocationDetails = REQUEST_DATA): void => {
        // Override controls that need specific values for these tests (region, localShopCode,
        // sapSiteCode, erpType are not always present in REQUEST_DATA or need variant values).
        component.addEditForm.get('region').setValue(requestData.region ?? null, { emitEvent: false });
        component.addEditForm.get('localShopCode').setValue(requestData.localShopCode ?? null, { emitEvent: false });
        component.addEditForm.get('sapSiteCode').setValue(requestData.sapSiteCode ?? null, { emitEvent: false });
        component.addEditForm.get('erpType').setValue((requestData as any).erpType ?? null, { emitEvent: false });
        component.addEditForm.get('globalName').setValue(requestData.globalName ?? null, { emitEvent: false });
    };

    const initComponentWithRequestData = (requestData: ILocationDetails = REQUEST_DATA): void => {
        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(requestData));
        jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY));
        jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
        jest.spyOn(locationFormService, 'getFormErrors').mockReturnValue([]);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });

        component.ngOnInit();
        ensureMinimalFormAndFields(requestData);
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                LocationManagementAddEditComponent,
                StatusPipe,
                SaveAsDraftTooltipPipe,
                SaveAsDraftPipe,
                JhiAlertComponent,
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
                MandatoryForDraftService,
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
        const service = TestBed.inject(LocationManagementAddEditService);
        jest.spyOn(service, 'getLocationValidations').mockReturnValue(of({}));
        locationManagementAddEditService = TestBed.inject(LocationManagementAddEditService);
        locationFormService = TestBed.inject(LocationFormService);
        locationManagementPermissionsService = TestBed.inject(LocationManagementPermissionsService);
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });

        fixture.detectChanges();
    });

    afterEach(() => {
        fixture.destroy();
        TestBed.resetTestingModule();
    })

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should not prevent typing over max size if the name exceeds max size for globalName', () => {
        initComponentWithRequestData();

        const event: KeyboardEvent = new KeyboardEvent('keydown', {
            key: 'mockKey',
            code: 'mockCode',
        });

        const preventDefaultSpy: jest.SpyInstance = jest.spyOn(event, 'preventDefault');

        const globalNameField = { field: 'globalName' } as any;
        component.globalNamePrefix = 'MRV';
        component.globalNameSuffix = 'LOCAL12345';
        component.addEditForm.get('globalName').setValue('ThisIsAGlobalNameThatExceeds40CharactersInOrderToPreventTypingOverMaxValue');
        component.preventTypingOverMaxSize(event, globalNameField);
        expect(preventDefaultSpy).not.toHaveBeenCalled();
    });

    it.each([
        {
            name: 'no region selected',
            requestData: REQUEST_DATA,
            inputValue: 'GAMMA',
            expectedSuffix: 'Local Site code/SAP Site code'
        },
        {
            name: 'region RE3',
            requestData: { ...REQUEST_DATA, region: { id: 3, code: 'RE3' } },
            inputValue: 'GAMMA',
            expectedSuffix: 'MockLocalShopCode'
        },
        {
            name: 'region RE1 and SAP Corporate',
            requestData: { ...REQUEST_DATA, region: { id: 1, code: 'RE1' } },
            inputValue: 'SAP Corporate',
            expectedSuffix: 'MOCKSAPSITECODE'
        },
        {
            name: 'region RE1 and non-SAP corporate',
            requestData: { ...REQUEST_DATA, region: { id: 1, code: 'RE1' } },
            inputValue: 'GAMMA',
            expectedSuffix: 'MockLocalShopCode'
        }
    ])('should update globalNameSuffix on erpType changes for $name', ({ requestData, inputValue, expectedSuffix }) => {
        initComponentWithRequestData(requestData);

        component.addEditForm.get('erpType').setValue(inputValue);
        (component as any).updateNameSuffix();
        expect(component.globalNameSuffix).toEqual(expectedSuffix);
    });

    it.each([
        {
            name: 'no region selected',
            requestData: REQUEST_DATA,
            inputValue: 'sapSiteCodeTrigger',
            expectedSuffix: 'Local Site code/SAP Site code'
        },
        {
            name: 'region RE3',
            requestData: { ...REQUEST_DATA, region: { id: 3, code: 'RE3' } },
            inputValue: 'sapSiteCodeTrigger',
            expectedSuffix: 'MockLocalShopCode'
        },
        {
            name: 'region RE1 and SAP Corporate',
            requestData: { ...REQUEST_DATA, region: { id: 1, code: 'RE1' }, erpType: 'SAP Corporate' },
            inputValue: 'sapSiteCodeTrigger',
            expectedSuffix: 'sapSiteCodeTrigger'
        },
        {
            name: 'region RE1 and non-SAP corporate',
            requestData: { ...REQUEST_DATA, region: { id: 1, code: 'RE1' } },
            inputValue: 'sapSiteCodeTrigger',
            expectedSuffix: 'MockLocalShopCode'
        }
    ])('should update globalNameSuffix on sapSiteCode changes for $name', ({ requestData, inputValue, expectedSuffix }) => {
        initComponentWithRequestData(requestData);

        component.addEditForm.get('sapSiteCode').setValue(inputValue);
        (component as any).updateNameSuffix();
        expect(component.globalNameSuffix).toEqual(expectedSuffix);
    });

    it.each([
        {
            name: 'no region selected',
            requestData: REQUEST_DATA,
            inputValue: 'localShopCodeTrigger',
            expectedSuffix: 'Local Site code/SAP Site code'
        },
        {
            name: 'region RE3',
            requestData: { ...REQUEST_DATA, region: { id: 3, code: 'RE3' } },
            inputValue: 'localShopCodeTrigger',
            expectedSuffix: 'localShopCodeTrigger'
        },
        {
            name: 'region RE1 and SAP Corporate',
            requestData: { ...REQUEST_DATA, region: { id: 1, code: 'RE1' }, erpType: 'SAP Corporate' },
            inputValue: 'localShopCodeTrigger',
            expectedSuffix: 'MOCKSAPSITECODE'
        },
        {
            name: 'region RE1 and non-SAP corporate',
            requestData: { ...REQUEST_DATA, region: { id: 1, code: 'RE1' } },
            inputValue: 'localShopCodeTrigger',
            expectedSuffix: 'localShopCodeTrigger'
        }
    ])('should update globalNameSuffix on localShopCode changes for $name', ({ requestData, inputValue, expectedSuffix }) => {
        initComponentWithRequestData(requestData);

        component.addEditForm.get('localShopCode').setValue(inputValue);
        (component as any).updateNameSuffix();
        expect(component.globalNameSuffix).toEqual(expectedSuffix);
    });


});