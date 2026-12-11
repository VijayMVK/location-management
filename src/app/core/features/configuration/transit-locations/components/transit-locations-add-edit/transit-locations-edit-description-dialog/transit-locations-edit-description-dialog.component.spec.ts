import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransitLocationsEditDescriptionDialogComponent } from './transit-locations-edit-description-dialog.component';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCheck, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';

describe('TransitLocationsEditDescriptionDialogComponent', () => {
  let component: TransitLocationsEditDescriptionDialogComponent;
  let fixture: ComponentFixture<TransitLocationsEditDescriptionDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TransitLocationsEditDescriptionDialogComponent, FontAwesomeModule, MatDialogModule, MatButtonModule],
    })
    .compileComponents();

    const library = TestBed.inject(FaIconLibrary);
    library.addIcons(faExclamationTriangle);
    library.addIcons(faCheck);

    fixture = TestBed.createComponent(TransitLocationsEditDescriptionDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
