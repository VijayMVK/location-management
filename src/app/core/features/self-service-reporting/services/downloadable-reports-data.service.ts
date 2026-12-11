import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

@Injectable()
export class DownloadableReportsDataService {
    private readonly currentSearch: Subject<string> = new Subject();
    private readonly tableData: Subject<{ exportParams: any }> = new Subject();
    private readonly downloadData: Subject<string> = new Subject();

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

    getDownloadData(): Observable<string> {
        return this.downloadData.asObservable();
    }

    setDownloadData(tableData: string): void {
        this.downloadData.next(tableData);
    }
}
