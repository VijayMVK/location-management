import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { GenericDataService } from 'app/shared/services/generic-data-service';

@Injectable()
export class LocationSizeOverviewDataService extends GenericDataService {
    private readonly exportDataSubject: Subject<{ exportParams: any; gridHasRows: boolean }> = new Subject();
    private readonly selectedPeriod: Subject<Date> = new Subject();
    private readonly kpisRefresh: Subject<void> = new Subject();
    private readonly closeRightPanel: Subject<void> = new Subject();

    getExportDataSubject(): Observable<any> {
        return this.exportDataSubject.asObservable();
    }

    setExportDataSubject(tableData: any): void {
        this.exportDataSubject.next(tableData);
    }

    getSelectedPeriod(): Observable<Date> {
        return this.selectedPeriod.asObservable();
    }

    setSelectedPeriod(selectedPeriod: Date): void {
        this.selectedPeriod.next(selectedPeriod);
    }

    getKpisRefresh(): Observable<void> {
        return this.kpisRefresh.asObservable();
    }

    setKpisRefresh(): void {
        this.kpisRefresh.next();
    }

    getCloseRightPanel(): Observable<void> {
        return this.closeRightPanel.asObservable();
    }

    setCloseRightPanel(): void {
        this.closeRightPanel.next();
    }
}
