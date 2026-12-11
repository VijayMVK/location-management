/* eslint-disable @typescript-eslint/no-explicit-any */
import { DateAdapter, MAT_DATE_LOCALE } from '@angular/material/core';
import { Optional, Inject, InjectionToken, Injectable } from '@angular/core';
import arraySupport from 'dayjs/esm/plugin/arraySupport';
import customParseFormat from 'dayjs/esm/plugin/customParseFormat';

import localeData from 'dayjs/esm/plugin/localeData';
import localizedFormat from 'dayjs/esm/plugin/localizedFormat';
import utc from 'dayjs/esm/plugin/utc';
import dayjs from 'dayjs/esm';

declare const ngDevMode: object | null;

export interface DayJsDateAdapterOptions {
    /**
     * Turns the use of utc dates on or off.
     * Changing this will change how Angular Material DatePicker outputs dates.
     * {@default false}
     */
    useUtc?: boolean;
}

export function MAT_DAYJS_DATE_ADAPTER_OPTIONS_FACTORY(): DayJsDateAdapterOptions {
    return {
        useUtc: false
    };
}

/** InjectionToken for dayjs.Dayjs date adapter to configure options. */
export const MAT_DAYJS_DATE_ADAPTER_OPTIONS =
    new InjectionToken<DayJsDateAdapterOptions>(
        'MAT_DAYJS_DATE_ADAPTER_OPTIONS',
        {
            providedIn: 'root',
            factory: MAT_DAYJS_DATE_ADAPTER_OPTIONS_FACTORY
        }
    );

/** Creates an array and fills it with values. */
function range<T>(length: number, valueFunction: (index: number) => T): T[] {
 return Array.from({ length }, (_, item ) => valueFunction(item));
}

interface LocaleData {
    dates: string[];
    firstDayOfWeek: number;
    longDaysOfWeek: string[];
    longMonths: string[];
    narrowDaysOfWeek: string[];
    shortDaysOfWeek: string[];
    shortMonths: string[];
}
export type DateStyles = 'long' | 'short' | 'narrow';

/** Adapts dayjs.Dayjs Dates for use with Angular Material. */
@Injectable({ providedIn: 'root'})
export class DayjsDateAdapter extends DateAdapter<dayjs.Dayjs> {
    private localeData: LocaleData;

    constructor(
        @Optional() @Inject(MAT_DATE_LOCALE) public dateLocale: string,
        @Optional()
        @Inject(MAT_DAYJS_DATE_ADAPTER_OPTIONS)
        private readonly options?: DayJsDateAdapterOptions
    ) {
        super();

        this.localeData = this.initializeParser(dateLocale);
    }

    override setLocale(locale: string): LocaleData {
        super.setLocale(locale);
        this.dateLocale = locale;
        const dayJsLocaleData = this.dayJs().locale(locale).localeData();
        this.localeData = {
            firstDayOfWeek: dayJsLocaleData.firstDayOfWeek(),
            longMonths: dayJsLocaleData.months(),
            shortMonths: dayJsLocaleData.monthsShort(),
            dates: range(31, (i) =>
                this.createDate(2017, 0, i + 1).format('D')
            ),

            longDaysOfWeek: dayJsLocaleData.weekdays(),
            shortDaysOfWeek: dayJsLocaleData.weekdaysShort(),
            narrowDaysOfWeek: dayJsLocaleData.weekdaysMin()
        };
        return this.localeData;
    }

    getYear(date: dayjs.Dayjs): number {
        return this.dayJs(date).year();
    }

    getMonth(date: dayjs.Dayjs): number {
        return this.dayJs(date).month();
    }

    getDate(date: dayjs.Dayjs): number {
        return this.dayJs(date).date();
    }

    getDayOfWeek(date: dayjs.Dayjs): number {
        return this.dayJs(date).day();
    }

    getMonthNames(style: DateStyles): string[] {
        return style === 'long'
            ? this.localeData.longMonths
            : this.localeData.shortMonths;
    }

    getDateNames(): string[] {
        const dtf =
            typeof Intl === 'undefined'
                ? null
                : new Intl.DateTimeFormat(this.locale, {
                    day: 'numeric',
                    timeZone: 'utc'
                });

        return range(31, (i) => {
            if (dtf) {
                // dayjs doesn't appear to support this functionality.
                // Fall back to `Intl` on supported browsers.
                const date = new Date();
                date.setUTCFullYear(2017, 0, i + 1);
                date.setUTCHours(0, 0, 0, 0);
                return dtf?.format(date)?.split('')?.filter(ch => ch !== '\u200e' && ch !== '\u200f')?.join('');
            }

            return i + '';
        });
    }

    getDayOfWeekNames(style: DateStyles): string[] {
        if (style === 'long') {
            return this.localeData.longDaysOfWeek;
        }
        if (style === 'short') {
            return this.localeData.shortDaysOfWeek;
        }
        return this.localeData.narrowDaysOfWeek;
    }

    getYearName(date: dayjs.Dayjs): string {
        return this.dayJs(date).format('YYYY');
    }

    getFirstDayOfWeek(): number {
        return this.localeData.firstDayOfWeek;
    }

    getNumDaysInMonth(date: dayjs.Dayjs): number {
        return this.dayJs(date).daysInMonth();
    }

    clone(date: dayjs.Dayjs): dayjs.Dayjs {
        return date.clone().locale(this.dateLocale);
    }

    createDate(year: number, month: number, date: number): dayjs.Dayjs {
        // dayjs will create an invalid date if any of the components are out of bounds, but we
        // explicitly check each case so we can throw more descriptive errors.
        if (ngDevMode === undefined || ngDevMode) {
            if (month < 0 || month > 11) {
                throw new Error(
                    `Invalid month index "${month}". Month index has to be between 0 and 11.`
                );
            }

            if (date < 1) {
                throw new Error(
                    `Invalid date "${date}". Date has to be greater than 0.`
                );
            }

            if (date > 31) {
                throw new Error(
                    `Invalid date "${date}". Date has to be less than 32.`
                );
            }
        }

        const result = this.dayJs(
            [year, month, date],
            undefined,
            undefined,
            true
        )
            .startOf('day')
            .locale(this.locale);

        // If the result isn't valid, the date must have been out of bounds for this month.
        if (
            !result.isValid() &&
            (ngDevMode === undefined || ngDevMode)
        ) {
            throw new Error(
                `Invalid date "${date}" for month with index "${month}".`
            );
        }
        return result;
    }

    today(): dayjs.Dayjs {
        return this.dayJs().locale(this.dateLocale);
    }

    parse(value: any, parseFormat?: string | string[]): dayjs.Dayjs | null {
        if (value && typeof value === 'string') {
            return this.dayJs(value, parseFormat, this.locale, true);
        } else if (value) {
            return this.dayJs(value, undefined, this.locale, true);
        }
        return null;
    }

    format(date: dayjs.Dayjs, displayFormat: string): string {
        if (!this.isValid(date)) {
            throw new Error('DayjsDateAdapter: Cannot format invalid date.');
        }
        return date.locale(this.locale).format(displayFormat);
    }

    addCalendarYears(date: dayjs.Dayjs, years: number): dayjs.Dayjs {
        return date.locale(this.dateLocale).add(years, 'year');
    }

    addCalendarMonths(date: dayjs.Dayjs, months: number): dayjs.Dayjs {
        return date.locale(this.dateLocale).add(months, 'month');
    }

    addCalendarDays(date: dayjs.Dayjs, days: number): dayjs.Dayjs {
        return date.locale(this.dateLocale).add(days, 'day');
    }

    toIso8601(date: dayjs.Dayjs): string {
        return date.locale(this.dateLocale).toISOString();
    }

    /**
     * Attempts to deserialize a value to a valid date object. This is different from parsing in that
     * deserialize should only accept non-ambiguous, locale-independent formats (e.g. a ISO 8601
     * string). The default implementation does not allow any deserialization, it simply checks that
     * the given value is already a valid date object or null. The `<mat-datepicker>` will call this
     * method on all of it's `@Input()` properties that accept dates. It is therefore possible to
     * support passing values from your backend directly to these properties by overriding this method
     * to also deserialize the format used by your backend.
     *
     * @param value The value to be deserialized into a date object.
     * @returns The deserialized date object, either a valid date, null if the value can be
     *     deserialized into a null date (e.g. the empty string), or an invalid date.
     */
    override deserialize(value: any): dayjs.Dayjs | null {
        let date;
        if (value instanceof Date) {
            date = this.dayJs(value);
        } else if (this.isDateInstance(value)) {
            // NOTE: assumes that cloning also sets the correct locale.
            return this.clone(value);
        }
        if (typeof value === 'string') {
            if (!value) {
                return null;
            }
            date = value.includes('T')
                ? this.dayJs(value)
                : this.dayJs(value, undefined, undefined, true);
        }
        if (date && this.isValid(date)) {
            return this.dayJs(date).locale(this.dateLocale);
        }
        return super.deserialize(value);
    }

    isDateInstance(obj: any): boolean {
        return dayjs.isDayjs(obj);
    }

    isValid(date: dayjs.Dayjs): boolean {
        return this.dayJs(date).isValid();
    }

    invalid(): dayjs.Dayjs {
        return this.dayJs(null);
    }

    private dayJs(
        input?: any,
        format?: string | string[],
        locale?: string,
        keepLocalTime?: boolean
    ): dayjs.Dayjs {
        const { useUtc }: DayJsDateAdapterOptions = this.options || {};

        const result =
            input instanceof Date || typeof input === 'number' || !format
                ? dayjs(input, undefined, locale)
                : dayjs(input, format, locale);

        return useUtc ? result.utc(keepLocalTime) : result;
    }

    private initializeParser(dateLocale: string): LocaleData {
        dayjs.extend(utc);
        dayjs.extend(localizedFormat);
        dayjs.extend(customParseFormat);
        dayjs.extend(localeData);
        dayjs.extend(arraySupport);

        return this.setLocale(dateLocale);
    }
}
