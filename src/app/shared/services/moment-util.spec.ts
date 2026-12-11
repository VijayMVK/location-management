import dayjs from 'dayjs/esm';
import { moment } from './moment-util';
import { DATE_TIME_FORMAT } from 'app/shared/constants/input.constants';

const mockYear = 2030;
const mockMonth = 10;
const mockDay = 13;
const mockStringDate = `${mockYear}-${mockMonth}-${mockDay}`;

describe('moment-util', () => {
    it('should have moment function', () => {
        expect(moment('13-10-2030', 'DD-MM-YYYY', true).isValid()).toBe(true);
        expect(moment(mockStringDate)).toEqual(dayjs(mockStringDate));

        expect(moment(mockStringDate, DATE_TIME_FORMAT, false).valueOf()).toBe(
            dayjs(mockStringDate, DATE_TIME_FORMAT, false).valueOf()
         );
        expect(moment(mockStringDate, DATE_TIME_FORMAT, 'es', false).valueOf()).toBe(
            dayjs(mockStringDate, DATE_TIME_FORMAT, 'es', false).valueOf()
        );
    });

    it('should have a year function', () => {
        expect(moment().year).toBeDefined();
        expect(moment(mockStringDate).year()).toBe(mockYear);
        expect(moment().year()).toBe(new Date().getFullYear());
    });

    it('should format to locale', () => {
        require('dayjs/esm/locale/es');
        expect(moment(mockStringDate).locale('es').format('dddd, DD/MM/YYYY')).toBe('domingo, 13/10/2030');
    });

    it('should have isMoment method', () => {
        expect(moment.isMoment).toBeDefined();
        expect(moment.isMoment(moment(mockStringDate))).toBe(true);
        expect(moment.isMoment(dayjs(mockStringDate))).toBe(true);
    });

    it('should have endOf method', () => {
        expect(moment(mockStringDate).endOf('day')).toEqual(dayjs(mockStringDate).endOf('day'));
    });

    it('should have isAfter & isBefore methods', () => {
        expect(moment('2030-07-03').isAfter('2030-07-02')).toBe(true);
        expect(moment('2030-07-03').isAfter('2030-07-04')).toBe(false);
        expect(moment('2030-07-03').isBefore('2030-07-04')).toBe(true);
        expect(moment('2030-07-03').isBefore('2030-07-02')).toBe(false);
    });
});
