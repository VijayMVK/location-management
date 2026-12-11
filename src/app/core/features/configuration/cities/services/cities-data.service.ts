import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';
import { GenericDataService } from 'app/shared/services/generic-data-service';
@Injectable()
export class CitiesDataService extends GenericDataService {
    private readonly gridRefresh: Subject<boolean> = new Subject();

    getGridRefresh(): Observable<boolean> {
        return this.gridRefresh.asObservable();
    }

    setGridRefresh(refresh: boolean): void {
        this.gridRefresh.next(refresh);
    }
}