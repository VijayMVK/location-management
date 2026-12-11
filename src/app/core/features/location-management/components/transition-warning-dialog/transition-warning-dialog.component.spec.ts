import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TransitionWarningDialogComponent } from './transition-warning-dialog.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCheck } from '@fortawesome/free-solid-svg-icons';

describe('TransitionWarningDialogComponent (Jest)', () => {
  let component: TransitionWarningDialogComponent;
  let fixture: ComponentFixture<TransitionWarningDialogComponent>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [TransitionWarningDialogComponent, FontAwesomeModule],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
  });

  beforeEach(() => {
    const library = TestBed.inject(FaIconLibrary);
    library.addIcons(faCheck);
    fixture = TestBed.createComponent(TransitionWarningDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });
});
