import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { LocationLayoutNavigationSummaryComponent } from './location-layout-navigation-summary.component';
import { StateStorageService } from 'app/core/services/state-storage.service';
import { AccountService } from 'app/core/services/account.service';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { provideLocationMocks } from '@angular/common/testing';

describe('LocationLayoutNavigationSummaryComponent', () => {
  let fixture: ComponentFixture<LocationLayoutNavigationSummaryComponent>;
  let component: LocationLayoutNavigationSummaryComponent;
  let router: Router;
  let stateStorage: jest.Mocked<StateStorageService>;
  let account: jest.Mocked<AccountService>;
  const locationDetailsMock: ILocationDetails = { id: 123 } as any;

  beforeEach(async () => {
    stateStorage = { storeLayoutState: jest.fn() } as any;
    account = { hasAnyAuthority: jest.fn() } as any;

    await TestBed.configureTestingModule({
      imports: [LocationLayoutNavigationSummaryComponent],
      providers: [
        provideRouter([]),
        provideLocationMocks(),
        { provide: StateStorageService, useValue: stateStorage },
        { provide: AccountService, useValue: account },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    jest.spyOn(router, 'navigate');
    fixture = TestBed.createComponent(LocationLayoutNavigationSummaryComponent);
    component = fixture.componentInstance;
    component.locationDetails = locationDetailsMock;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize and show items when authorized', () => {
    account.hasAnyAuthority.mockReturnValue(true);
    fixture.detectChanges();

    expect(component).toBeDefined();
    expect(component.items).toHaveLength(2);
    expect(component.items.every(item => item.visible)).toBe(true);
  });

  it('should navigate to location size overview with state when View Location Size Details is clicked', () => {
    account.hasAnyAuthority.mockReturnValue(true);
    fixture.detectChanges();

    const viewSizeItem = component.items.find(i => i.label === 'View Location Size Details');
    expect(viewSizeItem).toBeTruthy();

    viewSizeItem?.command({ originalEvent: new MouseEvent('click'), item: viewSizeItem });

    expect(router.navigate).toHaveBeenCalledWith(
      ['location-size/overview'],
      expect.objectContaining({
        state: expect.objectContaining({
          location: locationDetailsMock
        })
      })
    );
  });

  it('should hide items when unauthorized', () => {
    account.hasAnyAuthority.mockReturnValue(false);
    fixture.detectChanges();

    expect(component.items.every(item => !item.visible)).toBe(true);
  });

});

