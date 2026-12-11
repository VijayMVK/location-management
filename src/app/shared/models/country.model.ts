export interface ICountry {
    id?: number;
    code?: string;
    name?: string;
    isInSource?: boolean;
    label?: string;
    clusterId?: number;
    subregionIds?: number[];
}

export class Country implements ICountry {
    constructor(public id?: number, public code?: string, public name?: string, public isInSource?: boolean, public label?: string) {
        this.isInSource = this.isInSource || false;
    }
}

export interface IManagementCountry extends ICountry {
    codeIso?: string;
    codeAlternative?: string;
    _flagClassCode?: string;
}
