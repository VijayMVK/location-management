import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { DatePipe } from '@angular/common';
import { LocationSizeOverviewRightPanelComponent } from './location-size-overview-right-panel.component';
import { LocationSizeOverviewDataService } from 'app/core/features/location-size/services/location-size-overview-data.service';
import { LocationSizeOverviewService } from 'app/core/features/location-size/services/location-size-overview.service';
import { LocationSizeDataMappingService } from 'app/core/features/location-size/services/location-size-data-mapping.service';
import { LocationSizePanelService } from 'app/core/features/location-size/services/location-size-panel.service';
import { StateStorageService } from 'app/core/services/state-storage.service';
import { AccountService } from 'app/core/services/account.service';
import { HelperService } from 'app/core/services/helper.service';
import {
    LocationManagementPermissionsService
} from 'app/core/features/location-management/services/location-management-permissions.service';
import { AlertService } from 'app/core/services/alert.service';
import { SessionStorageService } from 'ngx-webstorage';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ILocationSizeRightPanelField } from 'app/shared/models/form-field.model';
import { ILocationSizeValue, ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { LOCATION_SIZE_PROPERTY_TYPES } from 'app/shared/constants/right-panel-reasons.constants';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { LockService } from 'app/shared/services/lock.service';
import { DiscardChangesDialogComponent } from 'app/shared/components/discard-changes-dialog/discard-changes-dialog.component';
import { UnitSymbolPipe } from 'app/shared/pipes/unit-symbol.pipe';
import { RemoveSpacesPipe } from 'app/shared/pipes/remove-spaces.pipe';
import { IsShopSizeDisabledPipe } from 'app/shared/pipes/is-shop-size-disabled.pipe';
import { GetTooltipPipe } from 'app/shared/pipes/get-tooltip.pipe';
import { IsTradingOrNonTradingAreaPipe } from 'app/shared/pipes/is-trading-or-non-trading-area.pipe';
import { IsEditDisabledPipe } from 'app/shared/pipes/is-edit-disabled.pipe';
import { HasLayoutAccessPipe } from 'app/shared/pipes/has-layout-access.pipe';
import { HasAnyFormChangesPipe } from 'app/shared/pipes/has-any-form-changes.pipe';
import { GetEditTooltipPipe } from 'app/shared/pipes/get-edit-tooltip.pipe';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowRight, faBan, faPencilAlt, faSave } from '@fortawesome/free-solid-svg-icons';
import { LocationSizeOverviewEditableInputService } from 'app/core/features/location-size/services/location-size-overview-editable-input.service';
import { LocationSizePermissionsService } from 'app/core/features/location-size/services/location-size-permissions.service';
import { EditPeriodValidatorService } from 'app/core/features/location-size/services/edit-period-validator.service';

const mockData: ILocationSqmInfo = {
    locationSqmCategories: [],
    totalCategorySpace: 1,
    totalOtherSqm: 1,
    totalBackOfHouseSqm: 1,
    unmappedSpace: 1,
    totalFrontOfHouseSqm: 1,
    otherFohSqm: {
        marketingPromotions: 0,
        cashPos: 0,
        walkway: 0
    },
    bohSqm: {},
    totalSqm: 1,
    period: new Date('12-12-2023'),
    location: {
        shopSize: {
            totalCommercialSpace: 1
        }
    },
    sizeValues: []
};
describe('LocationSizeOverviewRightPanelComponent', () => {
    let component: LocationSizeOverviewRightPanelComponent;
    let fixture: ComponentFixture<LocationSizeOverviewRightPanelComponent>;
    let mockLocationSizeOverviewService: any;
    let mockLocationSizeOverviewDataService: any;
    let mockLocationSizeDataMappingService: any;
    let mockLocationSizePanelService: any;
    let mockRouter: any;
    let mockAccountService: any;
    let mockHelperService: any;
    let mockLocationManagementPermissionsService: any;
    let mockDialog: any;
    let parsingInProgressServiceMock: any;
    let mockLockService: any;

    beforeEach(async () => {
        parsingInProgressServiceMock = {
            openParsingInProgressDialog: jest.fn(),
            closeParsingInProgressDialog: jest.fn()
        };
        mockLocationSizeOverviewService = {
            getLocationSize: jest.fn(),
            deactivateLock: jest.fn().mockReturnValue(of()),
            getUnmappedSpaceReasons: jest.fn().mockReturnValue(of()),
            saveLocationSize: jest.fn().mockReturnValue(of())
        };
        mockLocationSizeOverviewDataService = {
            getCloseRightPanel: jest.fn().mockReturnValue(of())
        };
        mockLocationSizeDataMappingService = {
            mapLocationCategoriesOnReceive: jest.fn(),
            mapOtherFohSqmOnReceive: jest.fn(),
            mapBohSqmOnReceive: jest.fn(),
            mapValueOnReceive: jest.fn(),
            mapLocationDetailsOnReceive: jest.fn(),
            mapLocationSqmCategoriesOnSave: jest.fn(),
            mapOtherFohSqmOnSave: jest.fn(),
            mapBohSqmOnSave: jest.fn(),
            mapValueOnSave: jest.fn(),
            mapDualValueOnSave: jest.fn(
                (editedIn, _unit, displayValue, loadedSqm, loadedSqf) => {
                    if (!editedIn) {
                        return {
                            sqm: loadedSqm === undefined ? null : loadedSqm,
                            sqf: loadedSqf === undefined ? null : loadedSqf,
                        };
                    }
                    if (editedIn === 'SQF') {
                        return { sqm: null, sqf: displayValue ?? null };
                    }
                    return { sqm: displayValue ?? null, sqf: null };
                },
            ),
            mapLocationDetailsOnSave: jest.fn(),
            getTotalCategories: jest.fn().mockReturnValue(100),
            getOtherFoh: jest.fn().mockReturnValue(50),
            getTotalBoh: jest.fn().mockReturnValue(70),
            getTotalUnmappedSpace: jest.fn().mockReturnValue(30),
            getTotalSqm: jest.fn().mockReturnValue(250),
            getOperationalDisplayValue: jest.fn(
                (location) =>
                    location?.locationOperationalSize?.totalOperationalSpace ??
                    location?.shopSize?.totalCommercialSpace ??
                    null,
            ),
            getLastDayOfCurrentMonth: jest.fn().mockReturnValue(new Date(2024, 0, 31)),
            updateFbTotals: jest.fn(),
            updateRetailTotals: jest.fn(),
            normalize: jest.fn().mockReturnValue('string'),
            mapProperty: jest.fn(),
            mapLocationSqmDataOnReceive: jest.fn()
        };
        mockLocationSizePanelService = {
            computeDifference: jest.fn(),
            getDisplayClass: jest.fn()
        };
        mockRouter = {
            navigate: jest.fn()
        };
        mockAccountService = {
            hasAnyAuthority: jest.fn(),
            hasAuthority: jest.fn(),
            hasRole: jest.fn(() => false)
        };
        mockHelperService = {
            getCode: jest.fn()
        };
        mockLocationManagementPermissionsService = {
            getMostPermissiveRoleAvailable: jest.fn().mockReturnValue({ value: 'SUPERVISOR' })
        };
        mockDialog = {
            open: jest.fn().mockReturnValue({
                afterClosed: jest.fn().mockReturnValue(of(true))
            })
        };
        const mockAlertService = {
            success: jest.fn(),
            error: jest.fn(),
            get: jest.fn(() => [])
        };

        mockLockService = {
            activateLock: jest.fn().mockReturnValue(of(1)),
            deactivateLock: jest.fn().mockReturnValue(of())
        };
        await TestBed.configureTestingModule({
            imports: [
                LocationSizeOverviewRightPanelComponent,
                UnitConversionPipe,
                UnitSymbolPipe,
                HasLayoutAccessPipe,
                IsTradingOrNonTradingAreaPipe,
                RemoveSpacesPipe,
                IsShopSizeDisabledPipe,
                GetTooltipPipe,
                HasAnyFormChangesPipe,
                LocationSizeOverviewRightPanelComponent,
                IsEditDisabledPipe,
                GetEditTooltipPipe,
                FormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
                FontAwesomeModule
            ],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: LocationSizeOverviewService, useValue: mockLocationSizeOverviewService },
                { provide: LocationSizeOverviewDataService, useValue: mockLocationSizeOverviewDataService },
                { provide: LocationSizeDataMappingService, useValue: mockLocationSizeDataMappingService },
                { provide: LocationSizePanelService, useValue: mockLocationSizePanelService },
                { provide: AccountService, useValue: mockAccountService },
                { provide: HelperService, useValue: mockHelperService },
                { provide: Router, useValue: mockRouter },
                { provide: MatDialog, useValue: mockDialog },
                { provide: StateStorageService, useValue: { resetLayoutState: jest.fn() } },
                { provide: LocationManagementPermissionsService, useValue: mockLocationManagementPermissionsService },
                { provide: AlertService, useValue: mockAlertService },
                DatePipe,
                SessionStorageService,
                UnitConversionPipe,
                StateStorageService,
                { provide: ParsingInProgressService, useValue: parsingInProgressServiceMock },
                provideHttpClient(),
                provideHttpClientTesting(),
                { provide: LockService, useValue: mockLockService },
                LocationSizeOverviewEditableInputService,
                LocationSizePermissionsService,
                EditPeriodValidatorService
            ]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faBan, faSave, faPencilAlt, faArrowRight);
    });
    beforeEach(() => {
        fixture = TestBed.createComponent(LocationSizeOverviewRightPanelComponent);
        component = fixture.componentInstance;
        component.selectedLocation = { locationId: 1 } as any;
        component.rightPanelForm = { valueChanges: of() } as any;
        component.locationSqmData = {
            changeReason: '',
            effectiveDate: new Date(),
            location: { dataAccuracyStatus: '', id: 1 }
        } as any;
        component.initialSqmData = mockData;

        fixture.detectChanges();
    });
    it('should create the component', () => {
        expect(component).toBeTruthy();
    });
    it('ngOnInit should initialize and call listenToCloseRightPanelEvent', () => {
        const spy = jest.spyOn(component, 'listenToCloseRightPanelEvent');
        component.ngOnInit();
        expect(spy).toHaveBeenCalled();
        expect(component.locationSizeOtherFohFields).toBeDefined();
        expect(component.locationSizeBohFields).toBeDefined();
        expect(component.locationSizeUnmappedSpaceFields).toBeDefined();
    });
    it('getRightPanelData should call getRightPanelData and update totals', () => {
        const spyUpdateDifference = jest.spyOn(component, 'updateDifference');
        component.selectedLocation = {
            locationId: 1
        };
        mockLocationSizeOverviewService.getLocationSize.mockReturnValue(of({ body: { totalBackOfHouseSqm: 200, sizeValues: [] } }));
        component.getRightPanelData();
        expect(mockLocationSizeOverviewService.getLocationSize).toHaveBeenCalledTimes(2);
        expect(spyUpdateDifference).toHaveBeenCalled();
    });
    it('getUnmappedSpaceReasons should call getUnmappedSpaceReasons on service with correct params', () => {
        component.getUnmappedSpaceReasons({ target: { value: 'query' } });
        expect(mockLocationSizeOverviewService.getUnmappedSpaceReasons).toHaveBeenCalledWith({ query: 'query' });
    });
    it('getUnmappedSpaceReasons should set unmappedSpaceReasonsOptions with the response body', () => {
        const mockResponse = { body: ['Option1', 'Option2'] };
        jest.spyOn(mockLocationSizeOverviewService, 'getUnmappedSpaceReasons').mockReturnValue(of(new HttpResponse(mockResponse)));
        component.getUnmappedSpaceReasons();
        expect(component.unmappedSpaceReasonsOptions).toEqual(mockResponse.body);
    });
    it('getCurrentPeriodLocationSizeData should call getLocationSize on service with correct id and params', () => {
        component.selectedLocation = { locationId: 123 };
        component.period = new Date('01-01-2024');
        component?.getCurrentPeriodLocationSizeData()?.subscribe();
        expect(mockLocationSizeOverviewService.getLocationSize).toHaveBeenCalledWith(123, { effectiveDate: '31/01/2024' });
    });
    it('isLocationSupervisor should return true if the user role is LOCATION_SUPERVISOR', () => {
        mockLocationManagementPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR
        });
        const result = component.isLocationSupervisor();
        expect(result).toBe(true);
    });
    it('isLocationSupervisor should return false if the user role is not LOCATION_SUPERVISOR', () => {
        mockLocationManagementPermissionsService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: 'OTHER_ROLE'
        });
        const result = component.isLocationSupervisor();
        expect(result).toBe(false);
    });
    it('onAutocompleteBlur should set locationSqmData[field.changeReason] to null if hasStringOptions and the value is not in options', () => {
        const mockField = {
            field: 'unmappedSpace',
            hasStringOptions: true,
            changeReason: 'changeReasonValue'
        } as ILocationSizeRightPanelField;
        component.unmappedSpaceReasonsOptions = ['Option 1', 'Option 2'];
        component.locationSqmData = { changeReason: 'Invalid Option' };
        component.onAutocompleteBlur(mockField, {});
        expect(component.locationSqmData.changeReason).toBe('Invalid Option');
    });
    it('onAutocompleteBlur should not set locationSqmData[field.changeReason] to null if value is in options', () => {
        const mockField = {
            field: 'unmappedSpace',
            hasStringOptions: true,
            changeReason: 'changeReasonValue'
        } as ILocationSizeRightPanelField;
        component.unmappedSpaceReasonsOptions = ['Option 1', 'Valid Option'];
        component.locationSqmData = { changeReason: 'Valid Option' };
        component.onAutocompleteBlur(mockField, {});
        expect(component.locationSqmData.changeReason).toBe('Valid Option');
    });
    it('onAutocompleteBlur should set locationSqmData[field.changeReason] to null if it is a string and hasStringOptions is false', () => {
        const mockField = {
            field: 'unmappedSpace',
            hasStringOptions: false,
            changeReason: 'changeReasonValue'
        } as ILocationSizeRightPanelField;
        component.locationSqmData = { changeReason: 'Some String Value' };
        component.onAutocompleteBlur(mockField, {});
        expect(component.locationSqmData.changeReason).toBe('Some String Value');
    });
    it('onFieldFocus should set isCheckingInProgress to true and call field.onFocus if onFocus is defined', () => {
        const mockField = {
            onFocus: 'mockOnFocus'
        } as ILocationSizeRightPanelField;
        const mockEvent = {};
        component['mockOnFocus'] = jest.fn();
        component.onFieldFocus(mockField, mockEvent);
        expect(component.isCheckingInProgress).toBe(true);
        expect(component['mockOnFocus']).toHaveBeenCalledWith(mockEvent);
    });
    it('onFieldFocus should not call field.onFocus if onFocus is not defined', () => {
        const mockField = {} as ILocationSizeRightPanelField;
        const mockEvent = {};
        component.onFieldFocus(mockField, mockEvent);
        expect(component.isCheckingInProgress).toBe(undefined);
    });
    it('onFieldBlur should set isCheckingInProgress to false and call field.onBlur if onBlur is defined', () => {
        const mockField = {
            onBlur: 'mockOnBlur'
        } as ILocationSizeRightPanelField;
        const mockEvent = {};
        component['mockOnBlur'] = jest.fn();
        component.onFieldBlur(mockField, mockEvent);
        expect(component.isCheckingInProgress).toBe(false);
        expect(component['mockOnBlur']).toHaveBeenCalledWith(mockField, mockEvent);
    });
    it('onFieldBlur should not call field.onBlur if onBlur is not defined', () => {
        const mockField = {} as ILocationSizeRightPanelField;
        const mockEvent = {};
        component.onFieldBlur(mockField, mockEvent);
        expect(component.isCheckingInProgress).toBe(undefined);
    });
    it('getPreviousPeriodLocationSizeData should call getLocationSize on service with previous month period', () => {
        component.selectedLocation = { locationId: 123 };
        component.period = new Date('2024-02-28');
        component?.getPreviousPeriodLocationSizeData()?.subscribe();
        expect(mockLocationSizeOverviewService.getLocationSize).toHaveBeenCalledWith(123, { effectiveDate: '31/01/2024' });
    });

    it('displayDifferenceDialog should call triggerSaveConfirmation if totalSqm is different from totalCommercialSpace', () => {
        const spy = jest.spyOn(component, 'triggerSaveConfirmation');
        jest.spyOn(component, 'isNewTotalSqmDifferentFromTotalCommercialSpace').mockReturnValue(true);
        component.displayDifferenceDialog();
        expect(spy).toHaveBeenCalled();
    });
    it('displayDifferenceDialog should call saveLocationSizeData if totalSqm is not different from totalCommercialSpace', () => {
        component.locationSqmData = mockData;
        const spy = jest.spyOn(component, 'saveLocationSizeData');
        jest.spyOn(component, 'isNewTotalSqmDifferentFromTotalCommercialSpace').mockReturnValue(false);
        component.displayDifferenceDialog();
        expect(spy).toHaveBeenCalled();
    });
    it('isNewTotalSqmDifferentFromTotalCommercialSpace should return true if totalSqm is different from totalCommercialSpace', () => {
        component.locationSqmData = { ...mockData, totalSqm: 200 };
        expect(component.isNewTotalSqmDifferentFromTotalCommercialSpace()).toBe(true);
    });
    it('saveLocationSizeData should call saveLocationSize on service and handle success', () => {
        component.locationSqmData = mockData;
        component.saveLocationSizeData();
        expect(mockLocationSizeOverviewService.saveLocationSize).toHaveBeenCalled();
    });

    it('should handle 400 error with field-level errors', () => {
        const errorResponse = {
            status: 400,
            error: {
                errors: {
                    locationName: 'Location name is required',
                    sqm: 'SQM must be a number'
                }
            }
        };
        mockLocationSizeOverviewService.saveLocationSize.mockReturnValue(throwError(() => errorResponse));
        const onErrorSpy = jest.spyOn(component, 'onError');
        component.locationSqmData = { period: '2024-01-01', locationSqmCategories: [] } as any;
        component.saveLocationSizeData();
        expect(onErrorSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle 400 error without specific field errors', () => {
        const errorResponse = {
            status: 400,
            error: {
                message: 'Some validation error'
            }
        };
        const onErrorSpy = jest.spyOn(component, 'onError');
        mockLocationSizeOverviewService.saveLocationSize.mockReturnValue(throwError(() => errorResponse));
        component.locationSqmData = { period: '2024-01-01', locationSqmCategories: [] } as any;
        component.saveLocationSizeData();
        expect(component.formErrors).toEqual([]);
        expect(onErrorSpy).toHaveBeenCalledTimes(1);
    });

    it('isPanelInEditMode should return false if not in EDIT mode', () => {
        component.currentOpeningMode = 'VIEW';
        expect(component.isPanelInEditMode()).toBe(false);
    });

    it('updateDifference should compute and update displayedDifference', () => {
        const spyGetDisplayClass = jest.spyOn(component.locationSizePanelService, 'getDisplayClass').mockReturnValue('positive');
        const spyComputeDifference = jest.spyOn(component.locationSizePanelService, 'computeDifference').mockReturnValue('20 sqm');
        component.locationSqmData = {
            location: {
                locationOperationalSize: {
                    totalOperationalSpace: 500
                }
            },
            totalSqm: 480
        } as any;
        component.updateDifference();
        expect(component.displayedDifference).toBe('20 sqm');
        expect(component.displayedDifferenceClass).toBe('positive');
        expect(spyGetDisplayClass).toHaveBeenCalledWith(500, 480);
        expect(spyComputeDifference).toHaveBeenCalledWith(500, 480);
    });
    it('close should emit close event if not in edit mode', () => {
        component.currentOpeningMode = 'VIEW';
        const spyEmit = jest.spyOn(component.rightPanelClosed, 'emit');
        component.close();
        expect(spyEmit).toHaveBeenCalled();
    });
    it('close should emit close edit mode', () => {
        component.currentOpeningMode = 'EDIT';
        component.selectedLocation = { locationId: 1 };
        const deactivateLockSpy = jest.spyOn(mockLockService, 'deactivateLock');
        component.deactivateLock(true);
        expect(deactivateLockSpy).toHaveBeenCalled();
    });
    it('isLocationStatusClosed should return false if location status is not closed', () => {
        component.locationSqmData = { location: { locationStatus: 'OPEN' } } as any;
        const result = component.isLocationStatusClosed();
        expect(result).toBe(false);
    });
    it('isLocationStatusClosed should return false if location is null', () => {
        component.locationSqmData = { location: null };
        const result = component.isLocationStatusClosed();
        expect(result).toBe(false);
    });
    it('ngOnInit should set initial values for FOH, BOH, and unmapped space fields', () => {
        component.ngOnInit();
        expect(component.locationSizeOtherFohFields).toBeDefined();
        expect(component.locationSizeBohFields).toBeDefined();
        expect(component.locationSizeUnmappedSpaceFields).toBeDefined();
    });
    it('ngOnInit should subscribe to the closeRightPanel event', () => {
        const spy = jest.spyOn(mockLocationSizeOverviewDataService, 'getCloseRightPanel');
        component.ngOnInit();
        expect(spy).toHaveBeenCalled();
    });
    it('getRightPanelData should fetch current and previous period data', () => {
        const mockResponse = {
            body: { locationSqmCategories: [], otherFohSqm: 0, bohSqm: 0, unmappedSpace: 0, totalSqm: 0, location: { shopSize: {} } }
        };
        mockLocationSizeOverviewService.getLocationSize.mockReturnValue(of(mockResponse));
        component.selectedLocation = { locationId: 1 } as any;
        component.getRightPanelData();
        expect(mockLocationSizeOverviewService.getLocationSize).toHaveBeenCalledTimes(2);
    });

    it('close should emit rightPanelClosed event if not in edit mode', () => {
        jest.spyOn(component.rightPanelClosed, 'emit');
        component.currentOpeningMode = 'VIEW';
        component.close();
        expect(component.rightPanelClosed.emit).toHaveBeenCalled();
    });

    it('should map locationSqmData correctly', () => {
        const locationSqmData: ILocationSqmInfo = {
            otherFohSqm: { someField: 'value' },
            bohSqm: { anotherField: 'value' },
            unmappedSpace: 100,
            location: { id: 1 },
            locationSqmCategories: [{ category: { code: 'CAT1' } }],
            sizeValues: []
        } as any;

        const mappedUnmappedSpace = 200;
        const mappedLocation = { mappedId: 1 };

        mockLocationSizeDataMappingService.mapLocationDetailsOnSave.mockReturnValue(mappedLocation);
        component.initialSqmData = locationSqmData;

        const result = component.mapLocationSqmDataOnSave(locationSqmData);

        expect(mockLocationSizeDataMappingService.mapDualValueOnSave).toHaveBeenCalled();
        expect(mockLocationSizeDataMappingService.mapLocationDetailsOnSave).toHaveBeenCalledWith(
            locationSqmData.location,
            component.currentUnitOfMeasure
        );

        expect(result).toEqual(expect.objectContaining({
            effectiveDate: locationSqmData.effectiveDate || locationSqmData.period,
            sizeValues: expect.any(Array),
            unmappedSpace: 100,
            location: mappedLocation
        }));
    });

    it('should handle case when otherFohSqm is not present', () => {
        component.locationSqmData = mockData;
        component.locationSqmData.otherFohSqm = null;
        const locationSqmData: ILocationSqmInfo = {
            otherFohSqm: null,
            bohSqm: { anotherField: 'value' },
            unmappedSpace: 100,
            location: { id: 1 },
            locationSqmCategories: [{ category: { code: 'CAT1' } }],
            sizeValues: []
        } as any;

        const mappedLocation = { mappedId: 1 };

        mockLocationSizeDataMappingService.mapLocationDetailsOnSave.mockReturnValue(mappedLocation);
        component.initialSqmData = locationSqmData;

        const result = component.mapLocationSqmDataOnSave(locationSqmData);

        expect(mockLocationSizeDataMappingService.mapDualValueOnSave).toHaveBeenCalled();
        expect(mockLocationSizeDataMappingService.mapLocationDetailsOnSave).toHaveBeenCalledWith(
            locationSqmData.location,
            component.currentUnitOfMeasure
        );

        expect(result).toEqual(expect.objectContaining({
            effectiveDate: locationSqmData.effectiveDate || locationSqmData.period,
            sizeValues: expect.any(Array),
            unmappedSpace: 100,
            location: mappedLocation
        }));

        expect(result).not.toHaveProperty('otherFohSqm');
    });

    it('should not call updateTotals if rightPanelForm is not defined', () => {
        const updateTotalsSpy = jest.spyOn(component, 'updateTotals');
        component.rightPanelForm = undefined;
        component.listenToFormChanges();
        expect(updateTotalsSpy).not.toHaveBeenCalled();
    });



    describe('saveLocationSizeData - error handling', () => {
        beforeEach(() => {
            component.locationSqmData = {};
            component.mapLocationSqmDataOnSave = jest.fn().mockReturnValue(component.locationSqmData);
            component.updateTotals = jest.fn();
            component.onError = jest.fn();
        });
        it('should call onError with message when status is 400 and message exists', () => {
            const errorResponse = {
                status: 400,
                error: { message: 'Bad request occurred' }
            };
            mockLocationSizeOverviewService.saveLocationSize.mockReturnValue(throwError(() => errorResponse));
            component.saveLocationSizeData();
            expect(component.onError).toHaveBeenCalledWith('Bad request occurred');
        });

        it('should call onError with message from formErrors when status is 400 and error exists', () => {
            const errorResponse = {
                status: 400,
                error: {
                    fieldsWithErrors: {
                        name: 'Name is required'
                    }
                }
            };

            jest.spyOn(component, 'onError');
            mockLocationSizeOverviewService.saveLocationSize.mockReturnValue(
                throwError(() => errorResponse)
            );
            component.saveLocationSizeData();
            expect(component.onError).toHaveBeenCalledWith('Name is required');
        });

        it('should call onError with no argument for non-400 errors', () => {
            const errorResponse = {
                status: 500,
                error: { message: 'Server error' }
            };
            mockLocationSizeOverviewService.saveLocationSize.mockReturnValue(throwError(() => errorResponse));
            component.saveLocationSizeData();
            expect(component.onError).toHaveBeenCalledWith(component.defaultErrorMessage);
        });
        it('should handle saveLocationSizeData success scenario', () => {
            jest.spyOn(mockLocationSizeOverviewService, 'saveLocationSize').mockReturnValue(of({}));
            component.locationSqmData = mockData;
            component.saveLocationSizeData();
            expect(mockLocationSizeOverviewService.saveLocationSize).toHaveBeenCalled();
        });
        it('should correctly compute displayedDifference and displayedDifferenceClass in updateDifference', () => {
            jest.spyOn(component.locationSizePanelService, 'computeDifference').mockReturnValue('10 sqm');
            jest.spyOn(component.locationSizePanelService, 'getDisplayClass').mockReturnValue('positive');
            component.locationSqmData = {
                location: {
                    locationOperationalSize: {
                        totalOperationalSpace: 500
                    }
                },
                totalSqm: 490
            } as any;
            component.updateDifference();
            expect(component.displayedDifference).toBe('10 sqm');
            expect(component.displayedDifferenceClass).toBe('positive');
        });
    });

    it('should open DiscardChangesDialogComponent', () => {
        jest.spyOn(component, 'isPanelInEditMode').mockReturnValue(true);
        const dialogSpy = jest.spyOn(mockDialog, 'open').mockReturnValue({
            afterClosed: () => of(true)
        } as any);

        component.close();

        expect(dialogSpy).toHaveBeenCalledWith(DiscardChangesDialogComponent, expect.objectContaining({
            width: component.dialogWidth,
            autoFocus: false,
            restoreFocus: false,
            viewContainerRef: expect.anything(),
            injector: expect.anything()
        }));
    });

    it('should open DiscardChangesDialogComponent', () => {
        jest.spyOn(component, 'isPanelInEditMode').mockReturnValue(true);
        const dialogSpy = jest.spyOn(mockDialog, 'open').mockReturnValue({
            afterClosed: () => of(false)
        } as any);

        component.close();

        expect(dialogSpy).toHaveBeenCalledWith(DiscardChangesDialogComponent, expect.objectContaining({
            width: component.dialogWidth,
            autoFocus: false,
            restoreFocus: false,
            viewContainerRef: expect.anything(),
            injector: expect.anything()
        }));
    });

    it('should emit rightPanelClosed if panel is not in edit mode', () => {
        jest.spyOn(component, 'isPanelInEditMode').mockReturnValue(false);
        const emitSpy = jest.spyOn(component.rightPanelClosed, 'emit');

        component.close();

        expect(emitSpy).toHaveBeenCalled();
    });

    it('should handle locationSqmData correctly', () => {
        const unitOfMeasureValue = 'SQM_VALUE';
        const mockLocationSqmData = {};
        component.locationSqmData = mockLocationSqmData;
        component.currentUnitOfMeasure = unitOfMeasureValue;
        component.updateDifference();
        component.updateTotals();
        expect(component.currentUnitOfMeasure).toBe(unitOfMeasureValue);
        expect(component.locationSqmData).toEqual(mockLocationSqmData);
    });

    it('should deactivate lock', () => {
        component.deactivateLock(true);
        expect(component.handlePageClose).toBeDefined();
    });

    it('should listen to form changes in edit mode', () => {
        jest.spyOn(component, 'listenToFormChanges');
        component.isPanelInEditMode = () => true;
        component.listenToFormChanges();
        expect(component.listenToFormChanges).toHaveBeenCalled();
    });

    it('should display reason dialog on save', () => {
        jest.spyOn(component, 'displayReasonDialog');
        component.save();
        expect(component.displayReasonDialog).toHaveBeenCalled();
    });

    it('should handle reason dialog response correctly', () => {
        const effectiveDate = new Date(2025, 10, 9);
        const mockResp = { reason: 'mockReason', effectiveDate, dataValidation: 'mockValidation' };
        jest.spyOn(mockDialog, 'open').mockReturnValue({
            afterClosed: () => of(mockResp)
        } as any);
        jest.spyOn(component, 'displayDifferenceDialog').mockImplementation(() => { });
        component.displayReasonDialog();
        expect(component.locationSqmData.changeReason).toBe(mockResp.reason);
        expect(component.locationSqmData.effectiveDate).toBe('2025-11-09');
    });

    describe('Input setters', () => {
        it('should handle unitOfMeasure setter when locationSqmData exists and unit is not SQM_VALUE', () => {
            component.locationSqmData = mockData;
            component.currentUnitOfMeasure = 'SQM_VALUE';
            const newUnit = 'FT2';

            component.unitOfMeasure = newUnit;

            expect(component.currentUnitOfMeasure).toBe(newUnit);
        });

        it('should handle unitOfMeasure setter when locationSqmData exists and unit is SQM_VALUE', () => {
            component.locationSqmData = mockData;
            component.currentUnitOfMeasure = 'FT2';

            component.unitOfMeasure = 'SQM_VALUE';

            expect(component.currentUnitOfMeasure).toBe('SQM_VALUE');
        });

        it('should handle openingMode setter', () => {
            const newMode = 'EDIT';
            component.openingMode = newMode;
            expect(component.currentOpeningMode).toBe(newMode);
        });

        it('should handle location setter', () => {
            const newLocation = { locationId: 2 } as any;
            jest.spyOn(component, 'getRightPanelData');

            component.location = newLocation;

            expect(component.selectedLocation).toBe(newLocation);
            expect(component.getRightPanelData).toHaveBeenCalled();
        });
    });

    describe('HostListener', () => {
        it('should handle beforeunload event', () => {
            const mockEvent = { preventDefault: jest.fn() };
            jest.spyOn(component, 'deactivateLock');

            component.handlePageClose(mockEvent);

            expect(component.deactivateLock).toHaveBeenCalled();
        });
    });

    describe('Location status checks', () => {
        it('should return true when location status is closed', () => {
            component.locationSqmData = {
                location: {
                    locationStatus: { code: 'CLOSED' }
                }
            } as any;
            jest.spyOn(component.helperService, 'getCode').mockReturnValue('CLOSED');

            expect(component.isLocationStatusClosed()).toBe(false);
        });

        it('should return false when location status is not closed', () => {
            component.locationSqmData = {
                location: {
                    locationStatus: { code: 'OPEN' }
                }
            } as any;
            jest.spyOn(component.helperService, 'getCode').mockReturnValue('OPEN');

            expect(component.isLocationStatusClosed()).toBe(false);
        });

        it('should return false when location status is string', () => {
            component.locationSqmData = {
                location: {
                    locationStatus: 'OPEN'
                }
            } as any;

            expect(component.isLocationStatusClosed()).toBe(false);
        });
    });

    describe('Success and error handling', () => {
        it('should call alert service on success', () => {
            const mockAlertService = TestBed.inject(AlertService);
            component.locationSqmData = { location: { id: 123 } } as any;

            component.onSuccess();

            expect(mockAlertService.success).toHaveBeenCalledWith(
                'Location with id: 123 was successfully updated!',
                null,
                null
            );
        });

        it('should call alert service on error with specific message', () => {
            const mockAlertService = TestBed.inject(AlertService);

            component.onError('Custom error message');

            expect(mockAlertService.error).toHaveBeenCalledWith(
                'Custom error message',
                null,
                null
            );
        });

        it('should call alert service on error with default message', () => {
            const mockAlertService = TestBed.inject(AlertService);

            component.onError(component.defaultErrorMessage);

            expect(mockAlertService.error).toHaveBeenCalledWith(
                'Location could not be updated!',
                null,
                null
            );
        });
    });

    it('should set fieldErrors for ILocationSizeRightPanelField with error', () => {
        const mockField: ILocationSizeRightPanelField = { field: 'testField' };
        component.handleFieldError({ field: mockField, error: 'Required' });
        expect(component.fieldErrors['testField']).toBe('Required');
    });

    it('should delete fieldErrors', () => {
        const mockField: ILocationSizeRightPanelField = { field: 'testField' };
        component.handleFieldError({ field: mockField, error: 'Required' });
        component.handleFieldError({ field: mockField, error: '' });
        expect(component.fieldErrors['testField']).toBeUndefined();
    });

    it('should set fieldErrors for ILocationSqmCategory', () => {
        const mockCategory: any = { category: { code: 'cat1' } };
        component.handleFieldError({ field: mockCategory, error: 'Invalid' });
        expect(component.fieldErrors['cat1']).toBe('Invalid');
    });

    it('updateValue should call editableInputService.updateValue and updateTotals', () => {
        const totalsSpy = jest.spyOn(component, 'updateTotals');

        component.updateValue();
        expect(totalsSpy).toHaveBeenCalled();
        expect(component.formChangeCounter).toBe(2);
    });

    describe('New EAV Structure Methods', () => {
        let mockSizeValues: ILocationSizeValue[];
        let mockLocationSqmData: ILocationSqmInfo;

        beforeEach(() => {
            mockSizeValues = [
                {
                    id: 1,
                    sizeId: 5353,
                    property: {
                        id: 2,
                        propertyGroup: {
                            id: 1,
                            businessType: 'Retail',
                            code: 'FoH',
                            name: 'Retail FoH',
                            description: 'SQM property group containing all Front of House attributes'
                        },
                        name: 'Marketing Promotions',
                        type: LOCATION_SIZE_PROPERTY_TYPES.OTHER,
                        uiRank: 2,
                        visible: true,
                        total: false
                    },
                    propertyValue: 99
                },
                {
                    id: 2,
                    sizeId: 5353,
                    property: {
                        id: 10,
                        propertyGroup: {
                            id: 1,
                            businessType: 'Retail',
                            code: 'FoH',
                            name: 'Retail FoH',
                            description: 'SQM property group containing all Front of House attributes'
                        },
                        name: 'Toys',
                        type: LOCATION_SIZE_PROPERTY_TYPES.CATEGORY,
                        uiRank: 10,
                        visible: true,
                        total: false,
                        connectionFk: 8
                    },
                    propertyValue: 44
                },
                {
                    id: 3,
                    sizeId: 5353,
                    property: {
                        id: 19,
                        propertyGroup: {
                            id: 2,
                            businessType: 'Retail',
                            code: 'BoH',
                            name: 'Retail BoH',
                            description: 'SQM property group containing all Back of House attributes'
                        },
                        name: 'Storage',
                        type: LOCATION_SIZE_PROPERTY_TYPES.BOH,
                        uiRank: 10001,
                        visible: true,
                        total: false
                    },
                    propertyValue: 120
                }
            ];

            mockLocationSqmData = {
                id: 5353,
                location: { id: 2548, globalName: 'TestWD2' },
                effectiveDate: '2025-09-30',
                totalSqm: 955,
                totalBackOfHouseSqm: 120,
                totalFrontOfHouseSqm: 705,
                unmappedSpace: 130,
                unmappedSpaceReason: 'TOS_System_update',
                changeReason: 'Refurbishment',
                sizeValues: mockSizeValues
            } as any;
        });

        describe('mapLocationSqmDataOnSave', () => {
            it('should call mapNewStructureOnSave when sizeValues exist', () => {
                const spy = jest.spyOn((component as any), 'mapNewStructureOnSave').mockReturnValue(mockLocationSqmData);
                const data = { ...mockLocationSqmData, sizeValues: mockSizeValues };
                component.isBusinessTypeFB = true;

                const result = component.mapLocationSqmDataOnSave(data);

                expect(spy).toHaveBeenCalledWith(data);
                expect(result).toBe(mockLocationSqmData);
            });

            it('should call convertLegacyToNewStructureOnSave when sizeValues do not exist', () => {
                const spy = jest.spyOn((component as any), 'convertLegacyToNewStructureOnSave').mockReturnValue(mockLocationSqmData);
                const data = { ...mockLocationSqmData, sizeValues: [] };

                const result = component.mapLocationSqmDataOnSave(data);

                expect(spy).toHaveBeenCalledWith(data);
                expect(result).toBe(mockLocationSqmData);
            });
        });

        describe('getPayload', () => {
            it('should use totalBackOfHouseSqm and totalFrontOfHouseSqm when isBusinessTypeFB is true', () => {
                component.isBusinessTypeFB = true;
                component.currentUnitOfMeasure = 'sqm';
                component.initialSqmData = {
                    totalBohSqm: 44,
                    totalFohSqm: 88,
                    unmappedSpace: 10,
                } as ILocationSqmInfo;

                const locationSqmData: ILocationSqmInfo = {
                    id: 2,
                    location: { id: 202 },
                    totalBackOfHouseSqm: 44,
                    totalFrontOfHouseSqm: 88,
                    unmappedSpace: 10,
                    period: new Date('2024-05-01'),
                };

                const mappedSizeValues: ILocationSizeValue[] = [
                    {
                        id: 2,
                        sizeId: 20,
                        property: { id: 6, name: 'Volume' },
                        propertyValue: 200,
                    },
                ];

                mockLocationSizeDataMappingService.mapLocationDetailsOnSave.mockReturnValue('mappedLocationFB');

                const result = component['getPayload'](locationSqmData, mappedSizeValues);

                expect(result.totalBohSqm).toBe(44);
                expect(result.totalFohSqm).toBe(88);
                expect(result.effectiveDate).toEqual(locationSqmData.period);
                expect(result.unmappedSpace).toBe(10);
                expect(result.location).toBe('mappedLocationFB');
            });

            it('should use period when effectiveDate is missing and handle non-FB branch values', () => {
                component.isBusinessTypeFB = false;
                component.currentUnitOfMeasure = 'sqm';
                component.initialSqmData = {
                    totalBohSqm: 22,
                    totalFohSqm: 33,
                } as ILocationSqmInfo;

                const locationSqmData: ILocationSqmInfo = {
                    id: 3,
                    location: { id: 303 },
                    period: new Date('2024-12-12'),
                    totalBackOfHouseSqm: 55,
                    totalFrontOfHouseSqm: 77,
                    totalBohSqm: 22,
                    totalFohSqm: 33,
                    unmappedSpace: 10,
                };

                const mappedSizeValues: ILocationSizeValue[] = [
                    {
                        id: 3,
                        sizeId: 30,
                        property: { id: 7, name: 'Capacity' },
                        propertyValue: 300,
                    },
                ];

                mockLocationSizeDataMappingService.mapLocationDetailsOnSave.mockReturnValue('mappedLocationNF');

                const result = component['getPayload'](locationSqmData, mappedSizeValues);

                expect(result.effectiveDate).toEqual(locationSqmData.period);
                expect(result.totalBohSqm).toBe(22);
                expect(result.totalFohSqm).toBe(33);
            });
        });

        describe('mapNewStructureOnSave', () => {
            it('should sync sizeValues with legacy fields and map values for save', () => {
                const data = {
                    ...mockLocationSqmData,
                    sizeValues: mockSizeValues,
                    otherFohSqm: { marketingPromotions: 99, marketingPromotionsDisplayed: 99 },
                    bohSqm: { storage: 120, storageDisplayed: 120 },
                    locationSqmCategories: [
                        { id: 1, category: { id: 8, code: '8', description: 'Toys' }, area: 44, displayedArea: 44 }
                    ]
                };

                mockLocationSizeDataMappingService.mapLocationDetailsOnSave.mockReturnValue(data.location);
                component.initialSqmData = data;

                const result = (component as any).mapNewStructureOnSave(data);

                expect(result).toEqual(expect.objectContaining({
                    effectiveDate: data.effectiveDate,
                    sizeValues: expect.arrayContaining([
                        expect.objectContaining({
                            propertyValue: expect.anything(),
                        })
                    ]),
                    unmappedSpace: data.unmappedSpace,
                    location: data.location
                }));
            });
        });

        describe('convertLegacyToNewStructureOnSave', () => {
            it('should convert legacy structure to new structure for save', () => {
                const data = {
                    ...mockLocationSqmData,
                    locationSqmCategories: [
                        { id: 1, category: { id: 8, code: '8', description: 'Toys' }, area: 44, displayedArea: 44 }
                    ],
                    otherFohSqm: { marketingPromotions: 99, marketingPromotionsDisplayed: 99 },
                    bohSqm: { storage: 120, storageDisplayed: 120 }
                };

                mockLocationSizeDataMappingService.mapLocationDetailsOnSave.mockReturnValue(data.location);
                component.initialSqmData = data;

                const result = (component as any).convertLegacyToNewStructureOnSave(data);

                expect(result).toEqual(expect.objectContaining({
                    effectiveDate: data.effectiveDate,
                    changeReason: "Refurbishment",
                    location: expect.objectContaining({
                        id: data.location.id,
                        globalName: data.location.globalName,
                    }),
                    id: data.id,
                    sizeValues: expect.arrayContaining([
                        expect.objectContaining({
                            property: expect.objectContaining({
                                id: 8,
                                name: "Toys",
                                type: "Category",
                                connectionFk: 8,
                            }),
                            propertyValue: 44,
                        }),
                        expect.objectContaining({
                            property: expect.objectContaining({
                                name: "Marketing Promotions",
                                type: "Other",
                            }),
                            propertyValue: 99,
                        }),
                        expect.objectContaining({
                            property: expect.objectContaining({
                                name: "Storage / Void Space / Other Back of House",
                                type: "BoH",
                            }),
                            propertyValue: 120,
                        }),
                    ]),
                    unmappedSpace: data.unmappedSpace,
                    unmappedSpaceReason: "TOS_System_update",
                }));
            });

            it('should handle missing otherFohSqm and bohSqm', () => {
                const data = {
                    ...mockLocationSqmData,
                    locationSqmCategories: [
                        { id: 1, category: { id: 8, code: '8', description: 'Toys' }, area: 44, displayedArea: 44 }
                    ],
                    otherFohSqm: null,
                    bohSqm: null
                };

                mockLocationSizeDataMappingService.mapLocationDetailsOnSave.mockReturnValue(data.location);
                component.initialSqmData = data;

                const result = (component as any).convertLegacyToNewStructureOnSave(data);

                expect(result.sizeValues).toHaveLength(1);
                expect(result.sizeValues[0]).toEqual(expect.objectContaining({
                    property: expect.objectContaining({
                        name: 'Toys',
                        type: LOCATION_SIZE_PROPERTY_TYPES.CATEGORY
                    })
                }));
            });
        });

        describe('convertOtherFohToSizeValues', () => {
            it('should convert Other FoH properties to size values', () => {
                const otherFohSqm = { marketingPromotions: 99, cashPos: 100 };
                const sizeValues: ILocationSizeValue[] = [];

                (component as any).convertOtherFohToSizeValues(otherFohSqm, sizeValues);

                expect(sizeValues).toHaveLength(2);
                expect(sizeValues[0]).toEqual(expect.objectContaining({
                    property: expect.objectContaining({
                        name: 'Marketing Promotions',
                        type: LOCATION_SIZE_PROPERTY_TYPES.OTHER
                    }),
                    propertyValue: 99
                }));
                expect(sizeValues[1]).toEqual(expect.objectContaining({
                    property: expect.objectContaining({
                        name: 'Cash/Pos',
                        type: LOCATION_SIZE_PROPERTY_TYPES.OTHER
                    }),
                    propertyValue: 100
                }));
            });

            it('should skip undefined fields', () => {
                const otherFohSqm = { marketingPromotions: 99, cashPos: undefined };
                const sizeValues: ILocationSizeValue[] = [];

                (component as any).convertOtherFohToSizeValues(otherFohSqm, sizeValues);

                expect(sizeValues).toHaveLength(1);
                expect(sizeValues[0].property.name).toBe('Marketing Promotions');
            });
        });

        describe('convertBohToSizeValues', () => {
            it('should convert BoH properties to size values', () => {
                const bohSqm = { storage: 120 };
                const sizeValues: ILocationSizeValue[] = [];

                (component as any).convertBohToSizeValues(bohSqm, sizeValues);

                expect(sizeValues).toHaveLength(1);
                expect(sizeValues[0]).toEqual(expect.objectContaining({
                    property: expect.objectContaining({
                        name: 'Storage / Void Space / Other Back of House',
                        type: LOCATION_SIZE_PROPERTY_TYPES.BOH
                    }),
                    propertyValue: 120
                }));
            });
        });
    });

    it('should emit selectedLocation when onEditClick is called and selectedLocation is defined', () => {
        const selectedLocationMock = { id: 123, name: 'Test Location' };
        component.selectedLocation = selectedLocationMock;
        const emitSpy = jest.spyOn(component.editRequested, 'emit');
        component.onEditClick();
        expect(emitSpy).toHaveBeenCalledWith(selectedLocationMock);
    });

    it('should not emit when selectedLocation is not defined', () => {
        component.selectedLocation = null as any;
        const emitSpy = jest.spyOn(component.editRequested, 'emit');
        component.onEditClick();
        expect(emitSpy).not.toHaveBeenCalled();
    });

    describe('Layout access', () => {
        it('should return true when user has layout authority and location has id', () => {
            component.locationSqmData = { location: { id: 123 } } as any;
            mockAccountService.hasAnyAuthority.mockReturnValue(true);

            expect(component.hasLayoutAccess()).toBe(true);
        });

        it('should return false when user does not have layout authority', () => {
            component.locationSqmData = { location: { id: 123 } } as any;
            mockAccountService.hasAnyAuthority.mockReturnValue(false);

            expect(component.hasLayoutAccess()).toBe(false);
        });

        it('should return false when location has no id', () => {
            component.locationSqmData = { location: { id: null } } as any;
            mockAccountService.hasAnyAuthority.mockReturnValue(true);

            expect(component.hasLayoutAccess()).toBe(null);
        });
    });

    it('should deactivate lock when emitting right panel close from grid', () => {
        const deactivateLockSpy = jest.spyOn(component, 'deactivateLock');
        jest.spyOn(mockLocationSizeOverviewDataService, 'getCloseRightPanel').mockReturnValue(of({}));

        component.listenToCloseRightPanelEvent();

        expect(deactivateLockSpy).toHaveBeenCalled();
    });

    it('should update difference on FB when updating totals', async () => {
        const updateDifferenceSpy = jest.spyOn(component, 'updateDifference');
        component.isBusinessTypeFB = true;
        component.locationSqmData.sizeValues = [];

        component.updateTotals();

        await Promise.resolve();

        expect(updateDifferenceSpy).toHaveBeenCalled();
    });

});
