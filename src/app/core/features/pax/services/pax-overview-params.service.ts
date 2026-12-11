import { DatePipe } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { IPaxData } from 'app/shared/models/pax-configuration-selection.model';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { PAX_BY_DESTINATION_BY_TERMINAL, PAX_BY_TERMINAL } from 'app/shared/constants/pax-data-type-options.constants';
import { MONTHLY_GRANULARITY } from 'app/shared/constants/pax-granularity-options.constants';
import { Calendar } from 'primeng/calendar';
import { moment } from 'app/shared/services/moment-util';

@Injectable()
export class PaxOverviewParamsService {
    readonly datePipe = inject(DatePipe);

    storedPeriod: IPaxPeriod;
    storedGranularity;
    minimumPaxDate = new Date(2016, 0, 1);

    getIsMonthlyParam(granularity: IPaxData): boolean {
        return granularity?.value === MONTHLY_GRANULARITY.value;
    }

    getPeriodParam(period: IPaxPeriod, granularity: IPaxData): string[] {
        const isMonthly = this.getIsMonthlyParam(granularity);
        return isMonthly ? this.getMonthlyPeriodParam(period) : this.getWeeklyPeriodParam(period);
    }

    getMonthlyPeriodParam(period: IPaxPeriod): string[] {
        return [period.startDate, period.endDate].map(date => this.datePipe.transform(date, 'yyyyMM'));
    }

    getWeeklyPeriodParam(period: IPaxPeriod): string[] {
        return [period.startDate, period.endDate].map((date: Date) => {
            const weekNumber = moment(date).isoWeek();
            let month = moment(date).month();
            let year = moment(date).year();

            ({ year } = this.updateCornerCaseDates(weekNumber, month, year));

            return weekNumber <= 9 ? `${year}0${weekNumber}` : `${year}${weekNumber}`;
        });
    }

    getWeekNumberFormat(date: Date): string {
        const weekNumber = moment(date).isoWeek();
        let month = moment(date).month();
        let year = moment(date).year();

        ({ year } = this.updateCornerCaseDates(weekNumber, month, year));

        return weekNumber <= 9 ? `'Week' 0${weekNumber}/${year}` : `'Week' ${weekNumber}/${year}`;
    }

    updateCornerCaseDates(weekNumber: number, month: number, year: number): { month: number; year: number } {
        if (weekNumber > 50 && !month) {
            year--;
        }

        if (weekNumber === 1 && month === 11) {
            year++;
            month = 0;
        }
        return { month, year };
    }

    shouldExportByMainShop(paxDataType): boolean {
        return this.getIsPaxByTerminalParam(paxDataType) || PaxOverviewParamsService.getIsPaxByDestinationByTerminalParam(paxDataType);
    }

    static getIsPaxByDestinationByTerminalParam(paxDataType): boolean {
        return paxDataType?.value === PAX_BY_DESTINATION_BY_TERMINAL.value;
    }

    getIsPaxByTerminalParam(paxDataType): boolean {
        return paxDataType?.value === PAX_BY_TERMINAL.value;
    }

    isLowestYear(calendar: Calendar): boolean {
        return !!calendar && calendar.currentYear === this.minimumPaxDate.getFullYear();
    }

    hasTheSameWeekNumber(calendarDate: any, periodDate: Date): boolean {
        calendarDate = new Date(calendarDate.year, calendarDate.month, calendarDate.day);

        const periodDateFormat = this.getWeekNumberFormat(periodDate);
        const calendarDateFormat = this.getWeekNumberFormat(calendarDate);

        return periodDateFormat === calendarDateFormat;
    }

    getStoredPeriod(): IPaxPeriod {
        return this.storedPeriod;
    }

    setStoredPeriod(period: IPaxPeriod): void {
        this.storedPeriod = period;
    }

    getStoredGranularity() {
        return this.storedGranularity;
    }

    setStoredGranularity(granularity): void {
        this.storedGranularity = granularity;
    }
}
