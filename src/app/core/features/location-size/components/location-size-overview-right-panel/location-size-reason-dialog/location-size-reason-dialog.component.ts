import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogTitle, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {REASON_RGB_VALUE} from 'app/shared/constants/right-panel-reasons.constants';
import {
  IDataAccuracyParam,
  ILocationSizeReasonData,
  ILocationSqmInfo
} from 'app/shared/models/location-sqm-info.model';
import {DATA_ACCURACY_STATUS} from 'app/shared/constants/location-size-data-accuracy-status.constants';
import {  LocationSizeOverviewService
} from 'app/core/features/location-size/services/location-size-overview.service';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { MatFormField, MatLabel, MatSuffix, MatError } from '@angular/material/form-field';
import { NgStyle, NgClass, DatePipe } from '@angular/common';
import { MatInput } from '@angular/material/input';
import { MatAutocompleteTrigger, MatAutocomplete } from '@angular/material/autocomplete';
import { MatOption } from '@angular/material/core';
import { MatIconButton, MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatDatepickerInput, MatDatepickerToggle, MatDatepicker } from '@angular/material/datepicker';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle } from '@angular/material/expansion';
import { LocationSizeStatusIndicatorComponent } from '../location-size-status-indicator/location-size-status-indicator.component';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatTooltip } from '@angular/material/tooltip';

@Component({
    selector: 'jhi-location-size-reason-dialog',
    templateUrl: './location-size-reason-dialog.component.html',
    styleUrls: ['./../../../location-size.scss'],
    standalone: true,
    imports: [MatDialogTitle, CdkScrollable, MatDialogContent, FormsModule, ReactiveFormsModule, MatFormField, MatLabel, NgStyle, MatInput, MatAutocompleteTrigger, MatAutocomplete, MatOption, MatIconButton, MatSuffix, MatIcon, MatError, NgClass, MatDatepickerInput, MatDatepickerToggle, MatDatepicker, MatButton, MatCheckbox, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle, LocationSizeStatusIndicatorComponent, FaIconComponent, MatTooltip, MatDialogActions, DatePipe]
})
export class LocationSizeReasonDialogComponent implements OnInit {
    private readonly dialogRef = inject<MatDialogRef<LocationSizeReasonDialogComponent>>(MatDialogRef);
    private readonly locationSizeOverviewService = inject(LocationSizeOverviewService);
    data = inject<ILocationSqmInfo>(MAT_DIALOG_DATA);
    private readonly fb = inject(FormBuilder);

    private readonly destroyRef = inject(DestroyRef);
    
    REASON_RGB_VALUE = REASON_RGB_VALUE;
    DATA_ACCURACY_STATUS = DATA_ACCURACY_STATUS;
    dataAccuracyStatus: string = '';
    reasonsOptions: string[];
    reasonForm: FormGroup;

    getChangeReasons(event: KeyboardEvent | FocusEvent): void {
        const target = (event.target as HTMLInputElement);
        const params = {query: target ? target?.value : ''};
        this.locationSizeOverviewService.getChangeReasons(params)?.subscribe(resp => {
            this.reasonsOptions = resp?.body ?? [];
        });
    }

    ngOnInit() {
        this.createForm();
        this.getDataAccuracyStatus();
    }

    onAutocompleteBlur(): void {
        const value = this.reasonForm.get('reason').value;
        if (!this.reasonsOptions?.includes(value)) {
            this.reasonForm.get('reason').reset();
        }
    }

    createForm(): void {
        this.reasonForm = this.fb.group({
            reason: [null, Validators.required],
            effectiveDate: [null, Validators.required],
            locationSizeConfirmed: [false, Validators.requiredTrue]
        });
    }

    getDataAccuracyStatus(): void {
        const parameter: IDataAccuracyParam = {
            totalLocationSize: this.data?.totalSqm || 0,
            totalOperationalSpace: this.data?.location?.locationOperationalSize?.totalOperationalSpace || 0,
            unmappedSpace: this.data?.unmappedSpace || 0,
            unmappedSpaceReason: this.data?.unmappedSpaceReason || ''
        };
        this.locationSizeOverviewService.getDataAccuracyStatus(parameter)
            .pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
                this.dataAccuracyStatus = resp?.dataAccuracyStatus
            });
    }

    setRecommendedDate() {
        const effectiveMonth = new Date(this.data?.location?.locationOperationalSize?.effectiveMonth);
        const effectiveDate = new Date(this.data?.effectiveDate);
        const maxValue = effectiveDate.getTime() > effectiveMonth.getTime() ? effectiveDate : effectiveMonth;
        this.reasonForm?.controls?.effectiveDate?.setValue(maxValue);
    }

    clear(field: string, event: Event): void {
        this.reasonForm?.controls?.[field]?.reset();
        event?.stopPropagation();
    }

    close(reason?: ILocationSizeReasonData): void {
        if (reason) {
            reason.dataValidation = this.dataAccuracyStatus;
        }
        this.dialogRef.close(reason);
    }
}
