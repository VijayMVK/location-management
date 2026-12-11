import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LocationManagementCopyStoreDialogComponent } from './location-management-copy-store-dialog.component';
import { LocationManagementCopyStoreService } from 'app/core/features/location-management/services/location-management-copy-store.service';
import { provideHttpClient } from '@angular/common/http';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { faBan } from '@fortawesome/free-solid-svg-icons';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';

describe('LocationManagementCopyStoreDialogComponent', () => {
  let component: LocationManagementCopyStoreDialogComponent;
  let fixture: ComponentFixture<LocationManagementCopyStoreDialogComponent>;
  const mockDialogRef = { close: jest.fn() };
  const mockRouter = { navigate: jest.fn().mockReturnValue(Promise.resolve(true)) };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LocationManagementCopyStoreDialogComponent],
      providers: [
        LocationManagementCopyStoreService,
        provideHttpClient(),
        { provide: MAT_DIALOG_DATA, useValue: {} },
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: Router, useValue: mockRouter }
      ]
    })
      .compileComponents();

    const library = TestBed.inject(FaIconLibrary);
    library.addIcons(faBan);

    fixture = TestBed.createComponent(LocationManagementCopyStoreDialogComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate away on select', async () => {
    component.onSelect({ id: 1, name: 'name' });

    expect(mockRouter.navigate).toHaveBeenCalled();
  });

    it('should close the dialog on select', async() => {
    component.onSelect({ id: 1, name: 'name' });

    await Promise.resolve();

    expect(mockDialogRef.close).toHaveBeenCalled();
  });
});
