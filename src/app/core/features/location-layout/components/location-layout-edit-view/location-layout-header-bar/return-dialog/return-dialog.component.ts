import { Component, DestroyRef, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogTitle, MatDialogClose, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { LAYOUT_STATUS } from 'app/core/features/location-layout/constants/location-layout-general.constants';
import { AlertService } from 'app/core/services/alert.service';
import { LocationLayoutEditViewDataService } from '../../location-layout-edit-view-data.service';
import { LocationLayoutOverviewService } from 'app/core/features/location-layout/components/location-layout-overview/location-layout-overview.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { UpdateStatusParams } from 'app/core/features/location-layout/constants/UpdateStatusParams';

@Component({
    selector: 'jhi-return-dialog',
    templateUrl: './return-dialog.component.html',
    styleUrls: ['../../../../location-layout.scss'],
    standalone: true,
    imports: [MatDialogTitle, MatDialogClose, CdkScrollable, MatDialogContent, MatFormField, MatLabel, MatInput, FormsModule, MatDialogActions, MatButton]
})
export class ReturnDialogComponent {
    private readonly alertService = inject(AlertService);
    data = inject<ILayoutVersion>(MAT_DIALOG_DATA);
    private readonly dialogRef = inject<MatDialogRef<ReturnDialogComponent>>(MatDialogRef);
    private readonly locationLayoutEditViewDataService = inject(LocationLayoutEditViewDataService);
    private readonly locationLayoutOverviewService = inject(LocationLayoutOverviewService);

    layout: ILayoutVersion;
    maxLength = 100;
    returnReason: string;
    private readonly destroyRef = inject(DestroyRef);

    constructor() {
        this.layout = this.data;
    }

    returnLayout(): void {
        const params: UpdateStatusParams = {
            newStatus: LAYOUT_STATUS.NOT_APPROVED,
            layoutIds: [this.layout.id],
            reason: this.returnReason
        };

        this.locationLayoutOverviewService.updateStatus(params)
        .pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: (resp) => {
                this.onSuccess();
                this.locationLayoutEditViewDataService.setVersionsTreeRefresh();
                this.dialogRef.close();
            },
            error: (err) => {
                this.onError();
            }
        });        
    }

    onSuccess(): void {
        const successMessage = 'Layout has been successfully returned!';
        this.alertService.success(successMessage, null, null);
    }

    onError(): void {
        const errorMessage = 'Layout could not be returned.';
        this.alertService.error(errorMessage, null, null);
    }
}
