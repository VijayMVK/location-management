import { Injectable, signal } from '@angular/core';
import { GenericDataService } from 'app/shared/services/generic-data-service';

@Injectable()
export class UserGuideDataService extends GenericDataService {
    private readonly _tableRefreshSignal = signal<number>(0);
    readonly tableRefreshSignal = this._tableRefreshSignal.asReadonly();
    refreshTable(): void {
        this._tableRefreshSignal.update(value => value + 1);
    }
}
