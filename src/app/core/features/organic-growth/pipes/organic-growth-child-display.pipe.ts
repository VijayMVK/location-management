import { Pipe, PipeTransform } from '@angular/core';
import { ILocationRelation } from 'app/shared/models/location-relation.model';

@Pipe({
  name: 'organicGrowthChildDisplay',
  standalone: true
})
export class OrganicGrowthChildDisplayPipe implements PipeTransform {

  transform(children: ILocationRelation[]): string {
    return children.map(child => child?.linkedLocationName).join('; ');
  }

}
