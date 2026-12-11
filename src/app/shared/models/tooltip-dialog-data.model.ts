import { ILookup } from './lookup.model';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';

export interface ITooltipDialogData {
    tooltips?: ILookup[];
    field?: LocationAddEditFormField;
}