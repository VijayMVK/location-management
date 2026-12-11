
export interface DropdownOption {
    id?: number;
    code?: string;
    description?: string;
    label?: string;
    disabled?: boolean;
}

export interface ILookup extends DropdownOption {
    name?: string;
    definition?: string;
    value?: string;
    displayBrand?: string;
    brandRegion?: string;
}

export class Lookup implements ILookup {
    constructor(public id?: number, public code?: string, public description?: string) {}
}
