import { IUnitOfMeasure } from "app/shared/models/unit-of-measure.model";

export const SQM_VALUE = 'SQM';
export const SQFT_VALUE = 'SQF';
export const MAX_SQM_VALUE = 9200;
export const MAX_SQFT_VALUE = 99027.98;
export const UNITS_OF_MEASURE: IUnitOfMeasure[] = [
    { label: 'Square meters (m<sup>2</sup>)', value: SQM_VALUE },
    { label: 'Square feet (ft<sup>2</sup>)', value: SQFT_VALUE }
];
