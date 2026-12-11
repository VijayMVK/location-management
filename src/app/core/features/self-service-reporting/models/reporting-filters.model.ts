import { IScope } from './reporting-table-row.model';

export interface IReportingFilters {
    code?: string;
    name?: string;
    scope?: IScope[];
}

export class ReportingFilters implements IReportingFilters {
    constructor(public code?: string, public name?: string, public scope?: IScope[]) {
        this.code = code;
        this.name = name;
        this.scope = scope;
    }
}

export function getValuesFromConstant(constant: any, ignoredValues?: any[]): any[] {
    const allValues = Object.keys(constant).map(key => constant[key]);
    return ignoredValues ? allValues.filter(key => !ignoredValues.includes(key)) : allValues;
}
