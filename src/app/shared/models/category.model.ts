export interface ICategory {
    id?: number;
    code?: string;
    categoryCode?: string;
    categoryDescription?: string;
    description?: string;
    isInSource?: boolean;
    isDisable?: boolean;
    visible?: boolean;
    lastModifiedBy?: string;
    lastModifiedDate?: string;
    label?: string;
    categoryRGBValue?: string;
}

export class Category implements ICategory {
    constructor(
        public id?: number,
        public code?: string,
        public categoryCode?: string,
        public categoryDescription?: string,
        public description?: string,
        public isInSource?: boolean,
        public isDisable?: boolean,
        public visible?: boolean,
        public lastModifiedBy?: string,
        public lastModifiedDate?: string,
        public label?: string,
        public rgbValue?: string
    ) {
        this.isInSource = this.isInSource || false;
    }
}
