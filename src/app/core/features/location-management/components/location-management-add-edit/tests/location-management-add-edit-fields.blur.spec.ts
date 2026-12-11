import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationManagementAddEditComponent } from '../location-management-add-edit.component';
import { ReactiveFormsModule, FormsModule, UntypedFormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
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
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { of } from 'rxjs';
import { provideHttpClient } from '@angular/common/http';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';
import { LocationManagementFormDataService } from 'app/core/features/location-management/services/location-management-form-data.service';
import { LocationManagementHistoryDialogService } from 'app/core/features/location-management/services/location-management-history-dialog.service';
import { UnitsOfMeasureBroadcastService } from 'app/shared/components/units-of-measure/units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { LocationSizePanelService } from 'app/core/features/location-size/services/location-size-panel.service';
import { StatusPipe } from 'app/shared/pipes/status.pipe';
import { SaveAsDraftTooltipPipe } from 'app/shared/pipes/save-as-draft-tooltip.pipe';
import { SaveAsDraftPipe } from 'app/shared/pipes/save-as-draft.pipe';
import { GetAdjacentFieldPipe } from 'app/shared/pipes/get-adjacent-field.pipe';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { WorkingDaysService } from 'app/core/features/location-management/services/working-days.service';
import { LocationManagementCopyStoreService } from 'app/core/features/location-management/services/location-management-copy-store.service';
import { LocationManagementAddEditStoreService, BaseLocationManagementAddEditStoreService } from '../location-management-add-edit.store.service';

class MockAccountService {
    identity() {
        return Promise.resolve({ user: 'testUser' });
    }
    getAuthenticationState() {
        return of({ user: 'testUser' });
    }
}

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

describe('LocationManagementAddEditComponent Blur', () => {
    let component: LocationManagementAddEditComponent;
    let fixture: ComponentFixture<LocationManagementAddEditComponent>;
    let locationManagementAddEditService: LocationManagementAddEditService;
    let locationFormService: LocationFormService;
    let locationManagementPermissionsService: LocationManagementPermissionsService;
    let locationManagementFormDataService: LocationManagementFormDataService;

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
                UntypedFormBuilder,
                ChangeDetectorRef,
                GetAdjacentFieldPipe,
                DecimalPipe,
                { provide: ActivatedRoute, useValue: { params: of({ id: 1 }) } },
                { provide: Router, useValue: { navigate: jest.fn(), getCurrentNavigation: jest.fn() } },
                LocationManagementFormDataService,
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
                provideHttpClient(), provideHttpClientTesting(),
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
        component.addEditForm = new FormGroup({
            company: new FormControl(''),
            country: new FormControl(''),
            region: new FormControl(''),
            subregion: new FormControl(''),
            cluster: new FormControl(''),
            division: new FormControl(''),
            branch: new FormControl(''),
            backOffice: new FormControl(''),
            globalCode: new FormControl(''),
            globalCodeSmall: new FormControl(''),
            securityZone: new FormControl(''),
            schengen: new FormControl(''),
            locationMisCode: new FormControl(''),
            multiBrand: new FormControl(''),
            terminalPassengerType: new FormControl(''),
            shopGrade: new FormControl(''),
            taxationType: new FormControl(''),
            channel: new FormControl(''),
            locationStatus: new FormControl(''),
            shopType: new FormControl(''),
            financialShopType: new FormControl(''),
            salesType: new FormControl(''),
            contactNumber: new FormControl(''),
            fbMultiBrand: new FormControl('')
        });
        component.onFormChange();
        component.ngOnInit();
    });

    afterEach(() => {
        fixture.destroy();
        TestBed.resetTestingModule();
    })

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call trimSpaceFromField if field input type is text', () => {
        const trimSpacesFromFieldSpy: jest.SpyInstance = jest.spyOn(component, 'trimSpacesFromField').mockImplementation(() => { return 'value' });

        const field: LocationAddEditFormField = { inputType: 'text', formControlName: 'contactNumber' };
        const event = {
            target: {
                value: 'value'
            }
        };
        component.onFieldBlur(field, event);

        expect(trimSpacesFromFieldSpy).toHaveBeenCalled();
    });

    it('should set null value if inputType text and event target value empty', () => {
        jest.spyOn(component, 'trimSpacesFromField').mockImplementation(() => { return 'value' });
        const field: LocationAddEditFormField = { inputType: 'text', formControl: new FormControl(), formControlName: 'contactNumber' };
        const event = {
            target: {
                value: ''
            }
        };
        component.onFieldBlur(field, event);

        expect(field.formControl.value).toBeNull();
    });

    it('should set positive value if field prevents negative value', () => {
        const field: LocationAddEditFormField = { inputType: 'number', formControl: new FormControl(-55), preventNegativeValue: true };
        const event = {
            target: {
                value: ''
            }
        };

        component.onFieldBlur(field, event);

        expect(field.formControl.value).toBe(55);

    });

    it('should set number of digits according to field if field is numeric', () => {
        const field: LocationAddEditFormField = { inputType: 'number', formControl: new FormControl(55), numberOfDigits: 6 };
        const event = {
            target: {
                value: ''
            }
        };

        component.onFieldBlur(field, event);

        expect(field.formControl.value).toEqual('55.000000');
    });

    it('should subscribe to form changes and update requestData accordingly', () => {
        jest.spyOn(component.store, 'setRequestData');
        component.addEditForm.controls['contactNumber'].setValue('9876543210');
        expect(component.store.setRequestData).toHaveBeenCalled();
    });
});