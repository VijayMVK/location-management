import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddPropertiesDialogComponent } from './add-properties-dialog.component';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { FormGroup } from '@angular/forms';
import { of } from 'rxjs';
import { LocationSizeOverviewService } from 'app/core/features/location-size/services/location-size-overview.service';
import { PropertiesDisplayPipe } from 'app/shared/pipes/properties-display.pipe';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faBan, faFileImport, faPlus } from '@fortawesome/free-solid-svg-icons';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

describe('AddPropertiesDialogComponent', () => {
  let component: AddPropertiesDialogComponent;
  let fixture: ComponentFixture<AddPropertiesDialogComponent>;

  const mockData = {
    businessType: 'Retail',
    propertyType: 'Shop',
    unitOfMeasure: 'sqm',
    initialData: []
  };

  const mockDialogRef = {
    close: jest.fn()
  };

  const mockService = {
    getProperties: jest.fn().mockReturnValue(of([{ id: 1, name: 'Prop1' }]))
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        BrowserAnimationsModule,
        AddPropertiesDialogComponent,
        PropertiesDisplayPipe,
        FontAwesomeModule
      ],
      providers: [
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: MAT_DIALOG_DATA, useValue: mockData },
        { provide: LocationSizeOverviewService, useValue: mockService },
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    const library = TestBed.inject(FaIconLibrary);
    library.addIcons(faPlus, faBan, faFileImport);

    fixture = TestBed.createComponent(AddPropertiesDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should instantiate form with correct controls and validators', () => {
    component.instantiateForm();
    expect(component.propertiesForm instanceof FormGroup).toBe(true);
    expect(component.propertiesForm.contains('selectedProperty')).toBe(true);
    expect(component.propertiesForm.contains('area')).toBe(true);
  });

  it('should get available properties and set them', () => {
    const getPropertiesSpy = jest.spyOn(mockService, 'getProperties');

    component.getAvailableProperties();

    expect(getPropertiesSpy).toHaveBeenCalled();
  });

  it('should add property to table immutably and reset form', () => {
    component.instantiateForm();
    component.propertiesForm.setValue({ selectedProperty: { id: 2, name: 'Prop2' }, area: 123 });
    const resetFormSpy = jest.spyOn(component, 'resetForm');
    component.tableData = [];
    component.addPropertyToTable();
    expect(component.tableData.length).toBe(1);
    expect(component.tableData[0].property.id).toBe(2);
    expect(resetFormSpy).toHaveBeenCalled();
  });

  it('should delete property from table immutably', () => {
    component.tableData = [
      { property: { id: 1, name: 'A' }, propertyValue: 10 },
      { property: { id: 2, name: 'B' }, propertyValue: 20 }
    ];
    component.deletePropertyFromTable({ property: { id: 1, name: 'A' }, propertyValue: 10 });
    expect(component.tableData.length).toBe(1);
    expect(component.tableData[0].property.id).toBe(2);
  });

  it('should close dialog and pass tableData on insertProperties', () => {
    component.tableData = [{ property: { id: 1 }, propertyValue: 10 }];
    component.insertProperties();
    expect(mockDialogRef.close).toHaveBeenCalledWith(component.tableData);
  });

  it('should update displayedValue for all rows before closing dialog on insertProperties', () => {
    component.tableData = [
      { property: { id: 1 }, propertyValue: 10, displayedValue: 5 },
      { property: { id: 2 }, propertyValue: 20, displayedValue: 15 },
      { property: { id: 3 }, propertyValue: 30, displayedValue: 25 }
    ];

    component.insertProperties();
    expect(component.tableData[0].displayedValue).toBe(10);
    expect(component.tableData[1].displayedValue).toBe(20);
    expect(component.tableData[2].displayedValue).toBe(30);
    expect(mockDialogRef.close).toHaveBeenCalledWith(component.tableData);
  });

  it('should handle empty tableData on insertProperties', () => {
    component.tableData = [];
    component.insertProperties();
    expect(mockDialogRef.close).toHaveBeenCalledWith([]);
  });

  it('should update displayedValue even when it is undefined', () => {
    component.tableData = [
      { property: { id: 1 }, propertyValue: 10, displayedValue: undefined },
      { property: { id: 2 }, propertyValue: 20 }
    ];

    component.insertProperties();

    expect(component.tableData[0].displayedValue).toBe(10);
    expect(component.tableData[1].displayedValue).toBe(20);
    expect(mockDialogRef.close).toHaveBeenCalledWith(component.tableData);
  });

  it('should reset the form', () => {
    component.instantiateForm();
    component.propertiesForm.setValue({ selectedProperty: { id: 1 }, area: 100 });
    component.resetForm();
    expect(component.propertiesForm.value).toEqual({ selectedProperty: null, area: null });
  });

  it('should reset selectedProperty control', () => {
    component.instantiateForm();
    component.propertiesForm.get('selectedProperty')?.setValue({ id: 1 });
    component.resetSelectedProperty();
    expect(component.propertiesForm.get('selectedProperty')?.value).toBeNull();
  });

  describe('updateFormControlsState', () => {
    beforeEach(() => {
      component.instantiateForm();
    });

    it('should enable form controls when properties are available', () => {
      component.properties = [
        { id: 1, name: 'Property1', total: false },
        { id: 2, name: 'Property2', total: false }
      ];
      component.tableData = [];

      component.updateFormControlsState();

      expect(component.hasAvailableProperties).toBe(true);
      expect(component.propertiesForm.get('selectedProperty')?.enabled).toBe(true);
      expect(component.propertiesForm.get('area')?.enabled).toBe(true);
    });

    it('should disable form controls when no properties are available', () => {
      component.properties = [
        { id: 1, name: 'Property1', total: false },
        { id: 2, name: 'Property2', total: false }
      ];
      component.tableData = [
        { property: { id: 1, name: 'Property1', total: false }, propertyValue: 100 },
        { property: { id: 2, name: 'Property2', total: false }, propertyValue: 200 }
      ];

      component.updateFormControlsState();

      expect(component.hasAvailableProperties).toBe(false);
      expect(component.propertiesForm.get('selectedProperty')?.disabled).toBe(true);
      expect(component.propertiesForm.get('area')?.disabled).toBe(true);
    });

    it('should filter out total properties from available properties', () => {
      component.properties = [
        { id: 1, name: 'Property1', total: false },
        { id: 2, name: 'TotalProperty', total: true },
        { id: 3, name: 'Property3', total: false }
      ];
      component.tableData = [];

      component.updateFormControlsState();

      expect(component.hasAvailableProperties).toBe(true);
      expect(component.propertiesForm.get('selectedProperty')?.enabled).toBe(true);
    });

    it('should filter out already used properties from available properties', () => {
      component.properties = [
        { id: 1, name: 'Property1', total: false },
        { id: 2, name: 'Property2', total: false },
        { id: 3, name: 'Property3', total: false }
      ];
      component.tableData = [
        { property: { id: 1, name: 'Property1', total: false }, propertyValue: 100 }
      ];

      component.updateFormControlsState();

      expect(component.hasAvailableProperties).toBe(true);
      expect(component.propertiesForm.get('selectedProperty')?.enabled).toBe(true);
    });
  });

  describe('getAvailableProperties', () => {
    it('should call updateFormControlsState after setting properties', () => {
      const updateFormControlsStateSpy = jest.spyOn(component, 'updateFormControlsState');
      const mockProperties = [
        { id: 1, name: 'Property1', total: false },
        { id: 2, name: 'Property2', total: false }
      ];
      mockService.getProperties.mockReturnValue(of(mockProperties));

      component.getAvailableProperties();

      expect(component.properties).toEqual(mockProperties);
      expect(updateFormControlsStateSpy).toHaveBeenCalled();
    });
  });

  describe('addPropertyToTable', () => {
    beforeEach(() => {
      component.instantiateForm();
    });

    it('should call updateFormControlsState after adding property', () => {
      const updateFormControlsStateSpy = jest.spyOn(component, 'updateFormControlsState');
      component.propertiesForm.setValue({ 
        selectedProperty: { id: 1, name: 'Property1', total: false }, 
        area: 100 
      });
      component.tableData = [];

      component.addPropertyToTable();

      expect(updateFormControlsStateSpy).toHaveBeenCalled();
    });
  });

  describe('deletePropertyFromTable', () => {
    it('should call updateFormControlsState after deleting property', () => {
      const updateFormControlsStateSpy = jest.spyOn(component, 'updateFormControlsState');
      component.tableData = [
        { property: { id: 1, name: 'Property1', total: false }, propertyValue: 100 },
        { property: { id: 2, name: 'Property2', total: false }, propertyValue: 200 }
      ];

      component.deletePropertyFromTable({ 
        property: { id: 1, name: 'Property1', total: false }, 
        propertyValue: 100 
      });

      expect(updateFormControlsStateSpy).toHaveBeenCalled();
    });
  });

  describe('PropertiesDisplayPipe integration', () => {
    it('should use PropertiesDisplayPipe to filter available properties', () => {
      component.instantiateForm();
      component.properties = [
        { id: 1, name: 'Property1', total: false },
        { id: 2, name: 'Property2', total: false },
        { id: 3, name: 'TotalProperty', total: true }
      ];
      component.tableData = [
        { property: { id: 1, name: 'Property1', total: false }, propertyValue: 100 }
      ];

      component.updateFormControlsState();

      expect(component.hasAvailableProperties).toBe(true);
      expect(component.propertiesForm.get('selectedProperty')?.enabled).toBe(true);
    });

    it('should handle empty properties array', () => {
      component.instantiateForm();
      component.properties = [];
      component.tableData = [];

      component.updateFormControlsState();

      expect(component.hasAvailableProperties).toBe(false);
      expect(component.propertiesForm.get('selectedProperty')?.disabled).toBe(true);
      expect(component.propertiesForm.get('area')?.disabled).toBe(true);
    });

    it('should handle null/undefined properties', () => {
      component.instantiateForm();
      component.properties = null as any;
      component.tableData = [];

      component.updateFormControlsState();

      expect(component.hasAvailableProperties).toBe(false);
      expect(component.propertiesForm.get('selectedProperty')?.disabled).toBe(true);
      expect(component.propertiesForm.get('area')?.disabled).toBe(true);
    });
  });

  describe('Form control state management', () => {
    beforeEach(() => {
      component.instantiateForm();
    });

    it('should maintain form control state consistency', () => {
      component.properties = [
        { id: 1, name: 'Property1', total: false },
        { id: 2, name: 'Property2', total: false }
      ];
      component.tableData = [];

      component.updateFormControlsState();
      expect(component.propertiesForm.get('selectedProperty')?.enabled).toBe(true);
      expect(component.propertiesForm.get('area')?.enabled).toBe(true);

      component.tableData = [
        { property: { id: 1, name: 'Property1', total: false }, propertyValue: 100 },
        { property: { id: 2, name: 'Property2', total: false }, propertyValue: 200 }
      ];

      component.updateFormControlsState();
      expect(component.propertiesForm.get('selectedProperty')?.disabled).toBe(true);
      expect(component.propertiesForm.get('area')?.disabled).toBe(true);

      component.tableData = [
        { property: { id: 1, name: 'Property1', total: false }, propertyValue: 100 }
      ];

      component.updateFormControlsState();
      expect(component.propertiesForm.get('selectedProperty')?.enabled).toBe(true);
      expect(component.propertiesForm.get('area')?.enabled).toBe(true);
    });
  });
});