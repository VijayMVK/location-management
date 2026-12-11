import { ICategory } from 'app/shared/models/category.model';

export interface ILocationSqmCategory {
    id?: number;
    category?: ICategory;
    /** Canonical SQM from BE. */
    area?: number;
    /** Canonical SQF from BE (`propertyValueSqf`). */
    areaSqf?: number;
    displayedArea?: number;
    editedIn?: 'SQM' | 'SQF' | null;
    focused?: boolean;
}
