import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkingDaysMainSchedulerComponent } from './working-days-main-scheduler.component';
import { WorkingDaysService } from 'app/core/features/location-management/services/working-days.service';

describe('WorkingDaysMainSchedulerComponent', () => {
  let component: WorkingDaysMainSchedulerComponent;
  let fixture: ComponentFixture<WorkingDaysMainSchedulerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkingDaysMainSchedulerComponent],
      providers: [WorkingDaysService]
    })
      .compileComponents();

    fixture = TestBed.createComponent(WorkingDaysMainSchedulerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit mainTogglerChanged event when toggle changed', () => {
    const mainTogglerChangedSpy: jest.SpyInstance = jest.spyOn(component.mainTogglerChanged, 'next');

    component.mainSchedulerFormGroup.get('open').setValue(true);

    expect(mainTogglerChangedSpy).toHaveBeenCalled();
  });

  it('should emit pickersChanged event when pickers changed', () => {
    const pickersChangedSpy: jest.SpyInstance = jest.spyOn(component.pickersChanged, 'next');

    component.mainSchedulerFormGroup.get('openingHour').setValue('12:00 AM');
    component.mainSchedulerFormGroup.get('closingHour').setValue('14:00 PM');

    expect(pickersChangedSpy).toHaveBeenCalled();
  });

  it('should disable main toggler when workingDaysNotApplicable is true', async () => {
    component.workingDaysNotApplicable = true;
    await Promise.resolve();
    const openToggleDisabled = component.mainSchedulerFormGroup.get('open').disabled;
    expect(openToggleDisabled).toBe(true);
  });

  it('should enable main toggler when workingDaysNotApplicable is false', async () => {
    component.workingDaysNotApplicable = false;
    await Promise.resolve();
    const openToggleEnabled = component.mainSchedulerFormGroup.get('open').enabled;
    expect(openToggleEnabled).toBe(true);
  });

  it('should set nextDay as false when workingDaysNotApplicable is true', async () => {
    component.workingDaysNotApplicable = true;
    await Promise.resolve();
    const nextDayEnabled = component.mainSchedulerFormGroup.get('nextDay').enabled;
    expect(nextDayEnabled).toBe(true);
  });
});
