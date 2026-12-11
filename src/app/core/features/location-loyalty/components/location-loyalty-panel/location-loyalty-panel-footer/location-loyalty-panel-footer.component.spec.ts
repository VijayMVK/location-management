import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationLoyaltyPanelFooterComponent } from './location-loyalty-panel-footer.component';
import { of, throwError } from 'rxjs';
import { AlertService } from 'app/core/services/alert.service';
import { LocationLoyaltyDataService } from '../../../services/location-loyalty-data.service';
import { LocationLoyaltyPanelService } from '../../../services/location-loyalty-panel.service';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ILoyaltyRightPanelResponse } from 'app/core/features/location-loyalty/models/loyalty-right-panel-response.model';
import { LocationLoyaltyLockService } from 'app/core/features/location-loyalty/services/location-loyalty-lock.service';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faBan, faSave } from '@fortawesome/free-solid-svg-icons';

describe('LocationLoyaltyPanelFooterComponent', () => {
  let component: LocationLoyaltyPanelFooterComponent;
  let fixture: ComponentFixture<LocationLoyaltyPanelFooterComponent>;
  let alertService: any;
  let locationLoyaltyDataService: LocationLoyaltyDataService;
  let locationLoyaltyPanelService: any;
  let locationLoyaltyLockService: LocationLoyaltyLockService;

  beforeEach(async () => {
    alertService = {
      success: jest.fn(),
      error: jest.fn(),
      get: jest.fn(() => [])
    };

    locationLoyaltyPanelService = {
      saveLoyalty: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, LocationLoyaltyPanelFooterComponent, FontAwesomeModule],
      providers: [
        { provide: AlertService, useValue: alertService },
        { provide: LocationLoyaltyDataService },
        { provide: LocationLoyaltyPanelService, useValue: locationLoyaltyPanelService },
        FormBuilder,
        LocationLoyaltyLockService,
        provideHttpClient(),
        provideHttpClientTesting()
      ],
    }).compileComponents();

    const library = TestBed.inject(FaIconLibrary);
    library.addIcons(faBan, faSave);
  });

  beforeEach(() => {
    locationLoyaltyDataService = TestBed.inject(LocationLoyaltyDataService);
    locationLoyaltyLockService = TestBed.inject(LocationLoyaltyLockService);
    fixture = TestBed.createComponent(LocationLoyaltyPanelFooterComponent);
    component = fixture.componentInstance;
    component.rightPanelData = {
      loyalty: { id: 1, locationId: 100 },
    } as ILoyaltyRightPanelResponse;

    component.isView = false;
    component.loyaltyForm = new FormBuilder().group({
      loyaltyParticipation: ['Yes'],
      insertDateClubAvolta: [null],
      locationLongDescription: [''],
      locationPhone: [''],
      dietaryTypes: [[]],
      partnerPrograms: [[]],
      preOrder: [false],
      preorderUrl: [''],
      menuUrl: [''],
      openTableId: [''],
      googleMaps: [''],
      appleMaps: [''],
    });

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should call saveLoyaltyProperties when save is triggered with valid form', () => {
    const spy = jest.spyOn(component, 'saveLoyaltyProperties');
    locationLoyaltyPanelService.saveLoyalty.mockReturnValue(of({ id: 1, locationId: 100 }));
    component.save();
    expect(spy).toHaveBeenCalled();
    expect(locationLoyaltyPanelService.saveLoyalty).toHaveBeenCalled();
  });

  it('should emit saveSuccess and show success alert when save is successful', () => {
    locationLoyaltyPanelService.saveLoyalty.mockReturnValue(of({ id: 1, locationId: 100 }));
    const saveSuccessSpy = jest.spyOn(component.saveSuccess, 'emit');
    component.save();
    expect(saveSuccessSpy).toHaveBeenCalled();
    expect(alertService.success).toHaveBeenCalledWith('Location digital properties updated successfully!');
  });

  it('should show error alert when save fails', () => {
    const errorMessage = 'The location digital properties could not be saved.';
    const err = {
      error: {
        message: errorMessage,
      },
    };
    locationLoyaltyPanelService.saveLoyalty.mockReturnValue(throwError(() => err));
    component.save();
    expect(alertService.error).toHaveBeenCalledWith(errorMessage, null, null);
  });

  it('should call close method when save is successful', () => {
    locationLoyaltyPanelService.saveLoyalty.mockReturnValue(of({ id: 1, locationId: 100 }));
    const closeSpy = jest.spyOn(component, 'close');
    component.save();
    expect(closeSpy).toHaveBeenCalled();
  });

  it('should call unlockRightPanel with null when close is triggered', () => {
    const unlockRightPanelSpy: jest.SpyInstance = jest.spyOn(locationLoyaltyLockService, 'unlockRightPanel');

    component.close();

    expect(unlockRightPanelSpy).toHaveBeenCalled();
  });

  it('should call onSuccess when save is successful', () => {
    locationLoyaltyPanelService.saveLoyalty.mockReturnValue(of({ id: 1, locationId: 100 }));
    const saveSuccessSpy = jest.spyOn(component.saveSuccess, 'emit');
    const closeSpy = jest.spyOn(component, 'close');
    const successMessageSpy = jest.spyOn(alertService, 'success');
    component.save();
    expect(saveSuccessSpy).toHaveBeenCalled();
    expect(successMessageSpy).toHaveBeenCalledWith('Location digital properties updated successfully!');
    expect(closeSpy).toHaveBeenCalled();
  });

  it('should clear preorderUrl when preOrder is false in mapLocationLoyaltyOnSave', () => {
    component.loyaltyForm.patchValue({
      preOrder: false,
      preorderUrl: 'https://test.com'
    });

    const result = component.mapLocationLoyaltyOnSave();

    expect(result.preOrder).toBe(false);
    expect(result.preorderUrl).toBeNull();
  });

  it('should preserve preorderUrl when preOrder is true in mapLocationLoyaltyOnSave', () => {
    component.loyaltyForm.patchValue({
      preOrder: true,
      preorderUrl: 'https://test.com'
    });

    const result = component.mapLocationLoyaltyOnSave();

    expect(result.preOrder).toBe(true);
    expect(result.preorderUrl).toBe('https://test.com');
  });

  it('should clear insertDateClubAvolta when loyaltyParticipation is "No Participation"', () => {
    component.loyaltyForm.patchValue({
      loyaltyParticipation: 'No Participation',
      insertDateClubAvolta: new Date('2024-03-17')
    });

    const result = component.mapLocationLoyaltyOnSave();

    expect(result.loyaltyParticipation).toBe('No Participation');
    expect(result.insertDateClubAvolta).toBeNull();
  });

  it('should clear insertDateClubAvolta when loyaltyParticipation is null', () => {
    component.loyaltyForm.patchValue({
      loyaltyParticipation: null,
      insertDateClubAvolta: new Date('2024-03-17')
    });

    const result = component.mapLocationLoyaltyOnSave();

    expect(result.loyaltyParticipation).toBeNull();
    expect(result.insertDateClubAvolta).toBeNull();
  });

  it('should preserve insertDateClubAvolta when loyaltyParticipation is "Yes"', () => {
    const testDate = new Date('2024-03-17');
    component.loyaltyForm.patchValue({
      loyaltyParticipation: 'Earn membership points',
      insertDateClubAvolta: testDate
    });

    const result = component.mapLocationLoyaltyOnSave();

    expect(result.loyaltyParticipation).toBe('Earn membership points');
    expect(result.insertDateClubAvolta).toBe('2024-03-17');
  });

  it('should format insertDateClubAvolta correctly when provided', () => {
    const testDate = new Date('2024-12-25');
    component.loyaltyForm.patchValue({
      loyaltyParticipation: 'Earn membership points',
      insertDateClubAvolta: testDate
    });

    const result = component.mapLocationLoyaltyOnSave();

    expect(result.insertDateClubAvolta).toBe('2024-12-25');
  });

  it('should format insertDateClubAvolta when provided as string', () => {
    component.loyaltyForm.patchValue({
      loyaltyParticipation: 'Earn membership points',
      insertDateClubAvolta: '2024-03-17'
    });

    const result = component.mapLocationLoyaltyOnSave();

    expect(result.insertDateClubAvolta).toBe('2024-03-17');
  });

  it('should not throw when insertDateClubAvolta is an invalid string', () => {
    component.loyaltyForm.patchValue({
      loyaltyParticipation: 'Earn membership points',
      insertDateClubAvolta: 'invalid-date'
    });

    const result = component.mapLocationLoyaltyOnSave();

    expect(result.insertDateClubAvolta).toBe('');
  });

  it('should set locationId from rightPanelData.location.locationId', () => {
    component.rightPanelData = {
      loyalty: { id: 1, locationId: 100 },
      location: { locationId: 200 }
    };

    component.loyaltyForm.patchValue({
      loyaltyParticipation: 'Yes'
    });

    const result = component.mapLocationLoyaltyOnSave();

    expect(result.locationId).toBe(200);
  });

  it('should call setTableRowsRefresh on successful save', () => {
    locationLoyaltyPanelService.saveLoyalty.mockReturnValue(of({ id: 1, locationId: 100 }));
    const setTableRowsRefreshSpy = jest.spyOn(locationLoyaltyDataService, 'setTableRowsRefresh');

    component.save();

    expect(setTableRowsRefreshSpy).toHaveBeenCalledWith('refreshFromToggle');
  });
});