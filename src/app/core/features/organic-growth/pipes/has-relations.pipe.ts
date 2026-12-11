import { Pipe, PipeTransform } from '@angular/core';
import { ILocationRelationsObject } from 'app/shared/models/location-relation-object.model';

@Pipe({
  name: 'hasRelations',
  standalone: true
})
export class HasRelationsPipe implements PipeTransform {

  transform(relations: ILocationRelationsObject): boolean {
    return !!relations?.predecessor?.length || !!relations?.successor?.length || !!relations?.parent?.length || !!relations?.children?.length;
  }

}
