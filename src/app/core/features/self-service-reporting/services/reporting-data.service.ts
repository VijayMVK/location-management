import { Injectable } from '@angular/core';
import { IReportingRow } from 'app/core/features/self-service-reporting/models/reporting-table-row.model';
import { Subject, Observable } from 'rxjs';

@Injectable()
export class ReportingDataService {
    private readonly currentSearch: Subject<string> = new Subject();
    private readonly tableData: Subject<{ exportParams: any }> = new Subject();
    private readonly downloadData: Subject<IReportingRow> = new Subject();

    constructor() {}

    getCurrentSearch(): Observable<string> {
        return this.currentSearch.asObservable();
    }

    setCurrentSearch(currentSearch: string): void {
        this.currentSearch.next(currentSearch);
    }

    getTableData(): Observable<any> {
        return this.tableData.asObservable();
    }

    setTableData(tableData: any): void {
        this.tableData.next(tableData);
    }

    getDownloadData(): Observable<IReportingRow> {
        return this.downloadData.asObservable();
    }

    setDownloadData(tableData: IReportingRow): void {
        this.downloadData.next(tableData);
    }
}
