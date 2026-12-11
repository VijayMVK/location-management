import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, ViewChild } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogTitle, MatDialogClose, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { AlertService } from 'app/core/services/alert.service';
import { LocationLayoutOverviewService } from '../../location-layout-overview.service';
import { NgModel, FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { LAYOUT_CAROUSEL_ITEMS } from 'app/core/features/location-layout/constants/layout-carousel-items.constants';
import { JhiAlertComponent } from '../../../../../../components/alert/alert.component';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { MatFormField, MatError } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatButton } from '@angular/material/button';

@Component({
    selector: 'jhi-share-layout-dialog',
    templateUrl: './share-layout-dialog.component.html',
    styleUrls: ['../../../../location-layout.scss'],
    standalone: true,
    imports: [MatDialogTitle, MatDialogClose, JhiAlertComponent, CdkScrollable, MatDialogContent, FormsModule, MatFormField, MatInput, MatError, MatDialogActions, MatButton]
})
export class ShareLayoutDialogComponent {
    private readonly locationLayoutOverviewService = inject(LocationLayoutOverviewService);
    private readonly dialogRef = inject<MatDialogRef<ShareLayoutDialogComponent>>(MatDialogRef);
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    data = inject(MAT_DIALOG_DATA);
    private readonly alertService = inject(AlertService);

    @ViewChild('emailInput') emailInput: NgModel;
    email: string;
    private readonly destroyRef = inject(DestroyRef);

    save(): void {
        const params = {
            ...this.data,
            email: this.email
        };
        this.parsingInProgressService.openParsingInProgressDialog(LAYOUT_CAROUSEL_ITEMS);
        this.locationLayoutOverviewService.shareLayouts(params)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: () => {
                this.parsingInProgressService.closeParsingInProgressDialog();
                this.onSuccess();
                this.dialogRef.close();
            },
            error: (err: HttpErrorResponse) => {
                this.parsingInProgressService.closeParsingInProgressDialog();
                this.onError(err);
            }
        });        
    }

    onSuccess(): void {
        const successMessage = `${this.data?.isPackageLevel ? 'Layout' : 'File'} was shared successfully!`;
        this.alertService.success(successMessage, null, null);
    }

    onError(error: HttpErrorResponse): void {
        const errorMessage =
            this.findErrorMessage(error) || `${this.data?.isPackageLevel ? 'Layout' : 'File'} was not shared successfully!`;
        this.alertService.error(errorMessage, null, null);
    }

    private findErrorMessage(obj: any): string | null {
        if (obj?.error?.message) {
            return obj.error.message;
        }
        for (const key in obj) {
            if (obj.hasOwnProperty(key) && typeof obj[key] === 'object') {
                const message = this.findErrorMessage(obj[key]);
                if (message) {
                    return message;
                }
            }
        }
        return null;
    }
}
