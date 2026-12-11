import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ILocationBrandAssociation } from 'app/core/features/configuration/location-brands/models/location-brand-association.model';
import { LocationBrandService } from '../../services/location-brand.service';
import { AlertService } from 'app/core/services/alert.service';
import { LocationBrandDataService } from '../../services/location-brand-data.service';
import { FIELDS_CORRECTLY_FILLED_IN } from 'app/shared/constants/location-management-messages.constants';
import { formatDisplayBrandWithRegion } from 'app/shared/utils/brand-region-display.util';

@Component({
    selector: 'jhi-location-brand-add-edit-dialog',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatSelectModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatTooltipModule
    ],
    templateUrl: './location-brand-add-edit-dialog.component.html',
    styleUrl: './location-brand-add-edit-dialog.component.scss'
})
export class LocationBrandAddEditDialogComponent implements OnInit {
    private readonly dialogRef = inject<MatDialogRef<LocationBrandAddEditDialogComponent>>(MatDialogRef);
    private readonly formBuilder = inject(FormBuilder);
    private readonly locationBrandService = inject(LocationBrandService);
    private readonly alertService = inject(AlertService);
    private readonly locationBrandDataService = inject(LocationBrandDataService);
    data? = inject(MAT_DIALOG_DATA);

    private readonly destroyRef = inject(DestroyRef);

    addEditForm: FormGroup;
    locationBrandOptions: string[] = [];
    isEditMode = false;
    dialogTitle = 'Add A Location Brand';
    FIELDS_CORRECTLY_FILLED_IN = FIELDS_CORRECTLY_FILLED_IN;

    constructor() {
        this.initializeForm();
    }

    ngOnInit(): void {
        this.loadLocationBrandOptions();

        if (this.data?.association?.id) {
            this.isEditMode = true;
            const displayBrand = this.data?.association?.displayBrand;
            const brandRegion = this.data?.association?.brandRegion;
            this.dialogTitle = `Edit Location Brand : ${formatDisplayBrandWithRegion(displayBrand, brandRegion)}`;
            this.populateForm(this.data.association);
            const locationBrandControl = this.addEditForm.get('locationBrand');
            if (locationBrandControl) {
                locationBrandControl.disable();
            }
        }
    }

    private initializeForm(): void {
        this.addEditForm = this.formBuilder.group({
            locationBrand: ['', Validators.required],
            displayBrand: ['', [Validators.required, Validators.maxLength(100)]],
            brandRegion: ['', [Validators.required, Validators.maxLength(100)]]
        });
    }

    private populateForm(association: ILocationBrandAssociation): void {
        this.addEditForm.setValue({
            locationBrand: association.locationBrand || '',
            displayBrand: association.displayBrand || '',
            brandRegion: association.brandRegion || ''
        });
    }

    private loadLocationBrandOptions(): void {
        this.locationBrandService
            .getLocationBrandOptions()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (response) => {
                    this.locationBrandOptions = response.body || [];
                },
                error: () => {
                    this.alertService.error('Failed to load location brand options', null, null);
                }
            });
    }

    save(): void {
        if (this.addEditForm.invalid) {
            return;
        }

        const formValue = this.addEditForm.getRawValue();
        const locationBrand = formValue.locationBrand;
        const displayBrand = (formValue.displayBrand || '').trim();
        const brandRegion = (formValue.brandRegion || '').trim();

        const association: ILocationBrandAssociation = {
            locationBrand,
            displayBrand,
            brandRegion
        };

        if (this.isEditMode && this.data?.association) {
            association.id = this.data.association.id;
            association.brandId = this.data.association.brandId;
        }

        const saveOperation = this.isEditMode
            ? this.locationBrandService.updateLocationBrandAssociation(this.data.association.id, association)
            : this.locationBrandService.createLocationBrandAssociation(association);

        saveOperation
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: () => {
                    this.onSaveSuccess();
                },
                error: (error) => {
                    this.onSaveError(error);
                }
            });
    }

    private onSaveSuccess(): void {
        const action = this.isEditMode ? 'updated' : 'created';
        this.alertService.success(`Location Brand association was successfully ${action}!`, null, null);
        this.dialogRef.close('success');
        this.locationBrandDataService.setTableRowsRefresh();
    }

    private onSaveError(error: any): void {
        let errorMessage = 'Save failed. Please try again.';

        if (error?.error?.message) {
            errorMessage = error.error.message;
        } else if (error?.error?.detail) {
            errorMessage = error.error.detail;
        } else if (typeof error?.error === 'string') {
            errorMessage = error.error;
        } else if (error?.message) {
            errorMessage = error.message;
        }

        this.alertService.error(errorMessage, null, null);
    }
}
