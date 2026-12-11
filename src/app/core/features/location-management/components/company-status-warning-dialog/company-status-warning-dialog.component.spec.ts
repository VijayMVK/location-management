import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompanyStatusWarningDialogComponent } from './company-status-warning-dialog.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCheck, faClose } from '@fortawesome/free-solid-svg-icons';

describe('CompanyStatusWarningDialogComponent (Jest)', () => {
  let component: CompanyStatusWarningDialogComponent;
  let fixture: ComponentFixture<CompanyStatusWarningDialogComponent>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [CompanyStatusWarningDialogComponent, FontAwesomeModule],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    const library = TestBed.inject(FaIconLibrary);
    library.addIcons(faClose);
    library.addIcons(faCheck);
    fixture = TestBed.createComponent(CompanyStatusWarningDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });
});
