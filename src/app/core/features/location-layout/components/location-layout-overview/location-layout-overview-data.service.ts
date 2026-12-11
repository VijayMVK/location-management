import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { GenericDataService } from 'app/shared/services/generic-data-service';

@Injectable()
export class LocationLayoutOverviewDataService extends GenericDataService {
    private readonly tableParamsSubject: Subject<any> = new Subject();

    getTableParamsSubject(): Observable<any> {
        return this.tableParamsSubject.asObservable();
    }

    setTableParamsSubject(tableParams: any): void {
        this.tableParamsSubject.next(tableParams);
    }
}
