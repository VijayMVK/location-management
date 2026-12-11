import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { UnitsOfMeasureBroadcastService } from './units-of-measure-broadcast.service';
import { UnitsOfMeasureService } from './units-of-measure.service';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { IUnitOfMeasure } from 'app/shared/models/unit-of-measure.model';
import { UNITS_OF_MEASURE } from 'app/shared/constants/units-of-measure.constants';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatSelect, MatSelectTrigger } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { MatOption } from '@angular/material/core';

@Component({
    selector: 'jhi-units-of-measure',
    templateUrl: './units-of-measure.component.html',
    styleUrls: ['../../../location-management.scss'],
    standalone: true,
    imports: [MatFormField, MatLabel, MatSelect, FormsModule, MatSelectTrigger, MatOption]
})
export class UnitOfMeasureComponent implements OnInit, OnDestroy {
    private readonly unitsOfMeasureBroadcastService = inject(UnitsOfMeasureBroadcastService);
    private readonly unitsOfMeasureService = inject(UnitsOfMeasureService);

    forbidUnitOfMeasureChange: boolean;
    UNITS_OF_MEASURE = UNITS_OF_MEASURE;
    selectedValue: IUnitOfMeasure;
    unsubscribe$ = new Subject<void>();

    ngOnInit() {
        this.getUnitOfMeasure();
        this.listenToForbidUniOfMeasureChanges();
    }

    private getUnitOfMeasure(): void {
        this.unitsOfMeasureService.getUnitOfMeasure().subscribe(resp => {
            this.selectedValue = UNITS_OF_MEASURE.find(unit => unit.value === resp.body);
        });
    }

    listenToForbidUniOfMeasureChanges(): void {
        this.unitsOfMeasureBroadcastService
            .onForbidUnitOfMeasureChange()
            .pipe(takeUntil(this.unsubscribe$))
            .subscribe(resp => {
                this.forbidUnitOfMeasureChange = resp;
            });
    }

    onSelectionChange(): void {
        const params = {
            uom: this.selectedValue.value
        };

        this.unitsOfMeasureService.saveUnitOfMeasure(params).subscribe(() => {
            this.unitsOfMeasureBroadcastService.emitUnitOfMeasureChanged();
        });
    }

    ngOnDestroy(): void {
        this.unsubscribe$.next();
        this.unsubscribe$.complete();
    }
}
