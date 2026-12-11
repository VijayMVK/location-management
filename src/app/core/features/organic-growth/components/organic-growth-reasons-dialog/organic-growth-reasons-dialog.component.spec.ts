import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganicGrowthReasonsDialogComponent } from './organic-growth-reasons-dialog.component';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { faBan } from '@fortawesome/free-solid-svg-icons';
import { ReasonDirection } from 'app/shared/enums/organic-growth-reason-direction.enum';
import { REASONS } from './organic-growth-reasons-dialog-data-for-tests';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { IReason } from 'app/shared/models/organic-growth-general-info.model';

describe('OrganicGrowthReasonsDialogComponent', () => {
  let component: OrganicGrowthReasonsDialogComponent;
  let fixture: ComponentFixture<OrganicGrowthReasonsDialogComponent>;
  let matDialogRefMock = {
    close: jest.fn()
  };
  const reasons = REASONS;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrganicGrowthReasonsDialogComponent, BrowserAnimationsModule],
      providers: [
        {provide: MatDialogRef, useValue: matDialogRefMock},
        {provide: MAT_DIALOG_DATA, useValue: { reasons }}
      ]
    })
      .compileComponents();

    TestBed.inject(FaIconLibrary).addIcons(faBan);
    fixture = TestBed.createComponent(OrganicGrowthReasonsDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should split reasons by direction', () => {
    component.ngOnInit();

    expect(component.groupReasons.every(r => r.direction === ReasonDirection.GROUP)).toBe(true);
    expect(component.countryReasons.every(r => r.direction === ReasonDirection.COUNTRY)).toBe(true);
  });

  it('should close dialog when emitting reason', () => {
    const reason: IReason = {id: 1, adjustmentReasonCode: 'code', adjustmentReasonDescription: 'desc', direction: ReasonDirection.GROUP};
    const closeSpy: jest.SpyInstance = jest.spyOn(matDialogRefMock, 'close');

    component.emitReason(reason);

    expect(closeSpy).toHaveBeenCalledWith(reason);
  });
});
