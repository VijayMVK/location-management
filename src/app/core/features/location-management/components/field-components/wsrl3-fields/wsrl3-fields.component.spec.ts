import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { Wsrl3FieldsComponent } from './wsrl3-fields.component';
import { BaseLocationManagementAddEditStoreService, LocationManagementAddEditStoreService } from '../../location-management-add-edit/location-management-add-edit.store.service';
import { LocationFormService } from '../../../services/location-form.service';
import { LocationManagementTrackByService } from '../../../services/location-management-track-by.service';
import { LocationManagementVisibilityService } from '../../../services/location-management-visibility.service';

describe('Wsrl3FieldsComponent', () => {
  let component: Wsrl3FieldsComponent;
  let fixture: ComponentFixture<Wsrl3FieldsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Wsrl3FieldsComponent, NoopAnimationsModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: LocationManagementAddEditStoreService, useClass: BaseLocationManagementAddEditStoreService },
        { provide: LocationFormService, useValue: { hasErrorOnCell: jest.fn().mockReturnValue(false), getFieldError: jest.fn().mockReturnValue(null) } },
        { provide: LocationManagementTrackByService, useValue: { trackByField: jest.fn().mockImplementation((index: number) => index) } },
        { provide: LocationManagementVisibilityService, useValue: { wsrl3FieldsVisible: true } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Wsrl3FieldsComponent);
    component = fixture.componentInstance;
    (component.store as any).isMandatoryStarDisplayed = jest.fn().mockReturnValue(false);
    (component.store as any).isLocationExistent = jest.fn().mockReturnValue(false);
    (component.store as any).isShopSizeDisabled = jest.fn().mockReturnValue(false);
    component.field = {
      subFields: [
        {
          field: 'wsrl3_1',
          formControlName: 'wsrl3_1',
          inputType: 'text',
          formControl: new FormControl('')
        }
      ]
    } as any;
    component.addEditForm = new FormGroup({
      wsrl3_1: new FormControl('')
    }) as any;
    component.isFieldDisabled = jest.fn().mockReturnValue(false);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
