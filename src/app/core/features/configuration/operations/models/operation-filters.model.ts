import { ICountry } from 'app/shared/models/country.model';

export interface IOperationFilters {
    code?: string;
    name?: string;
    country?: ICountry[];
}

export class OperationFilters implements IOperationFilters {
    constructor(public code?: string, public name?: string, public country?: ICountry[]) { }
}

export { getValuesFromConstant } from 'app/shared/models/filter-utils';
