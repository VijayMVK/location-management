import { TestBed, ComponentFixture } from '@angular/core/testing';
import { of } from 'rxjs';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { LocationManagementAddEditComponent } from '../location-management-add-edit.component';
import { LocationManagementVisibilityService } from 'app/core/features/location-management/services/location-management-visibility.service';
import { CompanyManagementAddEditService } from 'app/core/features/company-management/services/company-management-add-edit.service';
import { StatusPipe } from 'app/shared/pipes/status.pipe';
import { SaveAsDraftTooltipPipe } from 'app/shared/pipes/save-as-draft-tooltip.pipe';
import { SaveAsDraftPipe } from 'app/shared/pipes/save-as-draft.pipe';
import { JhiAlertComponent } from 'app/core/components/alert/alert.component';
import { DecimalPipe } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { ChangeDetectorRef } from '@angular/core';
import { ReactiveFormsModule, FormsModule, UntypedFormBuilder } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ClipboardService } from 'ngx-clipboard';
import { LocationManagementApplicabilityService } from '../../../services/location-management-applicability.service';
import { LocationManagementCopyStoreService } from '../../../services/location-management-copy-store.service';
import { LocationManagementHistoryDialogService } from '../../../services/location-management-history-dialog.service';
import { LocationManagementOptionsEditabilityService } from '../../../services/location-management-options-editability.service';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { FontAwesomeModule, FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { GetAdjacentFieldPipe } from 'app/shared/pipes/get-adjacent-field.pipe';
import { LocationManagementActionsService } from 'app/core/features/location-management/services/location-management-actions.service';
import { LocationManagementTooltipService } from 'app/core/features/location-management/services/location-management-tooltip.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { LocationSizePanelService } from 'app/core/features/location-size/services/location-size-panel.service';
import { UnitsOfMeasureBroadcastService } from 'app/shared/components/units-of-measure/units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { StickyHeaderService } from 'app/shared/services/sticky-header.service';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { AlertService } from 'app/core/services/alert.service';
import { HelperService } from 'app/core/services/helper.service';
import { WorkingDaysService } from 'app/core/features/location-management/services/working-days.service';
import { AccountService } from 'app/core/services/account.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { faArrowLeft, faReply, faTrashAlt, faSave } from '@fortawesome/free-solid-svg-icons';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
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

describe('LocationManagementAddEditComponent', () => {
    let component: LocationManagementAddEditComponent;
    let fixture: ComponentFixture<LocationManagementAddEditComponent>;
    let parsingInProgressServiceMock = {
        openParsingInProgressDialog: jest.fn(),
        closeParsingInProgressDialog: jest.fn()
    };
    let locationManagementCopyStoreService: LocationManagementCopyStoreService;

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
                { provide: Router, useValue: { navigate: jest.fn(), getCurrentNavigation: jest.fn().mockReturnValue({ extras: { state: { locationId: 1, copyTypeId: 1 } } }) } },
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
        locationManagementPermissionsService = TestBed.inject(LocationManagementPermissionsService);
        locationManagementCopyStoreService = TestBed.inject(LocationManagementCopyStoreService);

        jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(REQUEST_DATA));
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });
        jest.spyOn(locationManagementCopyStoreService, 'getCopy').mockReturnValue(of(REQUEST_DATA));

        component.store.isLocationExistent = jest.fn();

        component.ngOnInit();
    });

    afterEach(() => {
        fixture?.destroy();
        TestBed.resetTestingModule();
    })

    it('should have locationId and copyId', () => {
        expect(component.copyTypeId).toEqual(1);
        expect(component.copiedLocationId).toEqual(1);
    });

    it('should instantiate form controls', () => {
        expect(component.addEditForm.get('globalName').value).toEqual('CoreName');
        expect(component.addEditForm.get('sapSiteCode').value).toEqual('MOCKSAPSITECODE');
        expect(component.addEditForm.get('localShopCode').value).toEqual('MockLocalShopCode');
    });
});

describe('LocationManagementAddEditComponent - copy flow with TBC site codes', () => {
    let component: LocationManagementAddEditComponent;
    let fixture: ComponentFixture<LocationManagementAddEditComponent>;
    let copyServiceMock: LocationManagementCopyStoreService;
    let parsingInProgressServiceMock = {
        openParsingInProgressDialog: jest.fn(),
        closeParsingInProgressDialog: jest.fn()
    };

    const TBC_COPY_REQUEST_DATA: ILocationDetails = {
        id: 1,
        airport: { type: { name: 'Airport' } },
        globalName: 'CoreName',
        company: {
            id: 1,
            code: 'ABC',
            region: {},
            subregion: {}
        },
        sapSiteCode: 'TBC0',
        localShopCode: 'TBC',
        hfmShopCode: 'TBC',
        country: { id: 1, code: 'RO' },
        branch: { id: 1 },
        backOffice: { id: 1 },
        businessType: 'Hybrid',
        workingDays: [],
        reasonMessages: [],
        fbMultiBrand: [1, 3, 5],
        wasCopied: true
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
                GetAdjacentFieldPipe,
                DecimalPipe,
                { provide: ActivatedRoute, useValue: { params: of({ id: 1 }) } },
                {
                    provide: Router,
                    useValue: {
                        navigate: jest.fn(),
                        getCurrentNavigation: jest.fn().mockReturnValue({ extras: { state: { locationId: 1, copyTypeId: 2 } } })
                    }
                },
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
        copyServiceMock = TestBed.inject(LocationManagementCopyStoreService);
        locationManagementPermissionsService = TestBed.inject(LocationManagementPermissionsService);

        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_MANAGER,
            label: 'Location Manager'
        });
        jest.spyOn(copyServiceMock, 'getCopy').mockReturnValue(of(TBC_COPY_REQUEST_DATA));

        component.store.isLocationExistent = jest.fn();

        component.ngOnInit();
    });

    afterEach(() => {
        fixture?.destroy();
        TestBed.resetTestingModule();
    });

    it('should mark sapSiteCodeUnknown checkbox as checked when copied location has sapSiteCode equal to TBC0', () => {
        expect(component.addEditForm.get('sapSiteCode').value).toEqual('TBC0');
        expect(component.addEditForm.get('sapSiteCodeUnknown').value).toBe(true);
    });

    it('should mark localSiteCodeUnknown checkbox as checked when copied location has localShopCode equal to TBC', () => {
        expect(component.addEditForm.get('localShopCode').value).toEqual('TBC');
        expect(component.addEditForm.get('localSiteCodeUnknown').value).toBe(true);
    });

    it('should mark cfinUnknown checkbox as checked when copied location has hfmShopCode equal to TBC', () => {
        expect(component.addEditForm.get('hfmShopCode').value).toEqual('TBC');
        expect(component.addEditForm.get('cfinUnknown').value).toBe(true);
    });
});

