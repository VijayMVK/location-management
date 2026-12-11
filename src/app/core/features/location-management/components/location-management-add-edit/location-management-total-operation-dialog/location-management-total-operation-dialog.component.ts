import { AfterViewInit, Component, ElementRef, ViewChild, inject } from '@angular/core';
import { FormControl, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose } from '@angular/material/dialog';
import { ITotalOperationDialog, ITotalOperationDialogClosePayload } from 'app/shared/models/shop-size.model';
import { LocationFormService } from 'app/core/features/location-management/services/location-form.service';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { HelperService } from 'app/core/services/helper.service';
import { LocationManagementMandatoryService } from '../../../services/location-management-mandatory.service';
import { LOCATION_CHARACTERISTICS_SECTION } from 'app/core/features/location-management/costants/location-management-form-sections/location-characteristics-section';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { MatFormField, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatDatepickerInput, MatDatepickerToggle, MatDatepicker } from '@angular/material/datepicker';
import { MatIconButton, MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { UnitSymbolPipe } from '../../../../../../shared/pipes/unit-symbol.pipe';
import { PlaceholderPipe } from 'app/shared/pipes/placeholder.pipe';
import { FieldLabelWithMandatoryStarPipe } from 'app/shared/pipes/field-label-with-mandatory-star.pipe';

@Component({
    selector: 'jhi-location-management-total-operation-dialog',
    templateUrl: './location-management-total-operation-dialog.component.html',
    styleUrls: ['../../../../../../location-management.scss'],
    standalone: true,
    imports: [MatDialogTitle, CdkScrollable, MatDialogContent, FormsModule, MatFormField, MatInput, ReactiveFormsModule, MatDatepickerInput, MatDatepickerToggle, MatSuffix, MatIconButton, MatIcon, MatDatepicker, MatDialogActions, MatButton, MatDialogClose, UnitSymbolPipe, PlaceholderPipe, FieldLabelWithMandatoryStarPipe]
})
export class LocationManagementTotalOperationDialogComponent implements AfterViewInit {
    helperService = inject(HelperService);
    locationFormService = inject(LocationFormService);
    data = inject<ITotalOperationDialog>(MAT_DIALOG_DATA);
    private readonly locationManagementMandatoryService = inject(LocationManagementMandatoryService);
    private readonly dialogRef = inject<MatDialogRef<LocationManagementTotalOperationDialogComponent, ITotalOperationDialogClosePayload>>(MatDialogRef);

    field: LocationAddEditFormField;
    fieldForError: LocationAddEditFormField;

    effectiveDate: FormControl;
    dialogForm: FormGroup;
    totalCommercialSpace: FormControl;
    @ViewChild('totalCommercialSpaceInput') totalCommercialSpaceInput!: ElementRef<HTMLInputElement>;

    constructor() {
        const data = this.data;

        this.field = data.field;

        const effectiveDateValue = data?.requestData?.locationOperationalSize?.effectiveDate;
        this.effectiveDate = new FormControl(effectiveDateValue, Validators.required);
        const parentControl = this.data?.addEditForm?.get('shopSize') as FormGroup;
        const totalCommercialSpaceControl = parentControl?.get(this.field.field) as FormControl;

        this.totalCommercialSpace = new FormControl(totalCommercialSpaceControl?.value, {
            validators: totalCommercialSpaceControl?.validator,
            asyncValidators: totalCommercialSpaceControl?.asyncValidator,
            updateOn: totalCommercialSpaceControl?.updateOn ?? 'change',
        });

        this.fieldForError = {
            ...data.field,
            formControl: this.totalCommercialSpace
        };

        this.dialogForm = new FormGroup({
            shopSize: new FormGroup({
                [this.field.field]: this.totalCommercialSpace,
            }),
        });
    }

    ngAfterViewInit() {
        this.formatValue(this.totalCommercialSpace?.value);
    }

    get isSaveDisabled(): boolean {
        return !this.effectiveDate?.value ||
            !!this.locationFormService.getFieldError(this.field, this.data.formErrors, this.data.isLocationExistent, this.dialogForm);
    }

    get isMandatoryStarDisplayed(): boolean {
        return this.locationManagementMandatoryService.isFieldMandatory(this.field, this.data.requestData);
    }

    removeZero($event: any): void {
        const subfield = this.data.field;
        const field = LOCATION_CHARACTERISTICS_SECTION.fields.find(f => f.field === 'shopSize');
        this.locationFormService.removeZero($event, this.dialogForm, field, subfield);
    }

    formatValue(totalCommercialSpace: number | string | null | undefined): void {
        let value = Number(totalCommercialSpace || 0);
        value = this.locationFormService.handleNegativeValue(value, this.field);
        value = this.locationFormService.handleNumberOfDigits(value, this.field);
        this.setValue(value);
    }

    private setValue(value: number | string) {
        this.totalCommercialSpace.setValue(value, { emitEvent: false });

        if (this.totalCommercialSpaceInput?.nativeElement) {
            this.totalCommercialSpaceInput.nativeElement.value = value.toString();
        }
    }

    save(): void {
        const previousEffectiveDate = this.data.requestData.locationOperationalSize?.effectiveDate;
        const previousDisplayValue = Number(this.data.addEditForm?.get('shopSize')?.get(this.field.field)?.value);

        const effectiveDate = this.effectiveDate.getRawValue();
        let totalOperationalSpace = this.totalCommercialSpace.value;

        totalOperationalSpace = this.locationFormService.handleNumberOfDigits(totalOperationalSpace, this.data.field);
        totalOperationalSpace = this.locationFormService.handleNegativeValue(totalOperationalSpace, this.data.field);

        const formattedEffectiveDate =
            typeof effectiveDate === 'string' ? effectiveDate : effectiveDate?.format('YYYY-MM-DD');
        const displayValue = Number(totalOperationalSpace);

        const hasOperationalDataChanged =
            previousDisplayValue !== displayValue || previousEffectiveDate !== formattedEffectiveDate;

        // Do not mutate shared store requestData — SQF display must not land in canonical SQM.
        // Parent applies the unit-aware dual write via applyOperationalSpaceEdit(displayValue).
        this.dialogRef.close({
            hasOperationalDataChanged,
            displayValue,
            response: {
                ...this.data.requestData,
                locationOperationalSize: {
                    ...this.data.requestData.locationOperationalSize,
                    effectiveDate: formattedEffectiveDate,
                },
            },
        });
    }
}
