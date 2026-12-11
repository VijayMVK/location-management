import { Pipe, PipeTransform } from '@angular/core';
import { ILocationSizeProperty, ILocationSizeValue } from '../models/location-sqm-info.model';

@Pipe({
    name: 'propertiesDisplay',
    standalone: true
})
export class PropertiesDisplayPipe implements PipeTransform {

  transform(options: ILocationSizeProperty[], tableData: ILocationSizeValue[]): ILocationSizeProperty[] {
    const noTotals = options?.filter(p => this.isNoTotal(p));
    const notUsedInTable = noTotals?.filter(p => this.isNotInTable(tableData, p));
    return notUsedInTable;
  }


  private isNotInTable(tableData: ILocationSizeValue[], p: ILocationSizeProperty): boolean {
    return !tableData.map(td => td.property?.name).includes(p.name);
  }

  private isNoTotal(p: ILocationSizeProperty): boolean {
    return !p.total;
  }
}
