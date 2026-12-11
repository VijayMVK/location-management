import { Pipe, PipeTransform } from '@angular/core';
import { ReportConfigurationComponent } from 'app/core/features/self-service-reporting/components/reporting/report-panel/report-configuration/report-configuration.component';

@Pipe({
    name: 'ssrCalendarBoundary',
    pure: false,
    standalone: true
})
export class SSRCalendarBoundaryPipe implements PipeTransform {
    transform(boundary: string, context: ReportConfigurationComponent) {
        switch (boundary) {
            case 'startDate':
                return context?.getFieldValue('startDate');
            case 'endDate':
                return context?.getFieldValue('endDate');
            case 'currentDate':
                return context?.currentDate;
            case 'ogMaxDate':
                return context?.ogMaxDate;
            case 'ogMinDate':
                return context?.ogMinDate;
            case 'ogFromMaxDate':
                return context?.getOgFromMaxDate();
            default:
                return null;
        }
    }
}
