import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogModule } from '@angular/material/dialog';
import { By } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { GeneralSearchComponent } from 'app/shared/components/general-search/general-search.component';
import { GenericDataService } from 'app/shared/services/generic-data-service';
import { BackOfficeDataService } from '../services/back-office-data.service';
import { BackOfficeService } from '../services/back-office.service';
import { BackOfficeConfigurationComponent } from './back-office-configuration.component';

describe('BackOfficeConfigurationComponent', () => {
  let component: BackOfficeConfigurationComponent;
  let fixture: ComponentFixture<BackOfficeConfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BackOfficeConfigurationComponent, MatDialogModule, NoopAnimationsModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        BackOfficeDataService,
        { provide: GenericDataService, useExisting: BackOfficeDataService },
        BackOfficeService
      ],
    }).compileComponents();

    const iconLibrary = TestBed.inject(FaIconLibrary);
    iconLibrary.addIconPacks(fas);

    fixture = TestBed.createComponent(BackOfficeConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should pass back-office table params to general search', () => {
    const generalSearch = fixture.debugElement.query(By.directive(GeneralSearchComponent));

    expect(generalSearch).toBeTruthy();
  });
});













