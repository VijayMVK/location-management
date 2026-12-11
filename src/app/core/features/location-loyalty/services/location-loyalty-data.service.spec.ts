import { TestBed } from '@angular/core/testing';

import { LocationLoyaltyDataService } from './location-loyalty-data.service';
import { FormGroup } from '@angular/forms';
import { ILoyaltyRightPanelSelection } from 'app/core/features/location-loyalty/models/loyalty-right-panel-selection.model';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';

describe('LocationLoyaltyDataService', () => {
  let service: LocationLoyaltyDataService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LocationLoyaltyDataService]
    });
    service = TestBed.inject(LocationLoyaltyDataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set right panel selection', () => {
    const select: ILoyaltyRightPanelSelection = {
      id: 1, openingMode: RIGHT_PANEL_OPENING_MODS.EDIT
    };

    service.getRightPanelSelection().subscribe(resp => {
      expect(resp).toEqual(select);
    });

    service.setRightPanelSelection(select);
  });

    it('should emit the loyalty form when setLoyaltyForm is called', () => {
    const spy = jest.fn();
    service.getLoyaltyForm().subscribe(spy);
    const loyaltyForm = new FormGroup({});
    service.setLoyaltyForm(loyaltyForm);
    expect(spy).toHaveBeenCalledWith(loyaltyForm);
  });

  it('should not emit values initially', () => {
    const spy = jest.fn();
    service.getLoyaltyForm().subscribe(spy);
    expect(spy).not.toHaveBeenCalled();
  });
});
