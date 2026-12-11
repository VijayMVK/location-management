import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { GeneralSearchComponent } from 'app/shared/components/general-search/general-search.component';
import { LOCATION_SESSION_STORAGE } from 'app/shared/constants/location-management-session-storage.constants';
import { CountriesConfigurationComponent } from './countries-configuration.component';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { CountriesDataService } from '../services/countries-data.service';
import { GenericDataService } from 'app/shared/services/generic-data-service';
import { SelectionService } from 'app/shared/services/selection.service';
import { provideRouter } from '@angular/router';

describe('CountriesConfigurationComponent', () => {
  let component: CountriesConfigurationComponent;
  let fixture: ComponentFixture<CountriesConfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CountriesConfigurationComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        SelectionService,
        CountriesDataService,
        { provide: GenericDataService, useExisting: CountriesDataService }
      ],
    }).compileComponents();

    const iconLibrary = TestBed.inject(FaIconLibrary);
    iconLibrary.addIconPacks(fas);

    fixture = TestBed.createComponent(CountriesConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expose country table params storage key', () => {
    expect(component.LOCATION_SESSION_STORAGE).toBe(LOCATION_SESSION_STORAGE);
    expect(component.LOCATION_SESSION_STORAGE.COUNTRY_TABLE_PARAMS).toBe(
      LOCATION_SESSION_STORAGE.COUNTRY_TABLE_PARAMS,
    );
  });

  it('should pass country table params to general search', () => {
    const generalSearch = fixture.debugElement.query(
      By.directive(GeneralSearchComponent),
    );

    expect(generalSearch).toBeTruthy();
    expect(generalSearch.componentInstance.tableParams()).toBe(
      LOCATION_SESSION_STORAGE.COUNTRY_TABLE_PARAMS,
    );
  });
});
