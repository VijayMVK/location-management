import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkingDaysWarningDialogComponent } from './working-days-warning-dialog.component';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { faCheck } from '@fortawesome/free-solid-svg-icons';

describe('WorkingDaysWarningDialogComponent', () => {
  let component: WorkingDaysWarningDialogComponent;
  let fixture: ComponentFixture<WorkingDaysWarningDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkingDaysWarningDialogComponent]
    })
    .compileComponents();

    const library = TestBed.inject(FaIconLibrary);
    library.addIcons(faCheck);

    fixture = TestBed.createComponent(WorkingDaysWarningDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
