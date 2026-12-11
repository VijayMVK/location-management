import { DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose } from '@angular/material/dialog';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { PaxOverviewParamsService } from '../../../../services/pax-overview-params.service';
import { PaxOverviewService } from '../../../../services/pax-overview.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';

@Component({
    selector: 'jhi-rule-visualization-dialog',
    templateUrl: './pax-rule-visualization-dialog.component.html',
    styleUrls: ['../../../../pax-management.scss'],
    standalone: true,
    imports: [MatDialogTitle, CdkScrollable, MatDialogContent, MatDialogActions, MatButton, MatDialogClose, FaIconComponent]
})
export class PaxRuleVisualizationDialogComponent implements OnInit {
    data = inject(MAT_DIALOG_DATA);
    paxOverviewService = inject(PaxOverviewService);
    datePipe = inject(DatePipe);
    paxOverviewParamsService = inject(PaxOverviewParamsService);

    private readonly destroyRef = inject(DestroyRef);
    
    configuration: IPaxOverviewSelection;
    period: IPaxPeriod;
    granularity;
    rule: string;

    constructor() {
        this.configuration = this.data.configuration;
        this.period = this.data.period;
        this.granularity = this.data.granularity;
    }

    ngOnInit() {
        this.getRule();
    }

    getRule(): void {
        const params = {
            subregionId: this.configuration.subregions[0].id,
            countryId: this.configuration.countries[0].id,
            companyId: this.configuration.companies.map(comp => comp.id),
            period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
            isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity)
        };

        this.paxOverviewService.getRule(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.setAggregationRule(resp.body);
        });
    }

    setAggregationRule(body: any): void {
        const nbsp = '&nbsp;';
        const cssClass = 'text-dark';
        const tag = 'span';
        const separator = `<${tag} class="${cssClass}">${nbsp}+${nbsp}</${tag}>`;
        this.rule = body
            .map(row => `${row.airportTerminalDescription}/${row.terminalPassengerType}`)
            .join(separator);
    }

}
