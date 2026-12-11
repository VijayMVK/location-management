import { Injectable } from '@angular/core';
import { IOrganicGrowthPeriod } from 'app/core/features/organic-growth/models/organic-growth.model';
import { GenericDataService } from 'app/shared/services/generic-data-service';
import { Observable, Subject } from 'rxjs';

@Injectable()
export class OrganicGrowthOverviewDataService extends GenericDataService {
    private readonly currentPeriod: Subject<IOrganicGrowthPeriod> = new Subject();
    private readonly refreshPeriod: Subject<number> = new Subject();
    private readonly currentFilterType: Subject<number> = new Subject();

    getCurrentPeriod(): Observable<IOrganicGrowthPeriod> {
        return this.currentPeriod.asObservable();
    }

    setCurrentPeriod(currentPeriod: IOrganicGrowthPeriod): void {
        this.currentPeriod.next(currentPeriod);
    }

    getRefreshedPeriod(): Observable<number> {
        return this.refreshPeriod.asObservable();
    }

    setRefreshedPeriod(periodId: number): void {
        this.refreshPeriod.next(periodId);
    }

    getCurrentFilterType(): Observable<number> {
        return this.currentFilterType.asObservable();
    }

    setCurrentFilterType(currentFilterType: number): void {
        this.currentFilterType.next(currentFilterType);
    }

}