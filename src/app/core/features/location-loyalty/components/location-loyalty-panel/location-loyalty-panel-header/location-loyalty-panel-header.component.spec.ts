import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationLoyaltyPanelHeaderComponent } from './location-loyalty-panel-header.component';
import { StateStorageService } from 'app/core/services/state-storage.service';
import { AccountService } from 'app/core/services/account.service';
import { LocationLoyaltyDataService } from '../../../services/location-loyalty-data.service';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { Router } from '@angular/router';
import { LocationLoyaltyLockService } from 'app/core/features/location-loyalty/services/location-loyalty-lock.service';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('LocationLoyaltyPanelHeaderComponent', () => {
  let component: LocationLoyaltyPanelHeaderComponent;
  let fixture: ComponentFixture<LocationLoyaltyPanelHeaderComponent>;
  let mockAccountService: jest.Mocked<AccountService>;
  let mockLocationLoyaltyDataService: jest.Mocked<LocationLoyaltyDataService>;
  let routerMock: jest.Mocked<Router>;
  let stateStorageServiceMock: { storePreviousState: jest.Mock };
  let locationLoyaltyLockService: LocationLoyaltyLockService;

  beforeEach(async () => {
    mockAccountService = {
      hasAnyAuthority: jest.fn(),
    } as unknown as jest.Mocked<AccountService>;

    routerMock = {
      url: '/current-page',
      navigate: jest.fn()
    } as any;

    stateStorageServiceMock = {
      storePreviousState: jest.fn()
    };

    mockLocationLoyaltyDataService = {
      setRightPanelSelection: jest.fn(),
    } as unknown as jest.Mocked<LocationLoyaltyDataService>;

    await TestBed.configureTestingModule({
      imports: [LocationLoyaltyPanelHeaderComponent],
      providers: [
        { provide: AccountService, useValue: mockAccountService },
        { provide: LocationLoyaltyDataService, useValue: mockLocationLoyaltyDataService },
        { provide: Router, useValue: routerMock },
        { provide: StateStorageService, useValue: stateStorageServiceMock },
        LocationLoyaltyLockService,
        provideHttpClient(),
        provideHttpClientTesting()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LocationLoyaltyPanelHeaderComponent);
    component = fixture.componentInstance;

    locationLoyaltyLockService = TestBed.inject(LocationLoyaltyLockService);
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should check for location access', () => {
    mockAccountService.hasAnyAuthority.mockReturnValue(true);
    component.ngOnInit();
    expect(component.hasLocationAccess).toBe(true);
    mockAccountService.hasAnyAuthority.mockReturnValue(false);
    component.ngOnInit();
    expect(component.hasLocationAccess).toBe(false);
  });

  it('should call setRightPanelSelection when openInEditMode is called', () => {
    const lockRightPanelSpy: jest.SpyInstance = jest.spyOn(locationLoyaltyLockService, 'lockRightPanel');
    const rightPanelData = { loyalty: { id: 1, locationId: 2 }, location: {locationId: 2} };
    component.rightPanelData = rightPanelData;
    component.openInEditMode();
    expect(lockRightPanelSpy).toHaveBeenCalledWith({
      id: 2,
      openingMode: RIGHT_PANEL_OPENING_MODS.EDIT,
    });
  });

  it('should store previous state and navigate to location view', () => {
    component.rightPanelData = {
      loyalty: {
        id: 1,
        locationId: 100
      },
      location: {
        locationId: 100
      }
    };
    component.navigateToLocation();
    expect(stateStorageServiceMock.storePreviousState).toHaveBeenCalledWith('/current-page', 100);
    expect(routerMock.navigate).toHaveBeenCalledWith(['/locations/view/100']);
  });
});
