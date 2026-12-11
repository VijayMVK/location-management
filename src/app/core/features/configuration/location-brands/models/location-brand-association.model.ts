export interface ILocationBrandAssociation {
    id?: number;
    brandId?: number;
    locationBrand?: string;
    displayBrand?: string;
    brandRegion?: string;
}

export interface ILocationBrandTableData {
    exportParams: any;
    gridHasRows: boolean;
    ids?: number[];
}
