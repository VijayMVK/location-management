import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyOpenLocationsWarningDialogComponent } from './company-open-locations-warning-dialog.component';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCheck, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';

describe('CompanyOpenLocationsWarningDialogComponent', () => {
  let component: CompanyOpenLocationsWarningDialogComponent;
  let fixture: ComponentFixture<CompanyOpenLocationsWarningDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompanyOpenLocationsWarningDialogComponent, MatDialogModule, MatButtonModule, FontAwesomeModule]
    })
      .compileComponents();


    const library = TestBed.inject(FaIconLibrary);
    library.addIcons(faExclamationTriangle, faCheck);

    fixture = TestBed.createComponent(CompanyOpenLocationsWarningDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
