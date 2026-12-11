import { Pipe, PipeTransform, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { IRowError } from 'app/shared/models/row-error.model';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { MandatoryForDraftService } from 'app/core/features/location-size/services/mandatory-for-draft.service';

@Pipe({
    name: 'saveAsDraftTooltip',
    standalone: true
})
export class SaveAsDraftTooltipPipe implements PipeTransform {
  private readonly mandatoryForDraftService = inject(MandatoryForDraftService);


  transform(addEditForm: UntypedFormGroup, requestData: ILocationDetails, formErrors: IRowError[], fields: LocationAddEditFormField[]): unknown {
    if (!this.mandatoryForDraftService.mandatoryForDraftFieldsAreCompleted(addEditForm, requestData, formErrors)) {
      let tooltip = 'For this action at least ';
      let mandatoryFields: string[] = this.mandatoryForDraftService.getMandatoryForDraftFields(addEditForm, requestData);
      mandatoryFields = mandatoryFields.map(field => this.getFieldLabel(field, fields));
      tooltip = tooltip.concat(mandatoryFields.join(', '));
      tooltip = tooltip.concat(' must be filled.');
      return tooltip;
    }

    return null;

  }

  private getFieldLabel(field: string, fields: LocationAddEditFormField[]): string {
    return fields.find(f => f.field === field)?.label;
  }
}
