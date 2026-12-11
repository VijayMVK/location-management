import { Pipe, PipeTransform } from '@angular/core';
import { ReportStatus } from 'app/core/features/self-service-reporting/enums/report-status.enum';

@Pipe({
    name: 'reportStatusClass',
    pure: true,
    standalone: true
})
export class ReportStatusClassPipe implements PipeTransform {
    transform(status: ReportStatus | string): string {
        switch (status) {
            case ReportStatus.PROCESSED:
                return 'active';
            case ReportStatus.FAILURE:
                return 'inactive';
            default:
                return 'processing';
        }
    }
}
