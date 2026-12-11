export interface ICurrency {
    id?: number;
    code?: string;
    description?: string;
    label?: string;
    isInSource?: boolean;
}

export class Currency implements ICurrency {
    constructor(public id?: number, public code?: string, public description?: string, public label?: string, public isInSource?: boolean) {
        this.isInSource = this.isInSource || false;
    }
}
