import { Component, DestroyRef, inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogTitle, MatDialogClose, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { IPaxData, IPaxDataUploadIndicator, IPaxQuarterIndicator } from 'app/shared/models/pax-configuration-selection.model';
import { PAX_DATA_SELECTION, QUARTER_VALIDATION, PAX_UPLOAD_VALIDATION } from 'app/shared/constants/pax-data-upload-indicator-options.constants';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { MatStepper, MatStepperIcon, MatStep } from '@angular/material/stepper';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ICompany } from 'app/shared/models/company.model';
import { IRegion } from 'app/shared/models/region.model'
import { ICountry } from 'app/shared/models/country.model';
import { PaxOverviewParamsService } from '../../../../services/pax-overview-params.service';
import { PaxOverviewService } from '../../../../services/pax-overview.service';
import { SAVE_TOOLTIP, SKIP_TOOLTIP } from 'app/shared/constants/pax-messages.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AlertService } from 'app/core/services/alert.service';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { JhiAlertComponent } from '../../../../../../components/alert/alert.component';
import { PaxDataUploadValidationComponent } from './pax-data-upload-validation/pax-data-upload-validation.component';
import { PaxDataQuaterValidationComponent } from './pax-data-quarter-validation/pax-data-quarter-validation.component';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatTooltip } from '@angular/material/tooltip';

@Component({
    selector: 'jhi-pax-data-upload-indicator-dialog',
    templateUrl: './pax-data-upload-indicator-dialog.component.html',
    styleUrls: ['../../../../pax-management.scss'],
    standalone: true,
    imports: [MatDialogTitle, MatStepper, MatStepperIcon, MatStep, MatDialogClose, CdkScrollable, MatDialogContent, JhiAlertComponent, PaxDataUploadValidationComponent, FormsModule, ReactiveFormsModule, PaxDataQuaterValidationComponent, MatDialogActions, MatButton, FaIconComponent, MatTooltip]
})
export class PaxDataUploadIndicatorDialogComponent implements OnInit {
    data = inject(MAT_DIALOG_DATA);
    private readonly paxOverviewService = inject(PaxOverviewService);
    alertService = inject(AlertService);
    private readonly formBuilder = inject(FormBuilder);
    paxOverviewParamsService = inject(PaxOverviewParamsService);

    @ViewChild('stepper') public paxStepper: MatStepper;

    private readonly destroyRef = inject(DestroyRef);

    public PAX_DATA_SELECTION = PAX_DATA_SELECTION;
    public QUARTER_VALIDATION = QUARTER_VALIDATION;
    public PAX_UPLOAD_VALIDATION = PAX_UPLOAD_VALIDATION;
    SKIP_TOOLTIP = SKIP_TOOLTIP;
    SAVE_TOOLTIP = SAVE_TOOLTIP;


    atLeastOneSuccessfulFile: boolean;
    uploadIndicators: IPaxDataUploadIndicator[] = [];
    updatedIndicators: IPaxQuarterIndicator[] = [];
    selectedIndicator: IPaxDataUploadIndicator;
    formGroup: FormGroup;

    ngOnInit(): void {
        this.initFormControls();
        this.uploadIndicators = this.getUploadIndicators();
        this.selectedIndicator = this.uploadIndicators[0];
    }

    getUploadIndicators(): IPaxDataUploadIndicator[] {
        return [
            {
                label: PAX_DATA_SELECTION.label,
                value: PAX_DATA_SELECTION.value,
                isCompleted: false,
                isVisible: true,
                showBack: false,
                showNext: true
            },
            {
                label: QUARTER_VALIDATION.label,
                value: QUARTER_VALIDATION.value,
                isCompleted: false,
                isVisible: this.paxOverviewParamsService.getIsMonthlyParam(this.data.dataGranularity),
                showSkip: true,
                showBack: true,
                showSave: true,
                showNext: false
            },
            {
                label: PAX_UPLOAD_VALIDATION.label,
                value: PAX_UPLOAD_VALIDATION.value,
                isCompleted: false,
                isVisible: true,
                showBack: true,
                showNext: false
            }
        ];
    }

    private initFormControls(): void {
        this.formGroup = this.formBuilder.group({
            granularity: [this.data.dataGranularity, Validators.required],
            selectedSubregions: [<IRegion>[], Validators.required],
            selectedCountries: [<ICountry>[], Validators.required],
            selectedCompanies: [<ICompany>[], Validators.required],
            startDate: ['', Validators.required],
            endDate: ['', Validators.required]
        })
    }

    onSelectionChange(event: StepperSelectionEvent): void {
        if (event?.selectedStep?.label) {
            this.selectedIndicator = this.uploadIndicators.find(indicator => indicator.label === event.selectedStep.label);
        }
        if (this.uploadIndicators[event?.previouslySelectedIndex]) {
            this.uploadIndicators[event?.previouslySelectedIndex].isCompleted = true;
        }
    }

    updateFormData(formGroup: FormGroup): void {
        this.formGroup = formGroup;
        const granularity: IPaxData = this.formGroup.controls.granularity.value;
        const quarterValidation = this.uploadIndicators.find(indicator => indicator.value === QUARTER_VALIDATION.value);
        quarterValidation.isVisible = this.paxOverviewParamsService.getIsMonthlyParam(granularity);
    }

    updateIndicator(updatedIndicators: IPaxQuarterIndicator[]): void {
        // Use JSON methods for deep cloning simple, serializable objects.
        // This is fast and avoids additional dependencies
        this.updatedIndicators = structuredClone(updatedIndicators);
    }

    save(): void {
        for (const indicator of this.updatedIndicators) {
            delete indicator.indicators;
            delete indicator.period;
            delete indicator.tooltip;
        }

        this.paxOverviewService.savePaxUploadIndicators(this.updatedIndicators)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (response) => {
                    this.updatedIndicators = [];
                    this.paxStepper.next();
                    const successMessage = `PAX upload indicator was successfully 'saved'`;
                    this.alertService.success(successMessage, null, null);
                },
                error: (error) => {
                    this.alertService.error(error?.message, null, null);
                }
            });
    }

}
