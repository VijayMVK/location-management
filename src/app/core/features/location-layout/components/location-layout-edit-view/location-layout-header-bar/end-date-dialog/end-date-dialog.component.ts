import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogTitle, MatDialogClose, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { AlertService } from 'app/core/services/alert.service';
import { moment } from 'app/shared/services/moment-util';
import { LocationLayoutEditViewService } from '../../location-layout-edit-view.service';
import { LocationLayoutEditViewDataService } from '../../location-layout-edit-view-data.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { LAYOUT_CAROUSEL_ITEMS } from 'app/core/features/location-layout/constants/layout-carousel-items.constants';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { FormsModule } from '@angular/forms';
import { MatFormField, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatDatepickerInput, MatDatepickerToggle, MatDatepicker } from '@angular/material/datepicker';
import { MatIconButton, MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';

@Component({
    selector: 'jhi-end-date-dialog',
    templateUrl: './end-date-dialog.component.html',
    styleUrls: ['../../../../location-layout.scss'],
    standalone: true,
    imports: [MatDialogTitle, MatDialogClose, CdkScrollable, MatDialogContent, FormsModule, MatFormField, MatInput, MatDatepickerInput, MatDatepickerToggle, MatSuffix, MatIconButton, MatIcon, MatDatepicker, MatDialogActions, MatButton]
})
export class EndDateDialogComponent implements OnInit {
    private readonly locationLayoutEditViewDataService = inject(LocationLayoutEditViewDataService);
    private readonly locationLayoutEditViewService = inject(LocationLayoutEditViewService);
    private readonly dialogRef = inject<MatDialogRef<EndDateDialogComponent>>(MatDialogRef);
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    data = inject(MAT_DIALOG_DATA);
    private readonly alertService = inject(AlertService);

    endDate;
    minDate = new Date();
    private readonly destroyRef = inject(DestroyRef);

    ngOnInit() {
        if (this.data?.layout?.startDate) {
            const dates = [this.minDate, new Date(this.data.layout.startDate)];
            this.minDate = new Date(Math.max(...dates.map(date => date.getTime())));
        }
        const minDate = moment(this.minDate).add(1, 'days');
        this.minDate = new Date(minDate.year(), minDate.month(), minDate.date());
    }

    save(): void {
        const layout: ILayoutVersion = this.data.layout;
        layout.endDate = moment(this.endDate).toDate();
        const params = {
            locationId: this.data.locationDetails.id
        };
        this.parsingInProgressService.openParsingInProgressDialog(LAYOUT_CAROUSEL_ITEMS);
        this.locationLayoutEditViewService.saveLocationLayout(layout, params)
            .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
                next: () => {
                    this.onSuccess();
                    this.locationLayoutEditViewDataService.setVersionsTreeRefresh();
                    this.parsingInProgressService.closeParsingInProgressDialog();
                    this.dialogRef.close();
                },
                error: (err: HttpErrorResponse) => {
                    this.parsingInProgressService.closeParsingInProgressDialog();
                    if (err?.error?.message) {
                        this.onError(err.error.message);
                    }
                }
            });
    }

    onSuccess(): void {
        const successMessage = `Layout ${this.data.layout.versionName} end date was successfully updated!`;
        this.alertService.success(successMessage, null, null);
    }

    onError(message?: string): void {
        const errorMessage = message || `Layout ${this.data.layout.versionName} end date was not successfully updated!`;
        this.alertService.error(errorMessage, null, null);
    }
}
