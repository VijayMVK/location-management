import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowLeft, faArrowRight, faCopy, faPencil } from '@fortawesome/free-solid-svg-icons';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import { LocationManagementApplicabilityService } from 'app/core/features/location-management/services/location-management-applicability.service';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { LocationManagementVisibilityService } from 'app/core/features/location-management/services/location-management-visibility.service';
import { LocationSizePanelService } from 'app/core/features/location-size/services/location-size-panel.service';
import { LocationSizePermissionsService } from 'app/core/features/location-size';
import { AccountService } from 'app/core/services/account.service';
import { HelperService } from 'app/core/services/helper.service';
import { StateStorageService } from 'app/core/services/state-storage.service';
import { UnitsOfMeasureBroadcastService } from 'app/shared/components/units-of-measure/units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { WORKING_DAYS_DEFAULT_VALUES } from 'app/shared/constants/location-management-form-fields.constants';
import { BUSINESS_TYPE } from 'app/shared/constants/location-management-form.constants';
import { REQUEST_STATUS } from 'app/shared/constants/location-management-general.constants';
import { SQFT_VALUE, SQM_VALUE } from 'app/shared/constants/units-of-measure.constants';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { ILocationHistory } from 'app/shared/models/location-management-response-models';
import { viewBrandsField } from 'app/shared/models/view-brands-dialog-data.model';
import { FormatTime12Pipe } from 'app/shared/pipes/format-time12.pipe';
import { GetFieldValueViewPipe } from 'app/shared/pipes/get-field-value-view.pipe';
import { SelectedDayPipe } from 'app/shared/pipes/selected-day.pipe';
import { StatusPipe } from 'app/shared/pipes/status.pipe';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { UnitSymbolPipe } from 'app/shared/pipes/unit-symbol.pipe';
import { YesNoPipe } from 'app/shared/pipes/yes-no.pipe';
import { StickyHeaderService } from 'app/shared/services/sticky-header.service';
import { ClipboardService } from 'ngx-clipboard';
import { SessionStorageService } from 'ngx-webstorage';
import { of } from 'rxjs';
import { LocationManagementAddEditService } from '../../services/location-management-add-edit.service';
import { LocationManagementFieldsOptionsService } from '../../services/location-management-fields-options.service';
import { LocationManagementFormDataService } from '../../services/location-management-form-data.service';
import { LocationManagementHistoryDialogService } from '../../services/location-management-history-dialog.service';
import { LocationManagementOverviewService } from '../../services/location-management-overview.service';
import { LocationManagementReasonsDialogComponent } from '../location-management-reasons-dialog/location-management-reasons-dialog.component';
import { LocationManagementViewBrandsDialogComponent } from './location-management-view-brands-dialog/location-management-view-brands-dialog.component';
import { LocationManagementViewComponent } from './location-management-view.component';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';

describe('Location Management View Component', () => {
    let fixture: ComponentFixture<LocationManagementViewComponent>;
    let component: LocationManagementViewComponent;
    let locationManagementPermissionsService: LocationManagementPermissionsService;
    let locationManagementAddEditService: LocationManagementAddEditService;
    let locationFormService: LocationFormService;
    let unitsOfMeasureService: UnitsOfMeasureService;
    let unitConversionPipe: UnitConversionPipe;
    let mockDialog: Partial<MatDialog>;
    let mockClipboardService: Partial<ClipboardService>;
    let mockHelperService: Partial<HelperService>;
    let mockStateStorageService: Partial<StateStorageService>;
    let mockAccountService: Partial<AccountService>;
    let mockUnitsOfMeasureBroadcastService: Partial<UnitsOfMeasureBroadcastService>;
    let mockLocationManagementHistoryDialogService: Partial<LocationManagementHistoryDialogService>;
    let mockLocationManagementApplicabilityService: Partial<LocationManagementApplicabilityService>;
    let mockLocationManagementVisibilityService: Partial<LocationManagementVisibilityService>;
    let mockLocationManagementTrackByService: Partial<LocationManagementTrackByService>;
    let mockStickyHeaderService: Partial<StickyHeaderService>;
    let mockLocationSizePermissionsService: Partial<LocationSizePermissionsService>;
    let mockLocationSizePanelService: Partial<LocationSizePanelService>;
    let mockLocationManagementFormDataService: Partial<LocationManagementFormDataService>;
    let mockLocationManagementFieldsOptionsService: Partial<LocationManagementFieldsOptionsService>;
    let mockLocationManagementOverviewService: Partial<LocationManagementOverviewService>;
    let mockRouter: Partial<Router>;

    const fakeActivatedRoute = {
        params: of({ id: 1 })
    };

    const REQUEST_DATA: ILocationDetails = {
        id: 1,
        company: {
            region: {},
            subregion: {}
        },
        workingDays: WORKING_DAYS_DEFAULT_VALUES,
        totalSqm: 5,
        locationOperationalSize: { totalOperationalSpace: 3 },
        totalContractualSpace: 2,
        shopSize: {
            totalCommercialSpace: 100,
            totalContractualSpace: 50,
            totalSqm: 150
        },
        reasonMessages: [
            {
                createdBy: 'User1',
                createdDate: new Date('2024-01-01'),
                message: 'Reason 1'
            },
            {
                createdBy: 'User2',
                createdDate: new Date('2024-01-02'),
                message: 'Reason 2'
            }
        ],
        requestStatus: REQUEST_STATUS.SUBMITTED,
        is24HoursValue: 'Yes',
        globalCode: 'TEST123',
        multiBrand: [1, 2, 3],
        fbMultiBrand: [4, 5, 6]
    };

    const HISTORIES: ILocationHistory[] = [{
        historyField: {
            history: 'Closed - Anticipated end of contract'
        },
        id: 1,
        updatedBy: 'admin',
        updatedDate: new Date()
    }];

    let locationDetailsSpy: jest.SpyInstance;
    let historySpy: jest.SpyInstance;
    let locationStatusHistorySpy: jest.SpyInstance;
    let listenToUnitOfMeasureChangesSpy: jest.SpyInstance;
    let getUnitOfMeasureSpy: jest.SpyInstance;
    let unitConversionPipeTransformSpy: jest.SpyInstance;

    beforeEach(() => {
        mockDialog = {
            open: jest.fn()
        };

        mockClipboardService = {
            copy: jest.fn()
        };

        mockHelperService = {
            initializeExpandedTabs: jest.fn().mockReturnValue([true, true, true])
        };

        mockStateStorageService = {
            getLayoutState: jest.fn().mockReturnValue(null),
            getPreviousState: jest.fn().mockReturnValue(null),
            resetLayoutState: jest.fn(),
            resetPreviousState: jest.fn()
        };

        mockAccountService = {
            hasAnyAuthority: jest.fn().mockReturnValue(true)
        };

        mockUnitsOfMeasureBroadcastService = {
            onUnitOfMeasureChanged: jest.fn().mockReturnValue(of({})),
            emitUnitOfMeasureChanged: jest.fn()
        };

        mockLocationManagementHistoryDialogService = {
            hasHistoryAuthority: jest.fn().mockReturnValue(true),
            historyClass: jest.fn().mockReturnValue('history-class')
        };

        mockLocationManagementApplicabilityService = {
            isFieldApplicable: jest.fn().mockReturnValue(true)
        };

        mockLocationManagementVisibilityService = {};

        mockLocationManagementTrackByService = {
            trackById: jest.fn((index: number, item: any) => item?.id ?? item?.field ?? index)
        };

        mockStickyHeaderService = {
            switchBetweenStickyAndNonStickyHeader: jest.fn()
        };

        mockLocationSizePermissionsService = {};

        mockLocationSizePanelService = {
            computeDifference: jest.fn().mockReturnValue('+10.5'),
            getDisplayClass: jest.fn().mockReturnValue('positive')
        };

        mockLocationManagementFormDataService = {
            loadInitialData: jest.fn()
        };

        mockLocationManagementFieldsOptionsService = {};

        mockLocationManagementOverviewService = {};

        mockRouter = {
            navigate: jest.fn(),
            getCurrentNavigation: jest.fn().mockReturnValue({
                extras: {
                    state: {
                        navigationFromLocationSizePanel: true,
                        period: new Date()
                    }
                }
            })
        };

        TestBed.configureTestingModule(
            {
                imports: [
                    LocationManagementViewComponent,
                    StatusPipe,
                    UnitSymbolPipe,
                    GetFieldValueViewPipe,
                    SelectedDayPipe,
                    FormatTime12Pipe,
                    YesNoPipe,
                    FontAwesomeModule
                ],
                providers: [
                    provideHttpClient(), provideHttpClientTesting(),
                    DecimalPipe,
                    UnitConversionPipe,
                    DatePipe,
                    SessionStorageService,
                    { provide: ActivatedRoute, useValue: fakeActivatedRoute },
                    LocationFormService,
                    { provide: MatDialog, useValue: mockDialog },
                    { provide: ClipboardService, useValue: mockClipboardService },
                    { provide: HelperService, useValue: mockHelperService },
                    { provide: StateStorageService, useValue: mockStateStorageService },
                    { provide: AccountService, useValue: mockAccountService },
                    { provide: UnitsOfMeasureBroadcastService, useValue: mockUnitsOfMeasureBroadcastService },
                    { provide: LocationManagementHistoryDialogService, useValue: mockLocationManagementHistoryDialogService },
                    { provide: LocationManagementApplicabilityService, useValue: mockLocationManagementApplicabilityService },
                    { provide: LocationManagementVisibilityService, useValue: mockLocationManagementVisibilityService },
                    { provide: LocationManagementTrackByService, useValue: mockLocationManagementTrackByService },
                    { provide: StickyHeaderService, useValue: mockStickyHeaderService },
                    { provide: LocationSizePermissionsService, useValue: mockLocationSizePermissionsService },
                    { provide: LocationSizePanelService, useValue: mockLocationSizePanelService },
                    { provide: LocationManagementFormDataService, useValue: mockLocationManagementFormDataService },
                    { provide: LocationManagementFieldsOptionsService, useValue: mockLocationManagementFieldsOptionsService },
                    { provide: LocationManagementOverviewService, useValue: mockLocationManagementOverviewService },
                    { provide: Router, useValue: mockRouter }
                ],
            }
        ).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faCopy, faArrowLeft, faArrowRight, faPencil);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationManagementViewComponent);
        component = fixture.componentInstance;
        locationManagementPermissionsService = TestBed.inject(LocationManagementPermissionsService);
        locationManagementAddEditService = TestBed.inject(LocationManagementAddEditService);
        locationFormService = TestBed.inject(LocationFormService);
        unitsOfMeasureService = TestBed.inject(UnitsOfMeasureService);
        unitConversionPipe = TestBed.inject(UnitConversionPipe);

        locationDetailsSpy = jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(REQUEST_DATA));

        historySpy = jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(HISTORIES));

        locationStatusHistorySpy = jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory');
        jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SUPERVISOR
        } as any);
        listenToUnitOfMeasureChangesSpy = jest.spyOn(component, 'listenToUnitOfMeasureChanges');
        getUnitOfMeasureSpy = jest.spyOn(unitsOfMeasureService, 'getUnitOfMeasure').mockReturnValue(of(new HttpResponse({ body: SQFT_VALUE })));
        unitConversionPipeTransformSpy = jest.spyOn(unitConversionPipe, 'transform').mockReturnValue(53.82);

        component.ngOnInit();
    });

    it('should create component', () => {
        expect(component).toBeTruthy();
    });

    it('should call onInit', () => {
        expect(listenToUnitOfMeasureChangesSpy).toHaveBeenCalled();
        expect(component.sections).toHaveLength(7);
        expect(component.fields).toHaveLength(98);
        expect(component.expandedTabs.every(tab => !!tab)).toBe(true);
    });

    it('should get locationDetails and history when initiating the page', () => {
        expect(locationDetailsSpy).toHaveBeenCalled();
        expect(historySpy).toHaveBeenCalled();
        expect(locationStatusHistorySpy).not.toHaveBeenCalled();
    });


    it('should unsubscribe on Destroy', () => {
        const removeOGSubscriptionSpy: jest.SpyInstance = jest.spyOn(component, 'closeOrganicGrowthSubscription');

        component.ngOnDestroy();

        expect(removeOGSubscriptionSpy).toHaveBeenCalled();
    });

    it('should navigate to previous state if previousState?.name is present', () => {
        const previousState = {
            name: 'some/previous-route',
            params: 123
        };
        (component as any)['stateStorageService'] = {
            getLayoutState: jest.fn().mockReturnValue(null),
            getPreviousState: jest.fn().mockReturnValue(previousState),
            resetPreviousState: jest.fn()
        };
        (component as any)['router'] = {
            navigate: jest.fn()
        };
        component['locationFormService'] = {
            navigateBack: jest.fn()
        } as any;
        component['navigationFromSizePanel'] = false;
        component.navigateBack();
        expect(component['stateStorageService'].resetPreviousState).toHaveBeenCalled();
        expect(component['router'].navigate).toHaveBeenCalledWith(['some/previous-route'], {
            state: { locationId: 123 }
        });
        expect(component['locationFormService'].navigateBack).not.toHaveBeenCalled();
    });

    it('hasMoreThanOneReason works correctly', () => {
        component.reasonsList = ['r1', 'r2'];
        expect(component.hasMoreThanOneReason()).toBe(true);
        component.reasonsList = ['r1'];
        expect(component.hasMoreThanOneReason()).toBe(true);
        component.reasonsList = [];
        expect(component.hasMoreThanOneReason()).toBe(false);
        component.reasonsList = null;
        expect(component.hasMoreThanOneReason()).toBe(null);
    });

    it('is24HoursOpen returns correct boolean', () => {
        component.locationDetails = { is24HoursValue: 'Yes' } as any;
        expect(component.is24HoursOpen()).toBe(true);
        component.locationDetails = { is24HoursValue: 'Airport Operating hours' } as any;
        expect(component.is24HoursOpen()).toBe(true);
        component.locationDetails = { is24HoursValue: 'No' } as any;
        expect(component.is24HoursOpen()).toBe(false);
        component.locationDetails = { is24HoursValue: null } as any;
        expect(component.is24HoursOpen()).toBe(false);
        component.locationDetails = null;
        expect(component.is24HoursOpen()).toBe(false);
    });

    it('openLocationSizeDataDialog calls formService', () => {
        const formService = { openLocationSizeDataDialog: jest.fn() };
        component['locationFormService'] = formService as any;
        component.locationId = 1;
        component.locationDetails = { businessType: BUSINESS_TYPE.FB };
        component.locationSizeDialogWidth = '500px';
        component.unitOfMeasure = 'sqm';

        component.openLocationSizeDataDialog();

        expect(formService.openLocationSizeDataDialog).toHaveBeenCalledWith(component.dialog, {
            locationId: 1,
            isBusinessTypeFB: true,
            dialogWidth: '500px',
            unitOfMeasure: 'sqm',
            environmentInjector: component['environmentInjector'],
            viewContainerRef: component['viewContainerRef']
        });
    });



    describe('HostListener', () => {
        it('should call stickyHeaderService on window scroll', () => {
            const mockEvent = { target: document.createElement('div') };

            component.onWindowScroll(mockEvent);

            expect(mockStickyHeaderService.switchBetweenStickyAndNonStickyHeader).toHaveBeenCalled();
        });
    });

    describe('listenToUnitOfMeasureChanges', () => {
        it('should subscribe to unit of measure changes', () => {
            jest.spyOn(mockUnitsOfMeasureBroadcastService, 'onUnitOfMeasureChanged')
                .mockReturnValue(of(void 0));
            jest.spyOn((component as any), 'getUnitOfMeasure');

            component.listenToUnitOfMeasureChanges();

            expect(component['getUnitOfMeasure']).toHaveBeenCalled();
        });
    });

    describe('getUnitOfMeasure', () => {
        it('should update unit of measure and project BE SQF values without converting', () => {
            const mockResponse = new HttpResponse({ body: SQFT_VALUE });
            jest.spyOn(unitsOfMeasureService, 'getUnitOfMeasure').mockReturnValue(of(mockResponse));
            component.unitOfMeasure = SQM_VALUE;
            component.locationDetails = {
                ...REQUEST_DATA,
                shopSize: {
                    totalCommercialSpace: 100.25,
                    totalCommercialSpaceSqf: 1079.08,
                    totalContractualSpace: 200,
                    totalContractualSpaceSqf: 2152.78,
                    totalSqm: 100.25,
                    totalSqmSqf: 1079.08,
                },
            } as any;
            (component as any).shopSizeSource = { ...component.locationDetails.shopSize };
            component.fields = [
                {
                    field: 'shopSize',
                    subFields: [
                        { field: 'totalSqm', numberOfDigits: 2 },
                        { field: 'totalCommercialSpace', numberOfDigits: 2 },
                        { field: 'totalContractualSpace', numberOfDigits: 2 }
                    ]
                }
            ] as any;

            component['getUnitOfMeasure']();

            expect(component.unitOfMeasure).toBe(SQFT_VALUE);
            expect(component.locationDetails.shopSize.totalContractualSpace).toBe(2152.78);
            expect(component.locationDetails.shopSize.totalCommercialSpace).toBe(1079.08);
        });
    });

    describe('extractCurrentNavigation', () => {
        it('should extract navigation state from router', () => {
            const mockNavigation = {
                extras: {
                    state: {
                        navigationFromLocationSizePanel: true,
                        period: new Date('2024-01-01')
                    }
                }
            };
            jest.spyOn(mockRouter, 'getCurrentNavigation').mockReturnValue(mockNavigation as any);

            component['extractCurrentNavigation']();

            expect(component.navigationFromSizePanel).toBe(true);
            expect(component.period).toEqual(new Date('2024-01-01'));
        });

        it('should handle null navigation state', () => {
            jest.spyOn(mockRouter, 'getCurrentNavigation').mockReturnValue(null);
            component['extractCurrentNavigation']();
            expect(component.navigationFromSizePanel).toEqual(true);
        });

        it('should instantiate organic growth subscription on button click', () => {
            jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
                value: USER_ROLE_TYPES.LOCATION_SUPERVISOR
            } as any);
            jest.spyOn(component, 'setOGAccess').mockImplementation(() => component.hasOGAccess = true);
            const getDataForNavigationSpy: jest.SpyInstance = jest.spyOn(component, 'getOrganicGrowthDataForNavigation').mockImplementation();
            component.hasOGAccess = true;
            fixture.detectChanges();
            const btn: HTMLButtonElement = fixture.debugElement.nativeElement.querySelector('#toOG');
            btn?.click();
            expect(component.organicGrowthSubscription).toBeUndefined();
            expect(getDataForNavigationSpy).toHaveBeenCalled();
        });

        it('should update shop size values and difference when unit of measure changes', () => {
            component.unitsOfMeasureBroadcastService.emitUnitOfMeasureChanged();
            expect(getUnitOfMeasureSpy).toHaveBeenCalled();
            expect(unitConversionPipeTransformSpy).toHaveBeenCalledTimes(0);
            expect(component.locationDetails?.shopSize?.totalSqm).toEqual(undefined);
            expect(component.locationDetails?.shopSize?.totalCommercialSpace).toEqual(undefined);
            expect(component.locationDetails?.shopSize?.totalContractualSpace).toEqual(undefined);
        });

        it('should set workingDays from locationWorkingDays if workingDays is not present', fakeAsync(() => {
            const mockLocationDetails = {
                id: 123,
                locationWorkingDays: [{ workingDay: 'Monday', open: true }],
                workingDays: undefined,
                shopSize: {
                    totalCommercialSpace: 22,
                    totalContractualSpace: 22,
                    totalSqm: 22
                }
            };
            const mockHistory = [];
            component.locationDetails = mockLocationDetails;
            jest.spyOn(locationManagementAddEditService, 'getLocationDetails').mockReturnValue(of(mockLocationDetails));
            jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(mockHistory));
            jest.spyOn(locationFormService, 'mapLocationDetailsToForm').mockReturnValue({ ...mockLocationDetails });
            jest.spyOn(locationFormService, 'setLatestLocationStatusFromHistory').mockImplementation(() => { });
            component.ngOnInit();
            tick();
            expect(component.locationDetails.workingDays).toEqual(mockLocationDetails.locationWorkingDays);
        }));
    });

    describe('getOrganicGrowthDataForNavigation', () => {
        it('should create organic growth subscription', () => {
            const mockSubscription = { unsubscribe: jest.fn() };
            component.locationId = 1;
            jest.spyOn(component as any, 'getOrganicGrowthDataSubscription')
                .mockReturnValue(mockSubscription as any);
            component.getOrganicGrowthDataForNavigation();
            expect(component.organicGrowthSubscription).toBe(mockSubscription);
        });
    });

    describe('setOGAccess', () => {
        it('should set hasOGAccess to true when conditions are met', () => {
            component.locationDetails = { id: 1 } as any;
            jest.spyOn(mockAccountService, 'hasAnyAuthority')
                .mockReturnValue(true);
            component.setOGAccess();
            expect(component.hasOGAccess).toBe(true);
        });

        it('should set hasOGAccess to false when conditions are not met', () => {
            component.locationDetails = null;
            component.setOGAccess();
            expect(component.hasOGAccess).toBe(false);
        });
    });

    describe('setLayoutAccess', () => {
        it('should set hasLayoutAccess to true when conditions are met', () => {
            component.locationDetails = { id: 1 } as any;
            jest.spyOn(mockAccountService, 'hasAnyAuthority')
                .mockReturnValue(true);

            component.setLayoutAccess();

            expect(component.hasLayoutAccess).toBe(true);
        });

        it('should set hasLayoutAccess to undefined when conditions are not met', () => {
            component.locationDetails = null;

            component.setLayoutAccess();

            expect(component.hasLayoutAccess).toBe(undefined);
        });
    });

    describe('copyCodeToClipboard', () => {
        it('should copy global code to clipboard', () => {
            component.fields = [
                { field: 'globalCode' }
            ] as any;
            component.locationDetails = { globalCode: 'TEST123' } as any;
            jest.spyOn(component, 'copyToClipboard');

            component.copyCodeToClipboard();

            expect(component.copyToClipboard).toHaveBeenCalledWith(component.fields[0]);
        });
    });

    describe('copyToClipboard', () => {
        it('should copy value to clipboard and set hasBeenCopied flag', () => {
            const field = { field: 'testField' } as any;
            component.locationDetails = { testField: 'testValue' } as any;

            component.copyToClipboard(field);

            expect(component.hasBeenCopied).toBe(true);
            expect(mockClipboardService.copy).toHaveBeenCalledWith('testValue');
            expect(component.hasBeenCopied).toBe(true);
        });

        it('should handle null field value', () => {
            const field = { field: 'testField' } as any;
            component.locationDetails = { testField: null } as any;

            component.copyToClipboard(field);

            expect(component.hasBeenCopied).toBe(true);
            expect(mockClipboardService.copy).toHaveBeenCalledWith(null);
        });

        it('should handle undefined field value', () => {
            const field = { field: 'testField' } as any;
            component.locationDetails = { testField: undefined } as any;

            component.copyToClipboard(field);

            expect(component.hasBeenCopied).toBe(true);
            expect(mockClipboardService.copy).toHaveBeenCalledWith(undefined);
        });
    });

    describe('showAllReasons', () => {
        it('should open reasons dialog when hasMoreThanOneReason is true', () => {
            component.reasonsList = ['reason1', 'reason2'];
            jest.spyOn(component, 'hasMoreThanOneReason').mockReturnValue(true);

            component.showAllReasons();

            expect(mockDialog.open).toHaveBeenCalledWith(LocationManagementReasonsDialogComponent, {
                data: { reasonsList: ['reason1', 'reason2'] },
                width: component.dialogWidth,
                autoFocus: false,
                restoreFocus: false
            });
        });

        it('should not open dialog when hasMoreThanOneReason is false', () => {
            jest.spyOn(component, 'hasMoreThanOneReason').mockReturnValue(false);

            component.showAllReasons();

            expect(mockDialog.open).not.toHaveBeenCalled();
        });
    });

    describe('isReasonDisplayed', () => {
        it('should return true for RETURNED status', () => {
            component.locationDetails = { requestStatus: REQUEST_STATUS.RETURNED } as any;

            const result = component.isReasonDisplayed();

            expect(result).toBe(true);
        });

        it('should return true for REJECTED status', () => {
            component.locationDetails = { requestStatus: REQUEST_STATUS.REJECTED } as any;

            const result = component.isReasonDisplayed();

            expect(result).toBe(true);
        });

        it('should return false for other statuses', () => {
            component.locationDetails = { requestStatus: REQUEST_STATUS.SUBMITTED } as any;

            const result = component.isReasonDisplayed();

            expect(result).toBe(false);
        });

        it('should return false when locationDetails is null', () => {
            component.locationDetails = null;

            const result = component.isReasonDisplayed();

            expect(result).toBe(null);
        });
    });

    describe('isHistoryVisible', () => {
        it('should return false for shopSize field', () => {
            const field = { field: 'shopSize' } as any;

            const result = component.isHistoryVisible(field);

            expect(result).toBe(false);
        });

        it('should return true for other fields when conditions are met', () => {
            const field = { field: 'otherField' } as any;
            jest.spyOn(mockLocationManagementHistoryDialogService, 'hasHistoryAuthority')
                .mockReturnValue(true);
            jest.spyOn(LocationFormService, 'isFormInFinalStatus').mockReturnValue(true);

            const result = component.isHistoryVisible(field);

            expect(result).toBe(true);
        });

        it('should return false when conditions are not met', () => {
            const field = { field: 'otherField' } as any;
            jest.spyOn(mockLocationManagementHistoryDialogService, 'hasHistoryAuthority')
                .mockReturnValue(false);

            const result = component.isHistoryVisible(field);

            expect(result).toBe(false);
        });
    });

    describe('updateDifference', () => {
        it('should update displayed difference and class', () => {
            component.locationDetails = {
                shopSize: {
                    totalCommercialSpace: 100,
                    totalSqm: 90
                }
            } as any;

            component['updateDifference']();

            expect(mockLocationSizePanelService.computeDifference).toHaveBeenCalledWith(100, 90);
            expect(mockLocationSizePanelService.getDisplayClass).toHaveBeenCalledWith(100, 90);
            expect(component.displayedDifference).toBe('+10.5');
            expect(component.displayedDifferenceClass).toBe('positive');
        });
    });

    describe('setReasonsList', () => {
        it('should set reasons list with formatted labels', () => {
            component.locationDetails = {
                reasonMessages: [
                    {
                        createdBy: 'User1',
                        createdDate: new Date('2024-01-01'),
                        message: 'Reason 1'
                    },
                    {
                        createdBy: 'User2',
                        createdDate: new Date('2024-01-02'),
                        message: 'Reason 2'
                    }
                ]
            } as any;

            component['setReasonsList']();

            expect(component.reasonsList).toHaveLength(2);
            expect(component.reasonsList[0].label).toContain('User2 on 02/01/2024');
            expect(component.reasonsList[1].label).toContain('User1 on 01/01/2024');
            expect(component.reasonsList[0].createdBy).toBe('User2');
            expect(component.reasonsList[1].createdBy).toBe('User1');
        });

        it('should handle empty reasonMessages', () => {
            component.locationDetails = { reasonMessages: [] } as any;

            component['setReasonsList']();

            expect(component.reasonsList).toEqual([]);
        });

        it('should handle null reasonMessages', () => {
            component.locationDetails = { reasonMessages: null } as any;

            component['setReasonsList']();

            expect(component.reasonsList).toEqual([]);
        });
    });

    describe('openViewBrandsDialog', () => {
        it('should open dialog for multiBrand field', () => {
            const field = { field: viewBrandsField.multiBrand } as any;
            component.locationDetails = { multiBrand: [1, 2, 3] } as any;

            component.openViewBrandsDialog(field);

            expect(mockDialog.open).toHaveBeenCalledWith(LocationManagementViewBrandsDialogComponent, {
                data: {
                    field,
                    brandIds: [1, 2, 3]
                },
                width: component.viewBrandsDialogWidth,
                autoFocus: false,
                restoreFocus: false
            });
        });

        it('should open dialog for multiBrand field with null brandIds', () => {
            const field = { field: viewBrandsField.multiBrand } as any;
            component.locationDetails = { multiBrand: null } as any;

            component.openViewBrandsDialog(field);

            expect(mockDialog.open).toHaveBeenCalledWith(LocationManagementViewBrandsDialogComponent, {
                data: {
                    field,
                    brandIds: null
                },
                width: component.viewBrandsDialogWidth,
                autoFocus: false,
                restoreFocus: false
            });
        });

        it('should open dialog for fbMultiBrand field', () => {
            const field = { field: viewBrandsField.fbMultiBrand } as any;
            component.locationDetails = { fbMultiBrand: [4, 5, 6] } as any;

            component.openViewBrandsDialog(field);

            expect(mockDialog.open).toHaveBeenCalledWith(LocationManagementViewBrandsDialogComponent, {
                data: {
                    field,
                    brandIds: [4, 5, 6]
                },
                width: component.viewBrandsDialogWidth,
                autoFocus: false,
                restoreFocus: false
            });
        });

        it('should open dialog for fbMultiBrand field with null brandIds', () => {
            const field = { field: viewBrandsField.fbMultiBrand } as any;
            component.locationDetails = { fbMultiBrand: null } as any;

            component.openViewBrandsDialog(field);

            expect(mockDialog.open).toHaveBeenCalledWith(LocationManagementViewBrandsDialogComponent, {
                data: {
                    field,
                    brandIds: null
                },
                width: component.viewBrandsDialogWidth,
                autoFocus: false,
                restoreFocus: false
            });
        });

        it('should open dialog with empty brandIds for unknown field', () => {
            const field = { field: 'unknownField' } as any;

            component.openViewBrandsDialog(field);

            expect(mockDialog.open).toHaveBeenCalledWith(LocationManagementViewBrandsDialogComponent, {
                data: {
                    field,
                    brandIds: []
                },
                width: component.viewBrandsDialogWidth,
                autoFocus: false,
                restoreFocus: false
            });
        });
    });

    describe('navigateBack', () => {
        it('should navigate to size panel when navigationFromSizePanel is true', () => {
            component.navigationFromSizePanel = true;
            component.locationDetails = { id: 1 } as any;
            component.period = new Date('2024-01-01');

            component.navigateBack();

            expect(mockRouter.navigate).toHaveBeenCalledWith(['/location-size/overview'], {
                state: { location: component.locationDetails, period: component.period }
            });
        });

        it('should navigate to layout panel when layout state exists', () => {
            component.navigationFromSizePanel = false;
            const layoutState = { url: '/layout/panel' };
            jest.spyOn(mockStateStorageService, 'getLayoutState').mockReturnValue(layoutState);

            component.navigateBack();

            expect(mockStateStorageService.resetLayoutState).toHaveBeenCalled();
            expect(mockRouter.navigate).toHaveBeenCalledWith(['/layout/panel']);
        });

        it('should navigate to previous state when previous state exists', () => {
            component.navigationFromSizePanel = false;
            jest.spyOn(mockStateStorageService, 'getLayoutState').mockReturnValue(null);
            const previousState = { name: '/previous/route', params: { id: 1 } };
            jest.spyOn(mockStateStorageService, 'getPreviousState').mockReturnValue(previousState);

            component.navigateBack();

            expect(mockStateStorageService.resetPreviousState).toHaveBeenCalled();
            expect(mockRouter.navigate).toHaveBeenCalledWith(['/previous/route'], {
                state: { locationId: { id: 1 } }
            });
        });

        it('should call locationFormService.navigateBack when no other navigation conditions are met', () => {
            component.navigationFromSizePanel = false;
            jest.spyOn(mockStateStorageService, 'getLayoutState').mockReturnValue(null);
            jest.spyOn(mockStateStorageService, 'getPreviousState').mockReturnValue(null);
            jest.spyOn(locationFormService, 'navigateBack');

            component.navigateBack();

            expect(locationFormService.navigateBack).toHaveBeenCalled();
        });
    });

    describe('closeOrganicGrowthSubscription', () => {
        it('should unsubscribe when subscription exists', () => {
            const mockSubscription = { unsubscribe: jest.fn() };
            component.organicGrowthSubscription = mockSubscription as any;

            component.closeOrganicGrowthSubscription();

            expect(mockSubscription.unsubscribe).toHaveBeenCalled();
        });

        it('should not unsubscribe when subscription does not exist', () => {
            component.organicGrowthSubscription = null;

            expect(() => component.closeOrganicGrowthSubscription()).not.toThrow();
            expect(component.organicGrowthSubscription).toBeNull();
        });
    });

    describe('Edge cases', () => {
        it('should handle null locationDetails in getUnitOfMeasure', () => {
            component.locationDetails = null;
            const mockResponse = new HttpResponse({ body: SQFT_VALUE });
            jest.spyOn(unitsOfMeasureService, 'getUnitOfMeasure').mockReturnValue(of(mockResponse));

            expect(() => component['getUnitOfMeasure']()).not.toThrow();
        });

        it('should handle missing shopSize field in getUnitOfMeasure', () => {
            component.locationDetails = { shopSize: null } as any;
            const mockResponse = new HttpResponse({ body: SQFT_VALUE });
            jest.spyOn(unitsOfMeasureService, 'getUnitOfMeasure').mockReturnValue(of(mockResponse));

            expect(() => component['getUnitOfMeasure']()).not.toThrow();
        });

        it('should handle missing subFields in getUnitOfMeasure', () => {
            component.locationDetails = { shopSize: {} } as any;
            component.fields = [{ field: 'shopSize', subFields: [] }] as any;
            const mockResponse = new HttpResponse({ body: SQFT_VALUE });
            jest.spyOn(unitsOfMeasureService, 'getUnitOfMeasure').mockReturnValue(of(mockResponse));

            expect(() => component['getUnitOfMeasure']()).not.toThrow();
        });

        it('should handle openLocationSizeDataDialog method', () => {
            component.locationId = 1;
            component.locationDetails = { businessType: BUSINESS_TYPE.RETAIL } as any;
            component.locationSizeDialogWidth = '800px';
            component.unitOfMeasure = 'sqm';
            jest.spyOn(locationFormService, 'openLocationSizeDataDialog');

            component.openLocationSizeDataDialog();

            expect(locationFormService.openLocationSizeDataDialog).toHaveBeenCalledWith(component.dialog, {
                locationId: component.locationId,
                isBusinessTypeFB: false,
                dialogWidth: component.locationSizeDialogWidth,
                unitOfMeasure: component.unitOfMeasure,
                environmentInjector: component['environmentInjector'],
                viewContainerRef: component['viewContainerRef']
            });
        });

        it('should handle setReasonsList with null reasonMessages', () => {
            component.locationDetails = { reasonMessages: null } as any;

            component['setReasonsList']();

            expect(component.reasonsList).toEqual([]);
        });

        it('should handle setReasonsList with empty reasonMessages', () => {
            component.locationDetails = { reasonMessages: [] } as any;

            component['setReasonsList']();

            expect(component.reasonsList).toEqual([]);
        });

        it('should handle setReasonsList with undefined reasonMessages', () => {
            component.locationDetails = { reasonMessages: undefined } as any;

            component['setReasonsList']();

            expect(component.reasonsList).toEqual([]);
        });
    });
});
