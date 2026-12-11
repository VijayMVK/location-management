import { LocationAddEditFormField } from 'app/shared/models/form-field.model';

export interface IViewBrandsDialogData {
    field: LocationAddEditFormField;
    brandIds: number[];
};


export enum viewBrandsField {
    multiBrand = 'multiBrand',
    fbMultiBrand = 'fbMultiBrand'
}