import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { LocationSizeOverviewService } from 'app/core/features/location-size/services/location-size-overview.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogTitle, MatDialogClose, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { ILocationSizeProperty, ILocationSizeValue, IPropertiesDialogData, IPropertiesParam } from 'app/shared/models/location-sqm-info.model';
import { FormControl, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PropertiesDisplayPipe } from 'app/shared/pipes/properties-display.pipe';
import { MatIconButton, MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { MatFormField, MatSuffix } from '@angular/material/form-field';
import { NgClass, DecimalPipe } from '@angular/common';
import { MatSelect } from '@angular/material/select';
import { MatOption } from '@angular/material/core';
import { MatInput } from '@angular/material/input';
import { DigitsOnlyDirective } from '../../../../../../shared/directives/digits-only.directive';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { TableModule } from 'primeng/table';
import { PrimeTemplate } from 'primeng/api';
import { MatTooltip } from '@angular/material/tooltip';
import { UnitSymbolPipe } from '../../../../../../shared/pipes/unit-symbol.pipe';
import { PropertiesDisplayPipe as PropertiesDisplayPipe_1 } from '../../../../../../shared/pipes/properties-display.pipe';

@Component({
    selector: 'app-add-properties-dialog',
    templateUrl: './add-properties-dialog.component.html',
    styleUrls: ['./add-properties-dialog.scss'],
    standalone: true,
    imports: [MatDialogTitle, MatIconButton, MatDialogClose, MatIcon, CdkScrollable, MatDialogContent, FormsModule, ReactiveFormsModule, MatFormField, NgClass, MatSelect, MatOption, MatSuffix, MatInput, DigitsOnlyDirective, MatButton, FaIconComponent, TableModule, PrimeTemplate, MatTooltip, MatDialogActions, DecimalPipe, UnitSymbolPipe, PropertiesDisplayPipe_1]
})
export class AddPropertiesDialogComponent implements OnInit {
  private readonly dialogRef = inject<MatDialogRef<AddPropertiesDialogComponent>>(MatDialogRef);
  private readonly locationSizeOverviewService = inject(LocationSizeOverviewService);
  data = inject<IPropertiesDialogData>(MAT_DIALOG_DATA);

  businessType: string;
  properties: ILocationSizeProperty[] = [];
  propertyType: string;
  unitOfMeasure: string;
  propertiesForm: FormGroup;
  tableData: ILocationSizeValue[] = [];
  hasAvailableProperties: boolean;
  private readonly destroyRef = inject(DestroyRef);
  private readonly propertiesDisplayPipe = new PropertiesDisplayPipe();

  constructor() {
    const data = this.data;

    this.businessType = data.businessType;
    this.propertyType = data.propertyType;
    this.unitOfMeasure = data.unitOfMeasure;
    this.tableData = data.initialData;
    this.tableData.reverse();
  }

  ngOnInit(): void {
    this.getAvailableProperties();
    this.instantiateForm();
  }

  instantiateForm(): void {
    this.propertiesForm = new FormGroup({
      selectedProperty: new FormControl(null, [Validators.required]),
      area: new FormControl(null, [Validators.required, Validators.min(0)])
    });
  }

  getAvailableProperties(): void {
    const params: IPropertiesParam = {
      businessType: this.businessType,
      code: this.propertyType
    };
    this.locationSizeOverviewService.getProperties(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: resp => {
        this.properties = resp;
        this.updateFormControlsState();
      },
    });
  }

  addPropertyToTable(): void {
    const formValue = this.propertiesForm.getRawValue();
    const tableRow: ILocationSizeValue = {
      property: formValue.selectedProperty,
      propertyValue: formValue.area,
      displayedValue: formValue.area
    };
    this.tableData = [tableRow, ...this.tableData];
    this.resetForm();
    this.updateFormControlsState();
  }

  deletePropertyFromTable(row: ILocationSizeValue): void {
    this.tableData = this.tableData.filter(item => item.property?.id !== row.property?.id);
    this.updateFormControlsState();
  }

  insertProperties(): void {
    for (const row of this.tableData) {
      row.displayedValue = row.propertyValue;
    }
    this.dialogRef.close(this.tableData);
  }

  resetForm(): void {
    this.propertiesForm.reset();
  }

  resetSelectedProperty(): void {
    this.propertiesForm.get('selectedProperty')?.reset();
  }

  updateFormControlsState(): void {
    const availableProperties = this.propertiesDisplayPipe.transform(this.properties, this.tableData);
    this.hasAvailableProperties = availableProperties?.length > 0;
    if (this.hasAvailableProperties) {
      this.propertiesForm.get('selectedProperty')?.enable();
      this.propertiesForm.get('area')?.enable();
    } else {
      this.propertiesForm.get('selectedProperty')?.disable();
      this.propertiesForm.get('area')?.disable();
    }
  }
}
