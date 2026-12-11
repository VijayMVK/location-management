import { EventEmitter, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class UnitsOfMeasureBroadcastService {
    private readonly unitOfMeasureChanged: EventEmitter<void> = new EventEmitter();
    private readonly forbidUnitOfMeasureChange: EventEmitter<boolean> = new EventEmitter();

    constructor() {}

    public onUnitOfMeasureChanged(): Observable<void> {
        return this.unitOfMeasureChanged.asObservable();
    }

    public emitUnitOfMeasureChanged(): void {
        this.unitOfMeasureChanged.next();
    }

    public onForbidUnitOfMeasureChange(): Observable<boolean> {
        return this.forbidUnitOfMeasureChange.asObservable();
    }

    public emitForbidUnitOfMeasureChange(forbidden: boolean): void {
        this.forbidUnitOfMeasureChange.next(forbidden);
    }
}
