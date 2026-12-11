import { Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { PaxOverviewService } from '../../../../../services/pax-overview.service';
import { BehaviorSubject } from 'rxjs';
import { FormGroup, FormsModule } from '@angular/forms';
import { IPaxData, IPaxQuarterIndicator, IPaxUploadIndicatorParameter } from 'app/shared/models/pax-configuration-selection.model';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { CONFIRMATION_OPTIONS } from 'app/shared/constants/binary-options.constants';
import { PAX_QUARTER_VALIDATION_NO_TOOLTIP, PAX_QUARTER_VALIDATION_TITLE, PAX_QUARTER_VALIDATION_TOOLTIP } from 'app/shared/constants/pax-data-upload-indicator-options.constants';
import { PaxPermissionsService } from 'app/core/features/pax/services/pax-permissions.service';
import { MONTH_NAMES_LONG } from 'app/shared/constants/calendar-data.constants';
import { _uniqBy } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatCard, MatCardHeader, MatCardTitle } from '@angular/material/card';
import { MatTooltip } from '@angular/material/tooltip';
import { TableModule } from 'primeng/table';
import { PrimeTemplate } from 'primeng/api';
import { SelectButtonModule } from 'primeng/selectbutton';
import { AsyncPipe } from '@angular/common';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';

@Component({
    selector: 'jhi-pax-data-quarter-validation',
    templateUrl: 'pax-data-quarter-validation.component.html',
    styleUrls: ['../../../../../pax-management.scss'],
    standalone: true,
    imports: [MatCard, MatCardHeader, MatCardTitle, MatTooltip, TableModule, PrimeTemplate, SelectButtonModule, FormsModule, AsyncPipe]
})
export class PaxDataQuaterValidationComponent implements OnInit {
    private readonly paxOverviewService = inject(PaxOverviewService);
    private readonly paxPermissionsService = inject(PaxPermissionsService);

    private readonly destroyRef = inject(DestroyRef);
    
    @Input() formGroup: FormGroup;
    @Input() public data: { configuration: IPaxOverviewSelection; paxDataType: IPaxData; dataGranularity: IPaxData };
    @Output() indicatorUpdated: EventEmitter<IPaxQuarterIndicator[]> = new EventEmitter();
    title = PAX_QUARTER_VALIDATION_TITLE;
    tooltip = PAX_QUARTER_VALIDATION_TOOLTIP;
    updatedIndicators: IPaxQuarterIndicator[] = [];
    companies: IPaxQuarterIndicator[] = [];
    periods: IPaxQuarterIndicator[] = [];
    paxIndicators: IPaxQuarterIndicator[] = [];
    isPaxSupervisor = false;
    loading$ = new BehaviorSubject<boolean>(false);

    ngOnInit(): void {
        this.isPaxSupervisor = this.paxPermissionsService.getMostPermissiveRoleAvailable()?.value === USER_ROLE_TYPES.PAX_SUPERVISOR;
        this.indicatorUpdated.emit(this.updatedIndicators);
        this.getPaxUploadIndicators();
    }

    get paxFormControl() {
        return this.formGroup.controls;
    }

    getPaxIndicator(period: IPaxQuarterIndicator, company: IPaxQuarterIndicator): IPaxQuarterIndicator {
        return this.paxIndicators.find(paxIndicator => paxIndicator?.month === period?.month && paxIndicator?.company?.id === company?.company?.id);
    }

    onIndicatorChange(period: IPaxQuarterIndicator, company: IPaxQuarterIndicator) {
        const index = this.updatedIndicators.findIndex(paxIndicator => paxIndicator?.month === period?.month && paxIndicator?.company?.id === company?.company?.id);
        if (index === -1) {
            this.updatedIndicators.push(this.getPaxIndicator(period, company));
        } else {
            this.updatedIndicators.splice(index, 1);
        }
        this.indicatorUpdated.emit(this.updatedIndicators);
    }

    getPaxUploadIndicators(): void {
        const parameter: IPaxUploadIndicatorParameter = {
            type: this.data.paxDataType.value,
            companyIds: this.formGroup.controls.selectedCompanies.value.map(comp => comp.id)
        }
        this.paxOverviewService.getPaxUploadIndicators(parameter).pipe(takeUntilDestroyed(this.destroyRef)).subscribe((response: IPaxQuarterIndicator[]) => {
            this.paxIndicators = response;
            this.mapAdditionalData();
        });
    }

    private mapAdditionalData(): void {
        queueMicrotask(() => this.loading$.next(true));
        for (const paxIndicator of this.paxIndicators) {
            const disable = !this.isPaxSupervisor && paxIndicator.indicator;
            paxIndicator.period = MONTH_NAMES_LONG[paxIndicator.month - 1];
            paxIndicator.tooltip = disable ? PAX_QUARTER_VALIDATION_NO_TOOLTIP : null;
            paxIndicator.indicators = [
                { id: 1, label: CONFIRMATION_OPTIONS.YES, value: true, disable: false },
                { id: 2, label: CONFIRMATION_OPTIONS.NO, value: false, disable: disable }
            ];
        };
        this.companies = _uniqBy(this.paxIndicators, 'company.id').filter(paxIndicator => !!paxIndicator?.company?.id);
        this.periods = _uniqBy(this.paxIndicators, 'month');
        queueMicrotask(() => this.loading$.next(false));
    }
}
