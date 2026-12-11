import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoyaltyOverviewTableComponent } from './loyalty-overview-table.component';
import { LoyaltyOverviewService } from 'app/core/features/location-loyalty/services/loyalty-overview.service';
import { LazyLoadEvent } from 'primeng/api';
import { NEVER, of, throwError } from 'rxjs';
import { MOCK_RESP_LOYALTY_GRID } from './loyalty-overview-table-mock-data-for-test';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { ILoyaltyRightPanelSelection } from 'app/core/features/location-loyalty/models/loyalty-right-panel-selection.model';
import { MatDialog } from '@angular/material/dialog';
import { ILoyaltyTableRow } from 'app/core/features/location-loyalty/models/loyalty-overview-grid-row.model';
import { LoyaltyBrandsDialogComponent } from './loyalty-brands-dialog/loyalty-brands-dialog.component';
import { LoyaltyPartnerProgramsDialogComponent } from './loyalty-partner-programs-dialog/loyalty-partner-programs-dialog.component';
import { LocationLoyaltyDataService } from 'app/core/features/location-loyalty/services/location-loyalty-data.service';
import { AccountService } from 'app/core/services/account.service';
import { UserFiltersService } from 'app/core/services/user-filters.service';
import { LOYALTY_SCREEN_NAME } from 'app/shared/constants/location-loyalty-general.constants';
import { HttpResponse } from '@angular/common/http';
import { AlertService } from 'app/core/services/alert.service';
import { Navigation, Router } from '@angular/router';
import { LoyaltyOverviewFilters } from 'app/core/features/location-loyalty/models/loyalty-overview-filters.model';
import { ITEMS_PER_PAGE } from 'app/shared/constants/pagination.constants';
import { LocationLoyaltyLockService } from 'app/core/features/location-loyalty/services/location-loyalty-lock.service';
import { HelperService } from 'app/core/services/helper.service';

describe('LoyaltyOverviewTableComponent', () => {
  let dialog: MatDialog;
  let component: LoyaltyOverviewTableComponent;
  let fixture: ComponentFixture<LoyaltyOverviewTableComponent>;

  let mockAccountService: any;
  let mockUserFiltersService: any;
  let mockAlertService: any;
  let mockRouter: jest.Mocked<Router>;
  let mockLocationLoyaltyDataService: any;
  let mockLoyaltyOverviewService: any;
  let mockTrackByService: any;
  let mockLockService: any;
  let mockHelperService: any;

  beforeEach(async () => {
    mockAccountService = {
      identity: jest.fn(() => Promise.resolve({ login: 'user', id: 1 })),
    };

    mockAlertService = {
      success: jest.fn(),
      error: jest.fn(),
      get: jest.fn(() => [])
    };

    mockRouter = { getCurrentNavigation: jest.fn() } as any;

    const mockFilters = new HttpResponse({ body: { filters: JSON.stringify({ locationType: true }) } });
    mockUserFiltersService = {
      saveUserFilters: jest.fn().mockReturnValue(of(mockFilters)),
      getUserFilters: jest.fn(() =>
        of(new HttpResponse({
          body: { filters: JSON.stringify({ col1: true }) },
          headers: undefined,
          status: 200,
          statusText: 'OK',
          url: ''
        }))
      ),
    };

    mockLocationLoyaltyDataService = {
      getCurrentSearch: jest.fn(() => NEVER),
      getRightPanelSelection: jest.fn(() => NEVER),
      getTableRowsRefresh: jest.fn(() => NEVER),
      setExportParams: jest.fn()
    };

    mockLoyaltyOverviewService = {
      getLoyalties: jest.fn(() => of(MOCK_RESP_LOYALTY_GRID))
    };

    mockTrackByService = {
      trackById: jest.fn(),
      trackByField: jest.fn()
    };

    mockLockService = {
      lockRightPanel: jest.fn(),
      unlockRightPanel: jest.fn()
    };

    mockHelperService = {
      detectChanges: jest.fn(),
      sort: jest.fn(() => ['lastModifiedDate,desc'])
    };

    await TestBed.configureTestingModule({
      imports: [LoyaltyOverviewTableComponent],
      providers: [
        {
          provide: MatDialog,
          useValue: {
            open: jest.fn().mockReturnValue({
              afterClosed: jest.fn().mockReturnValue(of('closed'))
            })
          }
        },
        { provide: Router, useValue: mockRouter },
        { provide: AccountService, useValue: mockAccountService },
        { provide: UserFiltersService, useValue: mockUserFiltersService },
        { provide: AlertService, useValue: mockAlertService },
        { provide: LocationManagementTrackByService, useValue: mockTrackByService },
        { provide: LocationLoyaltyDataService, useValue: mockLocationLoyaltyDataService },
        { provide: LocationLoyaltyLockService, useValue: mockLockService },
        { provide: LoyaltyOverviewService, useValue: mockLoyaltyOverviewService },
        { provide: HelperService, useValue: mockHelperService }
      ]
    });

    TestBed.overrideComponent(LoyaltyOverviewTableComponent, {
      set: {
        template: '<div></div>',
        imports: [],
        styles: []
      }
    });

    await TestBed.compileComponents();

    fixture = TestBed.createComponent(LoyaltyOverviewTableComponent);
    component = fixture.componentInstance;

    component.loyaltyTable = { first: 0, reset: jest.fn() } as any;
    component.multiselectFilters = [] as any;

    dialog = TestBed.inject(MatDialog);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set up search subscription on init', () => {
    jest.spyOn(component, 'listenToSearchChanges');
    component.ngOnInit();
    expect(component.listenToSearchChanges).toHaveBeenCalled();
  });

  it('should fetch user identity and filters on init', async () => {
    component.ngOnInit();
    await Promise.resolve();

    expect(mockAccountService.identity).toHaveBeenCalled();
    expect(mockUserFiltersService.getUserFilters).toHaveBeenCalledWith({
      login: 'user',
      screenName: LOYALTY_SCREEN_NAME
    });
  });

  describe('saveUserFilters', () => {
    it('should call saveUserFilters and set filters on success', () => {
      const mockFilters = new HttpResponse({ body: { filters: JSON.stringify({ locationType: true }) } });
      jest.spyOn(mockUserFiltersService, 'saveUserFilters').mockReturnValue(of(mockFilters));
      const event = [{ field: 'locationType', isVisible: true }];

      component.userFilters = { filters: { locationType: true } } as any;
      component.overlayPanelUserFilters = { hide: jest.fn() } as any;

      component.saveUserFilters(event);
      expect(mockUserFiltersService.saveUserFilters).toHaveBeenCalled();
    });

    it('should handle error when saving filters', () => {
      jest.spyOn(mockUserFiltersService, 'saveUserFilters').mockReturnValue(throwError(() => 'error'));
      const event = [{ field: 'locationType', isVisible: true }];

      component.userFilters = { filters: { locationType: true } } as any;
      component.overlayPanelUserFilters = { hide: jest.fn() } as any;

      component.saveUserFilters(event);
      expect(mockAlertService.error).toHaveBeenCalledWith('Filters could not be updated.');
    });
  });

  it('should set grid scrollable columns based on user filters', () => {
    component.userFilters = {
      filters: {
        column1: { isVisible: true },
        column2: { isVisible: false }
      }
    } as any;

    component.setGridScrollableColumns();

    expect(component.isScrollable).toBe(true);
    expect(component.allCols.length).toBeGreaterThan(0);

    component.userFilters = { filters: {} } as any;
    component.setGridScrollableColumns();

    expect(component.isScrollable).toBe(true);
  });

  it('should set scrollable columns when user filters are loaded', () => {
    component.userFilters = { filters: {} } as any;
    component.setGridScrollableColumns();

    expect(component.isScrollable).toBe(true);
  });

  it('should listen to search changes and update request params', () => {
    const getCurrentSearch: jest.SpyInstance = jest.spyOn(mockLocationLoyaltyDataService, 'getCurrentSearch').mockReturnValue(of(''));

    component.listenToSearchChanges();

    expect(getCurrentSearch).toHaveBeenCalled();
  });

  it('lazyLoad should fetch data', () => {
    const getLoyaltiesSpy: jest.SpyInstance = jest.spyOn(mockLoyaltyOverviewService, 'getLoyalties').mockReturnValue(of(MOCK_RESP_LOYALTY_GRID));
    const event: LazyLoadEvent = { first: 0, rows: ITEMS_PER_PAGE };

    component.lazyLoad(event);

    const requestParams = {
      page: 0,
      size: ITEMS_PER_PAGE,
      sort: ['lastModifiedDate,desc']
    };

    expect(getLoyaltiesSpy).toHaveBeenCalledWith(requestParams);
    expect(component.tableRows).toBeDefined();
    expect(component.tableRows.length).toBe(2);
  });

  it('should filter freeInput filter fields', () => {
    const getLoyaltiesSpy: jest.SpyInstance = jest.spyOn(mockLoyaltyOverviewService, 'getLoyalties').mockReturnValue(of(MOCK_RESP_LOYALTY_GRID));
    const event: LazyLoadEvent = {
      first: 0,
      rows: ITEMS_PER_PAGE,
      filters: {
        globalCode: { matchMode: 'contains', value: 'code' }
      }
    };

    component.filters.globalCode = 'code';
    component.lazyLoad(event);

    const requestParams = {
      page: 0,
      size: ITEMS_PER_PAGE,
      sort: ['lastModifiedDate,desc'],
      globalCode: 'code'
    };

    expect(getLoyaltiesSpy).toHaveBeenCalledWith(requestParams);
  });

  it('should filter multiselect filter fields', () => {
    const getLoyaltiesSpy: jest.SpyInstance = jest.spyOn(mockLoyaltyOverviewService, 'getLoyalties').mockReturnValue(of(MOCK_RESP_LOYALTY_GRID));
    const event: LazyLoadEvent = {
      first: 0,
      rows: ITEMS_PER_PAGE,
      filters: {
        loyaltyParticipation: { matchMode: 'equals', value: [false] },
        locationStatus: { matchMode: 'equals', value: ['locationStatus'] },
        brandType: { matchMode: 'equals', value: ['brandType1'] },
        locationType: { matchMode: 'equals', value: ['locationType1'] },
        terminalType: { matchMode: 'equals', value: ['terminalType1'] },
        serviceType: { matchMode: 'equals', value: ['serviceType1'] },
        cuisineType: { matchMode: 'equals', value: ['cuisineType1'] },
        dietaryType: { matchMode: 'equals', value: ['dietaryType1'] },
        activeStatus: { matchMode: 'equals', value: ['activeStatus1'] }
      }
    };

    component.filters.loyaltyParticipation = ['false'];
    component.filters.locationStatus = ['locationStatus'];
    component.filters.brandType = ['brandType1'];
    component.filters.locationType = ['locationType1'];
    component.filters.terminalType = ['terminalType1'];
    component.filters.serviceType = ['serviceType1'];
    component.filters.cuisineType = ['cuisineType1'];
    component.filters.dietaryType = ['dietaryType1'];
    component.filters.activeStatus = ['activeStatus1'];

    component.lazyLoad(event);

    const requestParams = {
      page: 0,
      size: ITEMS_PER_PAGE,
      sort: ['lastModifiedDate,desc'],
      loyaltyParticipation: ['false'],
      locationStatus: ['locationStatus'],
      brandType: ['brandType1'],
      locationType: ['locationType1'],
      terminalType: ['terminalType1'],
      serviceType: ['serviceType1'],
      cuisineType: ['cuisineType1'],
      dietaryType: ['dietaryType1'],
      activeStatus: ['activeStatus1']
    };

    expect(getLoyaltiesSpy).toHaveBeenCalledWith(requestParams);
  });

  it('should filter dateRange filter fields', () => {
    const getLoyaltiesSpy: jest.SpyInstance = jest.spyOn(mockLoyaltyOverviewService, 'getLoyalties').mockReturnValue(of(MOCK_RESP_LOYALTY_GRID));
    const event: LazyLoadEvent = {
      first: 0,
      rows: ITEMS_PER_PAGE,
      filters: {
        insertDateClubAvolta: { matchMode: 'contains', value: new Date(2024, 10, 20) }
      }
    };

    component.filters.insertDateClubAvolta = [new Date(2024, 10, 20), new Date(2024, 10, 21)];
    component.lazyLoad(event);

    const requestParams = {
      page: 0,
      size: ITEMS_PER_PAGE,
      sort: ['lastModifiedDate,desc'],
      insertDateClubAvolta: ['20/11/2024', '21/11/2024']
    };

    expect(getLoyaltiesSpy).toHaveBeenCalledWith(requestParams);
  });

  it('should call trackById', () => {
    const trackByIdSpy: jest.SpyInstance = jest.spyOn(mockTrackByService, 'trackById');

    component.rowTrackById(1, {});

    expect(trackByIdSpy).toHaveBeenCalledWith(1, {});
  });

  it('clearFilters should reset filters', () => {
    component.filters.globalCode = 'globalCode';

    component.clearFilters();

    expect(component.filters).toStrictEqual(new LoyaltyOverviewFilters());
  });

  it('should open right panel', () => {
    const lockRightPanelSpy: jest.SpyInstance = jest.spyOn(mockLockService, 'lockRightPanel');
    const value: ILoyaltyRightPanelSelection = {
      id: 1,
      openingMode: RIGHT_PANEL_OPENING_MODS.EDIT
    };

    component.openRightPanel(1, RIGHT_PANEL_OPENING_MODS.EDIT);

    expect(lockRightPanelSpy).toHaveBeenCalledWith(value);
  });

  it('should open the loyalty brands dialog with correct data', () => {
    const loyaltyData: ILoyaltyTableRow = { locationId: 12, id: 1, brands: 10 };

    component.openBrandsDialog(loyaltyData);

    expect(dialog.open).toHaveBeenCalledWith(LoyaltyBrandsDialogComponent, {
      data: loyaltyData,
      width: component.brandsDialogWidth,
      autoFocus: false,
      restoreFocus: false,
      disableClose: true,
      viewContainerRef: expect.anything(),
      injector: expect.anything(),
    });
  });

  it('should open the loyalty brands dialog when brands count is 0', () => {
    const loyaltyData: ILoyaltyTableRow = { locationId: 12, id: 1, brands: 0 };

    component.openBrandsDialog(loyaltyData);

    expect(dialog.open).toHaveBeenCalledWith(LoyaltyBrandsDialogComponent, {
      data: loyaltyData,
      width: component.brandsDialogWidth,
      autoFocus: false,
      restoreFocus: false,
      disableClose: true,
      viewContainerRef: expect.anything(),
      injector: expect.anything(),
    });
  });

  it('should open the loyalty partner programs dialog with correct data', () => {
    const loyaltyData: ILoyaltyTableRow = { locationId: 12, id: 1, partnerProgramsCount: 2 };

    component.openPartnerProgramsDialog(loyaltyData);

    expect(dialog.open).toHaveBeenCalledWith(LoyaltyPartnerProgramsDialogComponent, {
      data: loyaltyData,
      width: component.partnerProgramsDialogWidth,
      autoFocus: false,
      restoreFocus: false,
      disableClose: true,
      viewContainerRef: expect.anything(),
      injector: expect.anything(),
    });
  });

  it('should open the loyalty partner programs dialog when partner programs count is 0', () => {
    const loyaltyData: ILoyaltyTableRow = { locationId: 12, id: 1, partnerProgramsCount: 0 };

    component.openPartnerProgramsDialog(loyaltyData);

    expect(dialog.open).toHaveBeenCalledWith(LoyaltyPartnerProgramsDialogComponent, {
      data: loyaltyData,
      width: component.partnerProgramsDialogWidth,
      autoFocus: false,
      restoreFocus: false,
      disableClose: true,
      viewContainerRef: expect.anything(),
      injector: expect.anything(),
    });
  });

  it('should set locationId when navigation state exists', () => {
    const mockState = { locationId: 123 };
    mockRouter.getCurrentNavigation.mockReturnValue({
      extras: { state: mockState }
    } as unknown as Navigation);

    (component as any).extractCurrentNavigation();

    expect(component.locationId).toBe(123);
  });

  it('should not set locationId if navigation state is missing', () => {
    mockRouter.getCurrentNavigation.mockReturnValue({
      extras: {}
    } as Navigation);

    (component as any).extractCurrentNavigation();

    expect(component.locationId).toBeUndefined();
  });

  it('should not set locationId if getCurrentNavigation returns null', () => {
    mockRouter.getCurrentNavigation.mockReturnValue(null);

    (component as any).extractCurrentNavigation();

    expect(component.locationId).toBeUndefined();
  });
});
