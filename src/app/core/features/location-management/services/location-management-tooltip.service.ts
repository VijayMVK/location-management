import { Injectable, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { LocationManagementFormDataService } from './location-management-form-data.service';
import { MatDialog } from '@angular/material/dialog';
import { blurActiveElement } from 'app/shared/utils/focus.util';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ILookup } from 'app/shared/models/lookup.model';
import { LocationManagementTooltipDialogComponent } from '../components/location-management-add-edit/location-management-tooltip-dialog/location-management-tooltip-dialog.component';


@Injectable()
export class LocationManagementTooltipService {
  dialog = inject(MatDialog);
  readonly locationManagementFormDataService = inject(LocationManagementFormDataService);

  field: LocationAddEditFormField;
  dialogWidth: string ='700px';

  constructor() {
    this.listenToDataCompleteEvent();
  }

  private listenToDataCompleteEvent(): void {
    this.locationManagementFormDataService.dataCompleteSubject.pipe(takeUntilDestroyed()).subscribe(resp => {
      if (resp === 'serviceFormat') {
        this.openDialog(this.locationManagementFormDataService.serviceFormats);
      }
      if (resp === 'kitchenConcept') {
        this.openDialog(this.locationManagementFormDataService.kitchenConcepts);
      }
    });
  }

  private openDialog(tooltips: ILookup[]): void {
    blurActiveElement();
    this.dialog.open(LocationManagementTooltipDialogComponent, {
      data: {
        tooltips,
        field: this.field
      },
      width: this.dialogWidth,
      autoFocus: false,
      restoreFocus: false
    })?.afterClosed()?.subscribe((code: string) => {
      if (code) {
        const selectedTooltip = tooltips?.find(tooltip => tooltip?.code === code);
        if (selectedTooltip) {
          this.field?.formControl?.setValue(selectedTooltip);
        }
      }
    });
  }

  fetchTooltipOptions(addEditForm: UntypedFormGroup, field: LocationAddEditFormField): void {
    this.field = field;
    if (field.field === 'serviceFormat') {
      this.locationManagementFormDataService.loadServiceFormats(addEditForm, '', true);
    }

    if (field.field === 'kitchenConcept') {
      this.locationManagementFormDataService.loadKitchenConcepts(addEditForm, '', true);
    }
}
}
