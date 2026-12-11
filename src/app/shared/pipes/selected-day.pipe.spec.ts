import { IWorkingDay } from 'app/shared/models/working-days.model';
import { SelectedDayPipe } from './selected-day.pipe';

describe('SelectedDayPipe', () => {
    let pipe: SelectedDayPipe;
    beforeEach(() => {
        pipe = new SelectedDayPipe();
    });

    it('should return matching day when found', () => {
        const allDays: IWorkingDay[] = [
            { workingDay: 'Monday', open: true, openingHour: '09:00', closingHour: '17:00', nextDay: false },
            { workingDay: 'Tuesday', open: false, openingHour: '', closingHour: '', nextDay: false }
        ];
        const input = { workingDay: 'Monday' } as IWorkingDay;
        const result = pipe.transform(allDays, input);
        expect(result).toEqual(allDays[0]);
    });

    it('should return undefined when no match is found', () => {
        const allDays: IWorkingDay[] = [
            { workingDay: 'Wednesday', open: true, openingHour: '09:00', closingHour: '17:00', nextDay: false }
        ];
        const input = { workingDay: 'Monday' } as IWorkingDay;
        const result = pipe.transform(allDays, input);
        expect(result).toBeUndefined();
    });

    it('should return undefined for empty input array', () => {
        const allDays: IWorkingDay[] = [];
        const input = { workingDay: 'Monday' } as IWorkingDay;
        const result = pipe.transform(allDays, input);
        expect(result).toBeUndefined();
    });

    it('should return undefined if input is null', () => {
        const result = pipe.transform(null as any, { workingDay: 'Monday' });
        expect(result).toBeUndefined();
    });
});
