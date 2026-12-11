import { Pipe, PipeTransform } from '@angular/core';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { ICategory } from 'app/shared/models/category.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';

@Pipe({
    name: 'getFieldValueView',
    standalone: true
})
export class GetFieldValueViewPipe implements PipeTransform {

  transform(field: LocationAddEditFormField, locationDetails: ILocationDetails, selection?: ICategory): string | ICategory{
    if (selection) {
      return field.labelToDisplay ? selection[field.labelToDisplay] : selection as any;
    } else {
      return field.labelToDisplay && locationDetails?.[field.field]?.[field.labelToDisplay]
        ? locationDetails[field.field][field.labelToDisplay]
        : locationDetails[field.field];
    }
  }

}
