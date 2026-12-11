import { Component, OnInit, inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogTitle, MatDialogClose, MatDialogContent, MatDialogActions } from '@angular/material/dialog';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { ITooltipDialogData } from 'app/shared/models/tooltip-dialog-data.model';
import { ITooltipDialogRow } from 'app/shared/models/tooltip-dialog-row.model';
import { NOT_APPLICABLE } from 'app/shared/constants/location-management-general.constants';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { AccordionModule } from 'primeng/accordion';
import { NgClass } from '@angular/common';
import { PrimeTemplate } from 'primeng/api';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';

@Component({
    selector: 'app-location-management-tooltip-dialog',
    templateUrl: './location-management-tooltip-dialog.component.html',
    styleUrls: ['../../../../../../location-management.scss'],
    standalone: true,
    imports: [MatDialogTitle, MatDialogClose, CdkScrollable, MatDialogContent, AccordionModule, NgClass, PrimeTemplate, MatDialogActions, MatButton, FaIconComponent]
})
export class LocationManagementTooltipDialogComponent implements OnInit {
  readonly dialogRef = inject<MatDialogRef<LocationManagementTooltipDialogComponent>>(MatDialogRef);
  data = inject<ITooltipDialogData>(MAT_DIALOG_DATA);

  tooltips: ITooltipDialogRow[];
  field: LocationAddEditFormField;
  selectedCode: string = '';
  NOT_APPLICABLE = NOT_APPLICABLE;

  ngOnInit() {
    this.tooltips = this.data?.tooltips?.map(f => {
      return {
        code: f?.code,
        definitions: f?.definition?.split(String.raw`\n`)
      };
    });

    this.field = this.data.field;
    this.selectedCode = this.field?.formControl?.getRawValue()?.code ?? '';
  }

  onSelectClick(event: MouseEvent, code: string): void {
    event?.stopPropagation();
    this.selectTooltip(code);
  }

  selectTooltip(code: string): void {
    this.dialogRef?.close(code);
  }

  trackByTitle(index, item) {
    return item.code;
  }
};
