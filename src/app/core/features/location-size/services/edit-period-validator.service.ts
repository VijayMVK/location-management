import { Injectable } from '@angular/core';
import { getFirstDayOfMonth } from 'ngx-bootstrap/chronos';
import dayjs from 'dayjs/esm';
import { resetTime } from 'app/shared/constants/datepicker-formats.constants';

@Injectable()
export class EditPeriodValidatorService {

    isEditDisabled(period: Date): boolean {
        return this.isSelectedPeriodInThePast(period) || this.isSelectedPeriodMoreThanAYearInAdvance(period);
    }

    getEditTooltip(period: Date): string {
        if (this.isSelectedPeriodInThePast(period)) {
            return 'Editing in the past is not allowed';
        } else if (this.isSelectedPeriodMoreThanAYearInAdvance(period)) {
            return 'Editing more than a year in advance is not allowed.';
        }
        return 'Edit Location Size';
    }

    private isSelectedPeriodInThePast(period: Date): boolean {
        const selectedPeriod = dayjs(period).toDate() || getFirstDayOfMonth(new Date());
        const currentPeriod = getFirstDayOfMonth(new Date());

        resetTime(currentPeriod);
        resetTime(selectedPeriod);

        return selectedPeriod < currentPeriod;
    }

    private isSelectedPeriodMoreThanAYearInAdvance(period: Date): boolean {
        const selectedPeriod = dayjs(period).toDate() || getFirstDayOfMonth(new Date());
        const currentPeriod = getFirstDayOfMonth(new Date());
        resetTime(currentPeriod);
        resetTime(selectedPeriod);
        currentPeriod.setFullYear(currentPeriod.getFullYear() + 1);
        return selectedPeriod > currentPeriod;
    }
}
