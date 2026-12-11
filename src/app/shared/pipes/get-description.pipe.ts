import { Pipe, PipeTransform } from '@angular/core';
import { fieldType, ILocationSizeValue } from '../models/location-sqm-info.model';

@Pipe({
    name: 'getDescription',
    standalone: true
})
export class GetDescriptionPipe implements PipeTransform {

  transform(field: fieldType, panelSection: string): string {
    if (panelSection === 'fbProperty') {
      return (field as ILocationSizeValue)?.property?.description;
    } else {
      return '';
    }
  }
}
