import { Pipe, PipeTransform, inject } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { MandatoryForDraftService } from 'app/core/features/location-size/services/mandatory-for-draft.service';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { IRowError } from 'app/shared/models/row-error.model';

@Pipe({
    name: 'saveAsDraft',
    pure: true,
    standalone: true
})
export class SaveAsDraftPipe implements PipeTransform {
  private readonly mandatoryForDraftService = inject(MandatoryForDraftService);


  transform(addEditForm: UntypedFormGroup, requestData: ILocationDetails, formErrors: IRowError[]): unknown {
    return !this.mandatoryForDraftService.mandatoryForDraftFieldsAreCompleted(addEditForm, requestData, formErrors);
  }

}
