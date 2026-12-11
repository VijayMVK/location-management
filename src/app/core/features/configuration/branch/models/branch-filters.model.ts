export interface IBranchFilters {
    name?: string;
    country?: string;
}

export class BranchFilters implements IBranchFilters {
    constructor(public name?: string, public country?: string) {
        this.name = name;
        this.country = country;
    }
}
