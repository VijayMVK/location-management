import { TestBed } from '@angular/core/testing';

import { WorkingDaysService } from './working-days.service';
import { FormControl, FormGroup } from '@angular/forms';

describe('WorkingDaysService', () => {
  let service: WorkingDaysService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [WorkingDaysService]
    });
    service = TestBed.inject(WorkingDaysService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should enable pickers', () => {
    const workingDay: FormGroup = new FormGroup({
      openingHour: new FormControl(),
      closingHour: new FormControl(),
    });

    service.enablePickers(workingDay);

    expect(workingDay.get('openingHour').enabled).toBe(true);
    expect(workingDay.get('closingHour').enabled).toBe(true);
  });

  it('should disable pickers', () => {
    const workingDay: FormGroup = new FormGroup({
      openingHour: new FormControl(),
      closingHour: new FormControl(),
    });

    service.disablePickers(workingDay);

    expect(workingDay.get('openingHour').disabled).toBe(true);
    expect(workingDay.get('closingHour').disabled).toBe(true);
  });
});
