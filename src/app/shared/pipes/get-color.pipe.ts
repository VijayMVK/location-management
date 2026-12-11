import { Pipe, PipeTransform } from '@angular/core';
import { ILocationSizeRightPanelField } from 'app/shared/models/form-field.model';
import { ILocationSqmCategory } from 'app/shared/models/location-sqm-category.model';
import { ILocationSizeValue } from 'app/shared/models/location-sqm-info.model';

@Pipe({
    name: 'getColor',
    standalone: true
})
export class GetColorPipe implements PipeTransform {

  transform(
    field: ILocationSizeRightPanelField | ILocationSqmCategory | ILocationSizeValue,
    panelSection: string
  ): string {
    if (!field)
      {
        return '';
      }

    switch (panelSection) {
      case 'locationSqmCategories':
        return (field as ILocationSqmCategory)?.category?.categoryRGBValue ?? '';
      case 'otherFohSqm':
      case 'bohSqm':
        return (field as ILocationSizeRightPanelField).rgbValue ?? '';
    }
    return '';
  }
}
