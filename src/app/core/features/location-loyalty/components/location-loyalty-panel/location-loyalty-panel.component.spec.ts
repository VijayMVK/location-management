import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LocationLoyaltyPanelComponent } from './location-loyalty-panel.component';
import { Component } from '@angular/core';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { LocationLoyaltyPanelService } from './../../services/location-loyalty-panel.service';
import { LocationLoyaltyDataService } from './../../services/location-loyalty-data.service';
import { ILoyaltyRightPanelResponse } from 'app/core/features/location-loyalty/models/loyalty-right-panel-response.model';
import { of } from 'rxjs';
import { provideHttpClient } from '@angular/common/http';
import { LocationLoyaltyLockService } from 'app/core/features/location-loyalty/services/location-loyalty-lock.service';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { ILoyaltyRightPanelSelection } from 'app/core/features/location-loyalty/models/loyalty-right-panel-selection.model';
import { LockService } from 'app/shared/services/lock.service';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { SessionStorageService } from 'ngx-webstorage';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faBan, faPencilAlt, faSave } from '@fortawesome/free-solid-svg-icons';

describe('LocationLoyaltyPanelComponent', () => {
  @Component({
    selector: 'test-component-wrapper',
    template: '<app-location-loyalty-panel  [rightPanelSelection]="rightPanelSelection"></app-location-loyalty-panel>',
    standalone: true,
    imports: [LocationLoyaltyPanelComponent]
  })
  class TestWrapperComponent {
    rightPanelSelection: ILoyaltyRightPanelSelection = { id: 1, openingMode: RIGHT_PANEL_OPENING_MODS.VIEW };
  }
  let component: TestWrapperComponent;
  let fixture: ComponentFixture<TestWrapperComponent>;
  let locationLoyaltyPanelService: LocationLoyaltyPanelService;
  let lockService: LockService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FontAwesomeModule, NoopAnimationsModule, LocationLoyaltyPanelComponent, TestWrapperComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        LocationLoyaltyLockService,
        LocationLoyaltyDataService,
        LocationLoyaltyPanelService,
        { provide: SessionStorageService, useValue: { get: jest.fn(), set: jest.fn(), remove: jest.fn() } }
      ]
    })
      .compileComponents();
    const library = TestBed.inject(FaIconLibrary);
    library.addIcons(faPencilAlt, faBan, faSave);
    fixture = TestBed.createComponent(TestWrapperComponent);
    component = fixture.componentInstance;
    locationLoyaltyPanelService = TestBed.inject(LocationLoyaltyPanelService);
    lockService = TestBed.inject(LockService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update right panel selection', () => {
    const selection: ILoyaltyRightPanelSelection = { id: 2, openingMode: RIGHT_PANEL_OPENING_MODS.VIEW };
    component.rightPanelSelection = selection;

    fixture.detectChanges();

    const rightPanelComponent: LocationLoyaltyPanelComponent = fixture.debugElement.children[0].componentInstance;
    expect(rightPanelComponent.isEditMode).toBe(false);
    expect(rightPanelComponent.selection).toStrictEqual(selection);
  });

  it('should set right panel info on selection', () => {
    const RIGHT_PANEL_RESPONSE: ILoyaltyRightPanelResponse = {
      location: { locationId: 1 },
      loyalty: { id: 2, locationId: 1 }
    };
    const getRightPanelInfoSpy: jest.SpyInstance = jest.spyOn(locationLoyaltyPanelService, 'getRightPanelInfo').mockReturnValue(of(RIGHT_PANEL_RESPONSE));
    const selection: ILoyaltyRightPanelSelection = { id: 1, openingMode: RIGHT_PANEL_OPENING_MODS.VIEW };
    component.rightPanelSelection = selection;

    fixture.detectChanges();

    const rightPanelComponent: LocationLoyaltyPanelComponent = fixture.debugElement.children[0].componentInstance;

    expect(getRightPanelInfoSpy).toHaveBeenCalledWith(1);
    expect(rightPanelComponent.rightPanelInfo).toEqual(RIGHT_PANEL_RESPONSE);
  });

  it('should release lock on destroy', () => {
    const rightPanelComponent: LocationLoyaltyPanelComponent = fixture.debugElement.children[0].componentInstance;
    const deactivateSpy = jest.spyOn(lockService, 'deactivateLock').mockReturnValue(of(void 0));

    rightPanelComponent.ngOnDestroy();

    expect(deactivateSpy).toHaveBeenCalledWith({ resourceType: RESOURCE_TYPE.LOYALTY });
  });

  it('should not attempt to clear previous lock after destroy', () => {
    const rightPanelComponent: LocationLoyaltyPanelComponent = fixture.debugElement.children[0].componentInstance;
    const deactivateSpy = jest.spyOn(lockService, 'deactivateLock').mockReturnValue(of(void 0));

    rightPanelComponent.ngOnDestroy();

    component.rightPanelSelection = { id: 3, openingMode: RIGHT_PANEL_OPENING_MODS.VIEW };
    fixture.detectChanges();

    expect(deactivateSpy).toHaveBeenCalledTimes(1);
  });
});
