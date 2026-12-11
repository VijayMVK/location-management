import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogTitle, MatDialogClose, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { IOrganicGrowthGeneralInfo } from 'app/shared/models/organic-growth-general-info.model';
import { OrganicGrowthOverviewService } from '../../services/organic-growth-overview.service';
import { IOrganicGrowthReviewData, IOrganicGrowthSalesVariation } from 'app/core/features/organic-growth/models/organic-growth.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BehaviorSubject } from 'rxjs';
import { PeriodPipe } from 'app/core/features/organic-growth/pipes/organic-growth-period.pipe';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { TableModule } from 'primeng/table';
import { PrimeTemplate } from 'primeng/api';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { AsyncPipe } from '@angular/common';

@Component({
    selector: 'jhi-organic-growth-review',
    templateUrl: './organic-growth-review-dialog.component.html',
    styleUrls: ['../../organic-growth.scss'],
    standalone: true,
    imports: [MatDialogTitle, MatDialogClose, CdkScrollable, MatDialogContent, TableModule, PrimeTemplate, MatDialogActions, MatButton, FaIconComponent, AsyncPipe],
    providers: [PeriodPipe]
})
export class OrganicGrowthReviewDialogComponent implements OnInit {
    private readonly periodPipe = inject(PeriodPipe);
    private readonly organicGrowthOverviewService = inject(OrganicGrowthOverviewService);
    data = inject<IOrganicGrowthGeneralInfo>(MAT_DIALOG_DATA);

    reviewData: IOrganicGrowthReviewData[] = [];
    loading$ = new BehaviorSubject<boolean>(false);

    private readonly destroyRef = inject(DestroyRef);

    ngOnInit() {
        if (this.data?.id) {
            this.getReviewDetails();
        }
    }

    private getReviewDetails(): void {
        queueMicrotask(() => this.loading$.next(true));
        this.organicGrowthOverviewService
            .getSalesVariationDetails(this.data.id)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
                {
                    next: salesVariation => {
                        this.setReviewData(salesVariation);
                        this.loading$.next(false);
                    },
                    error: () => {this.loading$.next(false);}
                }
            );
    }

    setReviewData(salesVariation: IOrganicGrowthSalesVariation): void {
        if (salesVariation?.period) {
            this.reviewData = [
                {
                    // Transform current period 202406 as June, 2024
                    month: this.periodPipe.transform(salesVariation.period),
                    sale: salesVariation.cmSales,
                    variation: 'N/A',
                    currency: salesVariation.cmCurrency
                },
                {
                    // Transform last month period 202405 (202406 - 1 = 202405) as May, 2024
                    month: this.periodPipe.transform(salesVariation.period - 1),
                    sale: salesVariation.pmSales,
                    variation: salesVariation.pmVariation,
                    currency: salesVariation.pmCurrency
                },
                {
                    // Transform last year same month period 202306 (202406 - 100 = 202306) as June, 2023
                    month: this.periodPipe.transform(salesVariation.period - 100),
                    sale: salesVariation.lySales,
                    variation: salesVariation.lyVariation,
                    currency: salesVariation.lyCurrency
                }
            ];
        }
    }
}
