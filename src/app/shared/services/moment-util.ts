import dayjs from 'dayjs/esm';
import isBetween from 'dayjs/esm/plugin/isBetween';
import isoWeek from 'dayjs/esm/plugin/isoWeek';
import localizedFormat from 'dayjs/esm/plugin/localizedFormat';
import customParseFormat from 'dayjs/esm/plugin/customParseFormat';

dayjs.extend(isBetween);
dayjs.extend(isoWeek);
dayjs.extend(localizedFormat);
dayjs.extend(customParseFormat);

export type Moment = dayjs.Dayjs;

export function moment(input?: dayjs.ConfigType, format?: dayjs.OptionType, strict?: boolean): dayjs.Dayjs;

export function moment(input?: dayjs.ConfigType, format?: dayjs.OptionType, language?: string, strict?: boolean): dayjs.Dayjs;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function moment(...args: any[]): dayjs.Dayjs {
    if (!args?.length) {
        return dayjs();
    }
    return dayjs(...args);
}

moment.isMoment = dayjs.isDayjs;
