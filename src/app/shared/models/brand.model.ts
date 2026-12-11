export interface IBrand {
    id?: number;
    code?: string;
    description?: string;
    displayBrand?: string;
    brandRegion?: string;
    isInSource?: boolean;
    visible?: boolean;
    label?: string;
}

export class Brand implements IBrand {
    constructor(
        public id?: number,
        public code?: string,
        public description?: string,
        public isInSource?: boolean,
        public visible?: boolean,
        public label?: string
    ) {
        this.isInSource = this.isInSource || false;
    }
}
