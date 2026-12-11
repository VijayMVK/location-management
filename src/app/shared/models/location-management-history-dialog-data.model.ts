import { LocationAddEditFormField } from 'app/shared/models/form-field.model';

export interface ILocationHistoryDialogData {
    selectedField: LocationAddEditFormField,
    locationId: number,
    unitOfMeasure: string,
}