import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationLoyaltyPanelEditModeComponent } from './location-loyalty-panel-edit-mode.component';
import { LocationLoyaltyPanelService } from '../../../services/location-loyalty-panel.service';
import { LocationLoyaltyDataService } from '../../../services/location-loyalty-data.service';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { ILoyaltyRightPanelResponse } from 'app/core/features/location-loyalty/models/loyalty-right-panel-response.model';
import { ILookup } from 'app/shared/models/lookup.model';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { LoyaltyNoParticipationPipe } from 'app/core/features/location-loyalty/pipes/loyalty-no-participation.pipe';

describe('LocationLoyaltyPanelEditModeComponent', () => {
  let component: LocationLoyaltyPanelEditModeComponent;
  let fixture: ComponentFixture<LocationLoyaltyPanelEditModeComponent>;
  let locationLoyaltyPanelService: jest.Mocked<LocationLoyaltyPanelService>;
  let locationLoyaltyDataService: jest.Mocked<LocationLoyaltyDataService>;

  beforeEach(async () => {
    const locationLoyaltyPanelServiceMock = {
      getDietaryTypes: jest.fn().mockReturnValue(of([
        { id: 1, code: 'Vegetarian' },
        { id: 2, code: 'Non-Vegetarian' }
      ])),
      getPartnerPrograms: jest.fn().mockReturnValue(of([
        { id: 1, code: 'Avios' },
        { id: 3, code: 'KrisFlyer' }
      ])),
      getLoyaltyParticipationOptions: jest.fn().mockReturnValue(of([
        'Earn membership points',
        'Earn & redeem reward points',
        'No Participation'
      ]))
    };

    const locationLoyaltyDataServiceMock = {
      setLoyaltyForm: jest.fn()
    };

    await TestBed.configureTestingModule({
      imports: [LocationLoyaltyPanelEditModeComponent, ReactiveFormsModule, LoyaltyNoParticipationPipe],
      providers: [
        FormBuilder,
        { provide: LocationLoyaltyPanelService, useValue: locationLoyaltyPanelServiceMock },
        { provide: LocationLoyaltyDataService, useValue: locationLoyaltyDataServiceMock }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(LocationLoyaltyPanelEditModeComponent);
    component = fixture.componentInstance;
    locationLoyaltyPanelService = TestBed.inject(LocationLoyaltyPanelService) as jest.Mocked<LocationLoyaltyPanelService>;
    locationLoyaltyDataService = TestBed.inject(LocationLoyaltyDataService) as jest.Mocked<LocationLoyaltyDataService>;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize loyaltyParticipationOptions as empty array', () => {
    expect(component.loyaltyParticipationOptions).toEqual([]);
  });

  it('should initialize dietaryTypes as empty array', () => {
    expect(component.dietaryTypes).toEqual([]);
  });

  it('should initialize partnerPrograms as empty array', () => {
    expect(component.partnerPrograms).toEqual([]);
  });

  describe('rightPanelInfo setter', () => {
    it('should set rightPanelData and call initialization methods', () => {
      const mockRightPanelData: ILoyaltyRightPanelResponse = {
        loyalty: {
          loyaltyParticipation: 'Earn membership points',
          insertDateClubAvolta: '2024-03-17',
          locationLongDescription: 'Test Location',
          locationPhone: '123456789',
          dietaryTypes: [{ id: 1, code: 'Vegetarian' }],
          preOrder: true,
          preorderUrl: 'https://preorder.com',
          openTableId: 'OT123',
          menuUrl: 'https://menu.com',
          id: 1,
          locationId: 100
        },
        location: undefined
      };

      const initFormSpy = jest.spyOn(component as any, 'initForm');
      const getDietaryTypesSpy = jest.spyOn(component, 'getDietaryTypes');
      const getPartnerProgramsSpy = jest.spyOn(component, 'getPartnerPrograms');
      const listenToFormChangesSpy = jest.spyOn(component as any, 'listenToFormChanges');

      component.rightPanelInfo = mockRightPanelData;

      expect(component.rightPanelData).toEqual(mockRightPanelData);
      expect(initFormSpy).toHaveBeenCalled();
      expect(getDietaryTypesSpy).toHaveBeenCalled();
      expect(getPartnerProgramsSpy).toHaveBeenCalled();
      expect(listenToFormChangesSpy).toHaveBeenCalled();
    });
  });

  describe('initForm', () => {
    it('should correctly initialize the form fields with provided data', () => {
      const mockRightPanelData: ILoyaltyRightPanelResponse = {
        loyalty: {
          loyaltyParticipation: 'Earn membership points',
          insertDateClubAvolta: '2024-03-17',
          locationLongDescription: 'Test Location',
          locationPhone: '123456789',
          dietaryTypes: [{ id: 1, code: 'Vegetarian' }],
          partnerPrograms: [{ id: 1, code: 'Avios' }],
          preOrder: true,
          preorderUrl: 'https://preorder.com',
          openTableId: 'OT123',
          menuUrl: 'https://menu.com',
          googleMaps: 'https://maps.google.com',
          appleMaps: 'www.maps.apple.com',
          id: 1,
          locationId: 100
        },
        location: undefined
      };

      component.rightPanelData = mockRightPanelData;
      (component as any).initForm();

      expect(component.loyaltyForm.value).toEqual({
        loyaltyParticipation: 'Earn membership points',
        partnerPrograms: [{ id: 1, code: 'Avios' }],
        insertDateClubAvolta: new Date('2024-03-17'),
        locationLongDescription: 'Test Location',
        locationPhone: '123456789',
        dietaryTypes: [{ id: 1, code: 'Vegetarian' }],
        preOrder: true,
        preorderUrl: 'https://preorder.com',
        menuUrl: 'https://menu.com',
        openTableId: 'OT123',
        googleMaps: 'https://maps.google.com',
        appleMaps: 'www.maps.apple.com'
      });
      expect(locationLoyaltyDataService.setLoyaltyForm).toHaveBeenCalledWith(component.loyaltyForm);
    });

    it('should initialize form with default values when no loyalty data provided', () => {
      component.rightPanelData = { loyalty: undefined, location: undefined };
      (component as any).initForm();

      expect(component.loyaltyForm.value).toEqual({
        loyaltyParticipation: null,
        partnerPrograms: [],
        insertDateClubAvolta: null,
        locationLongDescription: '',
        locationPhone: '',
        dietaryTypes: null,
        preOrder: false,
        preorderUrl: '',
        menuUrl: '',
        openTableId: '',
        googleMaps: '',
        appleMaps: ''
      });
    });
  });

  describe('getDietaryTypes', () => {
    it('should fetch dietary types and update the component state', () => {
      const mockDietaryTypes: ILookup[] = [
        { id: 1, code: 'Vegetarian' },
        { id: 2, code: 'Non-Vegetarian' }
      ];

      jest.spyOn(locationLoyaltyPanelService, 'getDietaryTypes').mockReturnValue(of(mockDietaryTypes));

      component.getDietaryTypes();

      expect(locationLoyaltyPanelService.getDietaryTypes).toHaveBeenCalled();
      expect(component.dietaryTypes).toEqual(mockDietaryTypes);
    });
  });

  describe('getPartnerPrograms', () => {
    it('should fetch partner programs and update the component state', () => {
      const mockPartnerPrograms: ILookup[] = [
        { id: 1, code: 'Avios' },
        { id: 3, code: 'KrisFlyer' }
      ];

      jest.spyOn(locationLoyaltyPanelService, 'getPartnerPrograms').mockReturnValue(of(mockPartnerPrograms));

      component.getPartnerPrograms();

      expect(locationLoyaltyPanelService.getPartnerPrograms).toHaveBeenCalled();
      expect(component.partnerPrograms).toEqual(mockPartnerPrograms);
    });

    it('should handle error and set empty partner programs array', () => {
      jest.spyOn(locationLoyaltyPanelService, 'getPartnerPrograms').mockReturnValue(throwError(() => new Error('API Error')));

      component.getPartnerPrograms();

      expect(component.partnerPrograms).toEqual([]);
    });
  });

  describe('getLoyaltyParticipationOptions', () => {
    it('should fetch loyalty participation options with query parameter', () => {
      const mockOptions = ['Earn membership points', 'Earn & redeem reward points', 'No Participation'];
      const mockEvent = { target: { value: 'earn' } } as unknown as FocusEvent;

      jest.spyOn(locationLoyaltyPanelService, 'getLoyaltyParticipationOptions').mockReturnValue(of(mockOptions));

      component.getLoyaltyParticipationOptions(mockEvent);

      expect(locationLoyaltyPanelService.getLoyaltyParticipationOptions).toHaveBeenCalledWith({ query: 'earn' });
      expect(component.loyaltyParticipationOptions).toEqual(mockOptions);
    });

    it('should handle empty query parameter', () => {
      const mockOptions = ['Earn membership points', 'Earn & redeem reward points', 'No Participation'];
      const mockEvent = { target: { value: '' } } as unknown as FocusEvent;

      jest.spyOn(locationLoyaltyPanelService, 'getLoyaltyParticipationOptions').mockReturnValue(of(mockOptions));

      component.getLoyaltyParticipationOptions(mockEvent);

      expect(locationLoyaltyPanelService.getLoyaltyParticipationOptions).toHaveBeenCalledWith({ query: '' });
      expect(component.loyaltyParticipationOptions).toEqual(mockOptions);
    });

    it('should handle error and set empty options array', () => {
      const mockEvent = { target: { value: 'test' } } as unknown as FocusEvent;

      jest.spyOn(locationLoyaltyPanelService, 'getLoyaltyParticipationOptions').mockReturnValue(throwError(() => new Error('API Error')));

      component.getLoyaltyParticipationOptions(mockEvent);

      expect(component.loyaltyParticipationOptions).toEqual([]);
    });
  });

  describe('loyaltyParticipationBlur', () => {
    beforeEach(() => {
      component.loyaltyForm = new FormBuilder().group({
        loyaltyParticipation: ['']
      });
    });

    it('should clear loyaltyParticipation value if it is not a valid option', () => {
      component.loyaltyParticipationOptions = ['Yes', 'No', 'No Participation'];
      component.loyaltyForm.get('loyaltyParticipation')?.setValue('ea');

      component.loyaltyParticipationBlur();

      expect(component.loyaltyForm.get('loyaltyParticipation')?.value).toBeNull();
    });

    it('should not clear loyaltyParticipation value if it is a valid option', () => {
      component.loyaltyParticipationOptions = ['Yes', 'No', 'No Participation'];
      component.loyaltyForm.get('loyaltyParticipation')?.setValue('Yes');

      component.loyaltyParticipationBlur();

      expect(component.loyaltyForm.get('loyaltyParticipation')?.value).toBe('Yes');
    });

    it('should not clear loyaltyParticipation value if it is empty', () => {
      component.loyaltyParticipationOptions = ['Yes', 'No', 'No Participation'];
      component.loyaltyForm.get('loyaltyParticipation')?.setValue('');

      component.loyaltyParticipationBlur();

      expect(component.loyaltyForm.get('loyaltyParticipation')?.value).toBe('');
    });
  });

  describe('clearLoyaltyParticipation', () => {
    beforeEach(() => {
      component.loyaltyForm = new FormBuilder().group({
        loyaltyParticipation: ['']
      });
    });

    it('should clear loyaltyParticipation value and options array', () => {
      const mockEvent = { stopPropagation: jest.fn() } as unknown as Event;
      component.loyaltyForm.get('loyaltyParticipation')?.setValue('test');
      component.loyaltyParticipationOptions = ['test1', 'test2'];

      component.clearLoyaltyParticipation(mockEvent);

      expect(mockEvent.stopPropagation).toHaveBeenCalled();
      expect(component.loyaltyForm.get('loyaltyParticipation')?.value).toBeNull();
      expect(component.loyaltyParticipationOptions).toEqual([]);
    });
  });

  describe('form validation', () => {
    beforeEach(() => {
      component.rightPanelData = {
        loyalty: {
          id: 1,
          locationId: 100
        },
        location: undefined
      };
      (component as any).initForm();
    });

    it('should validate locationLongDescription field max length', () => {
      const locationLongDescriptionControl = component.loyaltyForm.get('locationLongDescription');
      const longDescription = 'a'.repeat(1001);
      locationLongDescriptionControl?.setValue(longDescription);

      expect(locationLongDescriptionControl?.hasError('maxlength')).toBe(true);
    });

    it('should validate preorderUrl field max length', () => {
      const preorderUrlControl = component.loyaltyForm.get('preorderUrl');
      const longUrl = 'a'.repeat(1001);
      preorderUrlControl?.setValue(longUrl);

      expect(preorderUrlControl?.hasError('maxlength')).toBe(true);
    });

    it('should validate menuUrl field max length', () => {
      const menuUrlControl = component.loyaltyForm.get('menuUrl');
      const longUrl = 'a'.repeat(1001);
      menuUrlControl?.setValue(longUrl);

      expect(menuUrlControl?.hasError('maxlength')).toBe(true);
    });

    it('should validate googleMaps field max length', () => {
      const googleMapsControl = component.loyaltyForm.get('googleMaps');
      const longUrl = 'https://' + 'a'.repeat(1001);
      googleMapsControl?.setValue(longUrl);

      expect(googleMapsControl?.hasError('maxlength')).toBe(true);
      expect(component.loyaltyForm.valid).toBe(false);
    });

    it('should validate appleMaps field max length', () => {
      const appleMapsControl = component.loyaltyForm.get('appleMaps');
      const longUrl = 'https://' + 'a'.repeat(1001);
      appleMapsControl?.setValue(longUrl);

      expect(appleMapsControl?.hasError('maxlength')).toBe(true);
      expect(component.loyaltyForm.valid).toBe(false);
    });

    it('should not have maxlength error for valid length values', () => {
      const locationLongDescriptionControl = component.loyaltyForm.get('locationLongDescription');
      const preorderUrlControl = component.loyaltyForm.get('preorderUrl');
      const menuUrlControl = component.loyaltyForm.get('menuUrl');
      const googleMapsControl = component.loyaltyForm.get('googleMaps');
      const appleMapsControl = component.loyaltyForm.get('appleMaps');

      locationLongDescriptionControl?.setValue('Valid description');
      preorderUrlControl?.setValue('https://valid-url.com');
      menuUrlControl?.setValue('https://valid-menu.com');
      googleMapsControl?.setValue('https://maps.google.com');
      appleMapsControl?.setValue('www.maps.apple.com');

      expect(locationLongDescriptionControl?.hasError('maxlength')).toBe(false);
      expect(preorderUrlControl?.hasError('maxlength')).toBe(false);
      expect(menuUrlControl?.hasError('maxlength')).toBe(false);
      expect(googleMapsControl?.hasError('maxlength')).toBe(false);
      expect(appleMapsControl?.hasError('maxlength')).toBe(false);
    });

    it('should allow empty map URL values', () => {
      component.loyaltyForm.get('googleMaps')?.setValue('');
      component.loyaltyForm.get('appleMaps')?.setValue('');

      expect(component.loyaltyForm.get('googleMaps')?.hasError('invalidLoyaltyUrl')).toBe(false);
      expect(component.loyaltyForm.get('appleMaps')?.hasError('invalidLoyaltyUrl')).toBe(false);
      expect(component.loyaltyForm.valid).toBe(true);
    });

    it('should validate map URL fields with loyaltyUrlValidator', () => {
      component.loyaltyForm.get('googleMaps')?.setValue('maps.google.com');
      component.loyaltyForm.get('appleMaps')?.setValue('https://maps.apple.com');

      expect(component.loyaltyForm.get('googleMaps')?.hasError('invalidLoyaltyUrl')).toBe(true);
      expect(component.loyaltyForm.get('appleMaps')?.hasError('invalidLoyaltyUrl')).toBe(false);
      expect(component.loyaltyForm.valid).toBe(false);
    });

    it('should not validate openTableId with loyaltyUrlValidator', () => {
      component.loyaltyForm.get('openTableId')?.setValue('invalid-url-format');

      expect(component.loyaltyForm.get('openTableId')?.hasError('invalidLoyaltyUrl')).toBe(false);
      expect(component.loyaltyForm.valid).toBe(true);
    });
  });

  describe('listenToFormChanges', () => {
    it('should call setLoyaltyForm when form values change', () => {
      component.loyaltyForm = new FormBuilder().group({
        loyaltyParticipation: ['test']
      });

      (component as any).listenToFormChanges();

      component.loyaltyForm.get('loyaltyParticipation')?.setValue('new value');

      expect(locationLoyaltyDataService.setLoyaltyForm).toHaveBeenCalledWith(component.loyaltyForm);
    });
  });
});