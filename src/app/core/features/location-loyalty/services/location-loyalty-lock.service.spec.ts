import { TestBed } from '@angular/core/testing';

import { LocationLoyaltyLockService } from './location-loyalty-lock.service';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { LocationLoyaltyDataService } from './location-loyalty-data.service';
import { ILoyaltyRightPanelSelection } from 'app/core/features/location-loyalty/models/loyalty-right-panel-selection.model';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { LockService } from 'app/shared/services/lock.service';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';

describe('LocationLoyaltyLockService', () => {
  let service: LocationLoyaltyLockService;
  let lockService: LockService;
  let locationLoyaltyDataService: LocationLoyaltyDataService;
  let lockUtilsService: LockUtilsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LocationLoyaltyLockService, LocationLoyaltyDataService, provideHttpClient()]
    });
    service = TestBed.inject(LocationLoyaltyLockService);
    lockService = TestBed.inject(LockService);
    locationLoyaltyDataService = TestBed.inject(LocationLoyaltyDataService);
    lockUtilsService = TestBed.inject(LockUtilsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should trigger dialog when locking in edit mode and fail occurs', () => {
    const rightPanelSelection: ILoyaltyRightPanelSelection = {
      id: 1,
      openingMode: RIGHT_PANEL_OPENING_MODS.EDIT
    };
    jest.spyOn(lockService, 'activateLock').mockReturnValue(throwError(() => new HttpErrorResponse({status: 400})));
    const displayLockMessageSpy: jest.SpyInstance = jest.spyOn(lockUtilsService, 'displayLockMessage');

    service.lockRightPanel(rightPanelSelection);

    expect(displayLockMessageSpy).toHaveBeenCalled();
  });

  it('should set rightPanelSelection when locking in edit mode', () => {
    const rightPanelSelection: ILoyaltyRightPanelSelection = {
      id: 1,
      openingMode: RIGHT_PANEL_OPENING_MODS.EDIT
    };
    const setRightPanelSelectionSpy: jest.SpyInstance = jest.spyOn(locationLoyaltyDataService, 'setRightPanelSelection');
    jest.spyOn(lockService, 'activateLock').mockReturnValue(of(null));

    service.lockRightPanel(rightPanelSelection);

    expect(setRightPanelSelectionSpy).toHaveBeenCalledWith(rightPanelSelection);
  });

  it('should set rightPanelSelection when locking in view mode', () => {
    const rightPanelSelection: ILoyaltyRightPanelSelection = {
      id: 1,
      openingMode: RIGHT_PANEL_OPENING_MODS.VIEW
    };
    const setRightPanelSelectionSpy: jest.SpyInstance = jest.spyOn(locationLoyaltyDataService, 'setRightPanelSelection');

    service.lockRightPanel(rightPanelSelection);

    expect(setRightPanelSelectionSpy).toHaveBeenCalledWith(rightPanelSelection);
  });

  it('should set rightPanelSelection null when deactivating lock', () => {
    jest.spyOn(lockService, 'deactivateLock').mockReturnValue(of(null));
    const setRightPanelSelectionSpy: jest.SpyInstance = jest.spyOn(locationLoyaltyDataService, 'setRightPanelSelection');

    service.unlockRightPanel();

    expect(setRightPanelSelectionSpy).toHaveBeenCalledWith(null);
  });
});
