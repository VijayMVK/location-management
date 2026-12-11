import { Pipe, PipeTransform } from '@angular/core';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';

@Pipe({
    name: 'displayWsrl3Fields',
    standalone: true
})
export class DisplayWsrl3FieldsPipe implements PipeTransform {

  transform(subfield: LocationAddEditFormField, wsrl3FieldsVisible: boolean): boolean {
    const wsrl3Fields = ['wsrl3_1', 'wsrl3_2', 'wsrl3_3'];
    if (!this.isWsrl3Field(wsrl3Fields, subfield)) {
      return true;
    }

    return wsrl3FieldsVisible;
  }


  private isWsrl3Field(wsrl3Fields: string[], subfield: LocationAddEditFormField) {
    return wsrl3Fields.includes(subfield.field);
  }
}
