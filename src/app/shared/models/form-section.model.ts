import { CompanyAddEditFormField, LocationAddEditFormField, ReportConfigurationFormField } from "./form-field.model";

export interface IFormSection {
    name?: string;
    displayCondition?: string;
    categories?: string[];
    errorFields?: string[];
    groupValidators?: string[];
}

export class CompanyFormSection implements IFormSection {
    constructor(
        public name?: string,
        public fields?: CompanyAddEditFormField[],
        public errorFields?: string[],
        public groupValidators?: any[]
    ) {}
}

export class LocationFormSection implements IFormSection {
    constructor(
        public name?: string,
        public fields?: LocationAddEditFormField[],
        public errorFields?: string[],
        public groupValidators?: any[]
    ) {}
}

export class ReportFormSection implements IFormSection {
    constructor(
        public name?: string,
        public fields?: ReportConfigurationFormField[],
        public errorFields?: string[],
        public groupValidators?: any[]
    ) {}
}

