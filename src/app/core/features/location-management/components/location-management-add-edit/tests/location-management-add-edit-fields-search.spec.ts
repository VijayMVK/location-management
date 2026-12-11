import { DecimalPipe } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ChangeDetectorRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule, UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowLeft, faReply, faSave, faTrashAlt } from '@fortawesome/free-solid-svg-icons';
import { JhiAlertComponent } from 'app/core/components/alert/alert.component';
import { BaseLocationManagementAddEditStoreService, LocationManagementAddEditStoreService } from 'app/core/features/location-management/components/location-management-add-edit/location-management-add-edit.store.service';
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
import { MandatoryForDraftService } from 'app/core/features/location-size/services/mandatory-for-draft.service';
import { AccountService } from 'app/core/services/account.service';
import { AlertService } from 'app/core/services/alert.service';
import { HelperService } from 'app/core/services/helper.service';
import { UnitsOfMeasureBroadcastService } from 'app/shared/components/units-of-measure/units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { ISearchEvent } from 'app/shared/models/location-management-response-models';
import { GetAdjacentFieldPipe } from 'app/shared/pipes/get-adjacent-field.pipe';
import { SaveAsDraftTooltipPipe } from 'app/shared/pipes/save-as-draft-tooltip.pipe';
import { SaveAsDraftPipe } from 'app/shared/pipes/save-as-draft.pipe';
import { StatusPipe } from 'app/shared/pipes/status.pipe';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { StickyHeaderService } from 'app/shared/services/sticky-header.service';
import { ClipboardService } from 'ngx-clipboard';
import { of } from 'rxjs';
import { LocationManagementAddEditComponent } from '../location-management-add-edit.component';

// Mock Services
class MockAccountService {
    identity() {
        return Promise.resolve({ user: 'testUser' });
    }
    getAuthenticationState() {
        return of({ user: 'testUser' });
    }
}

describe('LocationManagementAddEditComponentFieldSearchMethods', () => {
    let component: LocationManagementAddEditComponent;
    let fixture: ComponentFixture<LocationManagementAddEditComponent>;
    let locationManagementFormDataService: LocationManagementFormDataService;
    let locationManagementPermissionsService: LocationManagementPermissionsService;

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
                { provide: LocationManagementAddEditStoreService, useClass: BaseLocationManagementAddEditStoreService },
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
                MandatoryForDraftService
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
        locationManagementPermissionsService = TestBed.inject(LocationManagementPermissionsService);
        locationManagementFormDataService = TestBed.inject(LocationManagementFormDataService);

        (component.store as any).requestDataChanged$ = of({});
		component.store.setRequestData({} as any);
		component.store.setProfile(undefined);

        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR,
            label: 'Location Supervisor'
        });

        component.ngOnInit();
        fixture.detectChanges();
    });

    afterEach(() => {
        if (fixture) {
            fixture.destroy();
        }
        TestBed.resetTestingModule();
    })

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });


    it('should call onLocationTypeSearch and call associated formDataMethod', () => {
        const loadLocationTypesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadLocationTypes');

        const event = { target: { value: 'test' } };

        component.onLocationTypeSearch({}, event);
        expect(loadLocationTypesSpy).toHaveBeenCalled();
    });

    it('should call onSalesTypeSearch and call associated formDataMethod', () => {
        const loadSalesTypesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadSalesTypes');

        const event = { target: { value: 'test' } };

        component.onSalesTypeSearch({}, event);
        expect(loadSalesTypesSpy).toHaveBeenCalled();
    });

    it('should call onChannelSearch and call associated formDataMethod', () => {
        const loadChannelsSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadChannels');

        const event = { target: { value: 'test' } };

        component.onChannelSearch({}, event);
        expect(loadChannelsSpy).toHaveBeenCalled();
    });

    it('should call onShopTypeSearch and call associated formDataMethod', () => {
        const loadShopTypesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadShopTypes');

        const event = { target: { value: 'test' } };

        component.onShopTypeSearch({}, event);
        expect(loadShopTypesSpy).toHaveBeenCalled();
    });

    it('should call onTaxationTypeSearch and call associated formDataMethod', () => {
        const loadTaxationTypesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadTaxationTypes');

        const event = { target: { value: 'test' } };

        component.onTaxationTypeSearch({}, event);
        expect(loadTaxationTypesSpy).toHaveBeenCalled();
    });

    it('should call onShopGradeSearch and call associated formDataMethod', () => {
        const loadShopGradesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadShopGrades');

        const event = { target: { value: 'test' } };

        component.onShopGradeSearch({}, event);
        expect(loadShopGradesSpy).toHaveBeenCalled();
    });

    it('should call onTerminalPassengerTypeSearch and call associated formDataMethod', () => {
        const loadTerminalPassengerTypesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadTerminalPassengerTypes');

        const event = { target: { value: 'test' } };

        component.onTerminalPassengerTypeSearch({}, event);
        expect(loadTerminalPassengerTypesSpy).toHaveBeenCalled();
    });

    it('should call onSupplyChainRegionSearch and call associated formDataMethod', () => {
        const loadSupplyChainRegionsSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadSupplyChainRegions');

        const event = { target: { value: 'test' } };

        component.onSupplyChainRegionSearch({}, event);
        expect(loadSupplyChainRegionsSpy).toHaveBeenCalled();
    });

    it('should call onBusinessTypeSearch and call associated formDataMethod', () => {
        const loadBusinessTypesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadBusinessTypes');

        const event = { target: { value: 'test' } };

        component.onBusinessTypeSearch({}, event);
        expect(loadBusinessTypesSpy).toHaveBeenCalled();
    });

    it('should call onHudsonConceptSearch and call associated formDataMethod', () => {
        const loadHudsonConceptsSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadHudsonConcepts');

        const event = { target: { value: 'test' } };

        component.onHudsonConceptSearch({}, event);
        expect(loadHudsonConceptsSpy).toHaveBeenCalled();
    });

    it('should call onFinancialShopTypeSearch and call associated formDataMethod', () => {
        const loadFinancialShopTypesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadFinancialShopTypes');

        const event = { target: { value: 'test' } };

        component.onFinancialShopTypeSearch({}, event);
        expect(loadFinancialShopTypesSpy).toHaveBeenCalled();
    });

    it('should call onErpTypeSearch and call associated formDataMethod', () => {
        const loadErpTypesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadErpTypes');

        const event = { target: { value: 'test' } };

        component.onErpTypeSearch({}, event);
        expect(loadErpTypesSpy).toHaveBeenCalled();
    });

    it('should call onExternalRetailMonoBrandSearch and call associated formDataMethod', () => {
        const loadExternalRetailMonoBrandsSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadBrands');

        const event = { target: { value: 'test' } };

        component.onExternalRetailMonoBrandSearch({}, event);
        expect(loadExternalRetailMonoBrandsSpy).toHaveBeenCalled();
    });

    it('should call onMultibrandSearch and call associated formDataMethod', () => {
        const loadMultiBrandsSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadBrands');

        const event = 'test';

        component.onMultibrandSearch({}, event);
        expect(loadMultiBrandsSpy).toHaveBeenCalled();
    });

    it('should call onLocationBrandSearch and call asociated formDataMethod', () => {
        const loadLocationBrandsSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadLocationBrands');

        const event = { target: { value: 'test' } };

        component.onLocationBrandSearch({}, event);
        expect(loadLocationBrandsSpy).toHaveBeenCalled();
    });

    it('should call onSecurityZone and call asociated formDataMethod', () => {
        const loadSecurityZonesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadSecurityZones');

        const event = { target: { value: 'test' } };
        component.addEditForm = new UntypedFormGroup({ terminalPassengerType: new FormControl() });
        component.addEditForm.get('terminalPassengerType').setValue({ code: 'abc' });

        component.onSecurityZoneSearch({}, event);
        expect(loadSecurityZonesSpy).toHaveBeenCalled();
    });

    it('should call onSchengenSearch and call asociated formDataMethod', () => {
        component.addEditForm = new UntypedFormGroup({ region: new FormControl({ code: 'RE1', name: 'Region1' }) });

        const loadSchengenOptionsSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadSchengenOptions');

        const event = { target: { value: 'test' } };

        component.onSchengenSearch({}, event);
        expect(loadSchengenOptionsSpy).toHaveBeenCalled();
    });

    it('should call onServiceFormatSearch and call asociated formDataMethod', () => {
        component.addEditForm = new UntypedFormGroup({ shopType: new FormControl('shopType') });

        const loadServiceFormatSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadServiceFormats');

        const event = { target: { value: 'test' } };
        component.addEditForm.get('shopType').setValue({ code: 'abc' });

        component.onServiceFormatSearch({}, event);
        expect(loadServiceFormatSpy).toHaveBeenCalled();
    });

    it('should call onBusinessTypeLevel2Search and call asociated formDataMethod', () => {
        component.addEditForm = new UntypedFormGroup({ businessType: new FormControl('businessType') });
        const loadBusinessTypesLevel2Spy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadBusinessTypesLevel2');
        const event = { target: { value: 'test' } };
        component.addEditForm.get('businessType').setValue({ code: 'abc' });
        component.onBusinessTypeLevel2Search({}, event);
        expect(loadBusinessTypesLevel2Spy).toHaveBeenCalled();
    });

    it('should call onKitchenConceptSearch and call asociated formDataMethod', () => {
        component.addEditForm = new UntypedFormGroup({ shopType: new FormControl('shopType') });

        const loadKitchenConceptSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadKitchenConcepts');

        const event = { target: { value: 'test' } };
        component.addEditForm.get('shopType').setValue({ code: 'abc' });

        component.onKitchenConceptSearch({}, event);
        expect(loadKitchenConceptSpy).toHaveBeenCalled();
    });

    it('should call onPosTechnologySearch and call asociated formDataMethod', () => {
        const loadPosTechnologiesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadPosTechnologies');

        const event = { target: { value: 'test' } };

        component.onPosTechnologySearch({}, event);
        expect(loadPosTechnologiesSpy).toHaveBeenCalled();
    });

    it('should call onPosTechTypeSearch and call asociated formDataMethod', () => {
        const loadPosTechTypesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadPosTechTypes');

        const event = { target: { value: 'test' } };

        component.onPosTechTypeSearch({}, event);
        expect(loadPosTechTypesSpy).toHaveBeenCalled();
    });

    it('should call onBusinessTypeLevel2Search and call asociated formDataMethod', () => {
        component.addEditForm = new UntypedFormGroup({ hybridFlag: new FormControl(true) });
        const loadHybridTypesSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadHybridTypes');
        const event = { target: { value: 'test' } };
        component.addEditForm.get('hybridFlag').setValue(true);
        component.onHybridTypeSearch({}, event);
        expect(loadHybridTypesSpy).toHaveBeenCalled();
    });

    it('should call onAvoltaBrandsSearch and call associated formDataMethod', () => {
        component.addEditForm = new UntypedFormGroup({ locationBrand: new FormControl() });

        const loadAvoltaBrandsSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadAvoltaBrands');

        const event = { target: { value: 'test' } };
        component.addEditForm.get('locationBrand').setValue('dummyBrand');

        component.onAvoltaBrandsSearch({}, event);
        expect(loadAvoltaBrandsSpy).toHaveBeenCalled();
    });

    it('should call onFbMonoBrandSearch and call associated formDataMethod', () => {
        component.addEditForm = new UntypedFormGroup({ locationBrand: new FormControl() });

        const loadFbMonoBrandsSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadFbMonoBrands');

        const event = { target: { value: 'test' } };
        component.addEditForm.get('locationBrand').setValue('dummyBrand');

        component.onFbMonoBrandSearch({}, event);
        expect(loadFbMonoBrandsSpy).toHaveBeenCalled();
    });

    it('should call onFbMultibrandSearch and call associated formDataMethod', () => {
        component.addEditForm = new UntypedFormGroup({ locationBrand: new FormControl('dummyValue') });

        const loadFbMultibrandsSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadFbMultiBrands');

        component.onFbMultibrandSearch({}, '');
        expect(loadFbMultibrandsSpy).toHaveBeenCalled();
    });

    it('should call onAvoltaFbBrandsSearch and call associated formDataMethod', () => {
        component.addEditForm = new UntypedFormGroup({ locationBrand: new FormControl() });

        const loadAvoltaFbBrandsSpy: jest.SpyInstance = jest.spyOn(locationManagementFormDataService, 'loadAvoltaFbBrands');

        const event = { target: { value: 'test' } };
        component.addEditForm.get('locationBrand').setValue('dummyBrand');

        component.onAvoltaFbBrandsSearch({}, event);
        expect(loadAvoltaFbBrandsSpy).toHaveBeenCalled();
    });

    it('should call loadBrands with the term from ISearchEvent', () => {
        const field: LocationAddEditFormField = { field: 'brandField' };
        const event: ISearchEvent = { term: 'search term', items: [] };
        jest.spyOn(locationManagementFormDataService, 'loadBrands').mockImplementation();
        component.onMultibrandSearch(field, event);
        expect(locationManagementFormDataService.loadBrands).toHaveBeenCalledWith(event.term);
    });

    it('should call loadBrands with a string query', () => {
        const field: LocationAddEditFormField = { field: 'brandField' };
        const query = 'test query';
        jest.spyOn(locationManagementFormDataService, 'loadBrands').mockImplementation();
        component.onMultibrandSearch(field, query);
        expect(locationManagementFormDataService.loadBrands).toHaveBeenCalledWith(query);
    });

    it('should call loadBrands with a empty string query, if event is undefined', () => {
        const field: LocationAddEditFormField = { field: 'brandField' };
        const event: ISearchEvent = undefined;
        jest.spyOn(locationManagementFormDataService, 'loadBrands').mockImplementation();
        component.onMultibrandSearch(field, event);
        expect(locationManagementFormDataService.loadBrands).toHaveBeenCalledWith('');
    });

    it('should call loadFbMultiBrands with the term from ISearchEvent', () => {
        const field: LocationAddEditFormField = { field: 'brandField' };
        const event: ISearchEvent = { term: 'search term', items: [] };
        jest.spyOn(locationManagementFormDataService, 'loadFbMultiBrands').mockImplementation();
        component.onFbMultibrandSearch(field, event);
        expect(locationManagementFormDataService.loadFbMultiBrands).toHaveBeenCalledWith(component.addEditForm, event.term);
    });

    it('should call loadFbMultiBrands with a string query', () => {
        const field: LocationAddEditFormField = { field: 'brandField' };
        const query = 'test query';
        jest.spyOn(locationManagementFormDataService, 'loadFbMultiBrands').mockImplementation();
        component.onFbMultibrandSearch(field, query);
        expect(locationManagementFormDataService.loadFbMultiBrands).toHaveBeenCalledWith(component.addEditForm, query);
    });

    it('should call loadFbMultiBrands with the empty string, if event is undefined', () => {
        const field: LocationAddEditFormField = { field: 'brandField' };
        const event: ISearchEvent = undefined;
        jest.spyOn(locationManagementFormDataService, 'loadFbMultiBrands').mockImplementation();
        component.onFbMultibrandSearch(field, event);
        expect(locationManagementFormDataService.loadFbMultiBrands).toHaveBeenCalledWith(component.addEditForm, '');
    });

});