import { Component } from '@angular/core';
import { DownloadableTableComponent } from './downloadable-table/downloadable-table.component';

@Component({
    selector: 'jhi-downloadable-reports',
    templateUrl: './downloadable-reports.component.html',
    styleUrls: ['../../self-service-reporting.scss'],
    standalone: true,
    imports: [DownloadableTableComponent]
})
export class DownloadableReportsComponent {
    constructor() { }
}
