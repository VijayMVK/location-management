import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'formatTime12',
    standalone: true
})
export class FormatTime12Pipe implements PipeTransform {
    transform(time: string): string {
        if (!time) return time;
        const [rawHour, rawMin] = time.split(':');
        let hour = Number.parseInt(rawHour, 10);
        const min = rawMin?.padStart(2, '0');
        const part = hour >= 12 ? 'PM' : 'AM';
        if (hour === 0) {
            hour = 12;
        } else if (hour > 12) {
            hour = hour - 12;
        }
        const hourStr = hour?.toString()?.padStart(2, '0');
        return `${hourStr}:${min} ${part}`;
    }
}
