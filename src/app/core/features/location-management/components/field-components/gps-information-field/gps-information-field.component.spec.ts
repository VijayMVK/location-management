import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { GpsInformationFieldComponent } from './gps-information-field.component';
import { LocationFormService } from '../../../services/location-form.service';
import { LocationManagementTrackByService } from '../../../services/location-management-track-by.service';
import { BaseLocationManagementAddEditStoreService, LocationManagementAddEditStoreService } from '../../location-management-add-edit/location-management-add-edit.store.service';

describe('GpsInformationFieldComponent', () => {
  let component: GpsInformationFieldComponent;
  let fixture: ComponentFixture<GpsInformationFieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GpsInformationFieldComponent, NoopAnimationsModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: LocationFormService,
          useValue: {
            hasErrorOnCell: jest.fn().mockReturnValue(false),
            getFieldError: jest.fn().mockReturnValue(null)
          }
        },
        {
          provide: LocationManagementTrackByService,
          useValue: {
            trackByField: jest.fn().mockReturnValue(0)
          }
        },
        { provide: LocationManagementAddEditStoreService, useClass: BaseLocationManagementAddEditStoreService }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GpsInformationFieldComponent);
    component = fixture.componentInstance;
    component.field = {
      subFields: [
        {
          field: 'gpsLat',
          formControlName: 'gpsLat',
          inputType: 'number',
          formControl: new FormControl('')
        }
      ]
    } as any;
    (component.store as any).isHistoryVisible = jest.fn().mockReturnValue(false);
    (component.store as any).isMandatoryStarDisplayed = jest.fn().mockReturnValue(false);
    (component.store as any).isLocationExistent = jest.fn().mockReturnValue(false);
    (component.store as any).isShopSizeDisabled = jest.fn().mockReturnValue(false);
    component.addEditForm = new FormGroup({ gpsLat: new FormControl('') }) as any;
    component.isFieldDisabled = jest.fn().mockReturnValue(false);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
