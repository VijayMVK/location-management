import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { MatDialogModule } from '@angular/material/dialog';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { GeneralSearchComponent } from 'app/shared/components/general-search/general-search.component';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';
import { GenericDataService } from 'app/shared/services/generic-data-service';
import { SelectionService } from 'app/shared/services/selection.service';
import { CitiesLockService } from '../services/cities-lock.service';
import { CitiesDataService } from '../services/cities-data.service';
import { CitiesService } from '../services/cities.service';
import { CitiesConfigurationComponent } from './cities-configuration.component';

describe('CitiesConfigurationComponent', () => {
  let component: CitiesConfigurationComponent;
  let fixture: ComponentFixture<CitiesConfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CitiesConfigurationComponent, MatDialogModule, NoopAnimationsModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        SelectionService,
        CitiesLockService,
        CitiesDataService,
        CitiesService,
        { provide: GenericDataService, useExisting: CitiesDataService },
      ],
    }).compileComponents();

    const iconLibrary = TestBed.inject(FaIconLibrary);
    iconLibrary.addIconPacks(fas);

    fixture = TestBed.createComponent(CitiesConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose city table params storage key', () => {
    expect(component.LOCATION_SESSION_STORAGE).toBe(LOCATION_SESSION_STORAGE);
    expect(component.LOCATION_SESSION_STORAGE.CITY_TABLE_PARAMS).toBe(LOCATION_SESSION_STORAGE.CITY_TABLE_PARAMS);
  });

  it('should pass city table params to general search', () => {
    const generalSearch = fixture.debugElement.query(By.directive(GeneralSearchComponent));

    expect(generalSearch).toBeTruthy();
    expect(generalSearch.componentInstance.tableParams()).toBe(LOCATION_SESSION_STORAGE.CITY_TABLE_PARAMS);
  });
});














