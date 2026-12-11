import { Injectable } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { moment } from 'app/shared/services/moment-util';

@Injectable()
export class WorkingDaysService {
  constructor() { }


  setNextDayByPickers(openingHourCtrl: FormControl, closingHourCtrl: FormControl, nextDayCtrl: FormControl): void {
    let openingHour = openingHourCtrl?.value;
    let closingHour = closingHourCtrl?.value;
    openingHour = this.convertTo24(openingHour);
    closingHour = this.convertTo24(closingHour);
    const opening = new Date();
    const closing = new Date();
    const [opHour, opMinutes] = openingHour.split(':');
    const [clHour, clMinutes] = closingHour.split(':');
    opening.setHours(opHour, opMinutes, 0);
    closing.setHours(clHour, clMinutes, 0);
    const isNextDay = opening > closing;
    nextDayCtrl.setValue(isNextDay);
  }

  convertTo24(time: string): string {
    const parsed = moment(time, ['h:mm A', 'HH:mm'], true);
    return parsed.isValid() ? parsed.format('HH:mm') : time;
  }

  openDay(f: FormGroup): void {
    const openControl = f.get('open');
    openControl?.setValue(true);
  }

  closeDay(f: FormGroup): void {
    const openControl = f.get('open');
    openControl?.setValue(false);
  }

  enablePickers(f: FormGroup): void {
    const openingHourCtrl = f.get('openingHour');
    const closingHourCtrl = f.get('closingHour');

    openingHourCtrl?.enable();
    closingHourCtrl?.enable();
  }

  disablePickers(f: FormGroup): void {
    const openingHourCtrl = f.get('openingHour');
    const closingHourCtrl = f.get('closingHour');

    openingHourCtrl?.disable();
    closingHourCtrl?.disable();
  }
}
