import {getFirstDayOfMonth} from 'ngx-bootstrap/chronos';
import {ILocationDetails} from 'app/shared/models/location-details.model';
import {IBohSqm} from './boh-sqm.model';
import {ILocationSqmCategory} from './location-sqm-category.model';
import {IOtherFohSqm} from './other-foh-sqm.model';
import { ILocationSizeRightPanelField } from './form-field.model';

export interface ILocationSizePropertyGroup {
    id?: number;
    businessType?: string;
    code?: string;
    name?: string;
    description?: string;
}

export interface ILocationSizeProperty {
    id?: number;
    propertyGroup?: ILocationSizePropertyGroup;
    name?: string;
    type?: string;
    description?: string;
    uiRank?: number;
    visible?: boolean;
    total?: boolean;
    connectionFk?: number;
    categoryRGBValue?: string;
}

export interface ILocationSizeValue {
    id?: number;
    sizeId?: number;
    property?: ILocationSizeProperty;
    propertyValue?: number;
    propertyValueSqf?: number;
    focused?: boolean;
    displayedValue?: number;
    /** Unit the user last edited this line in; null = unchanged from BE. */
    editedIn?: 'SQM' | 'SQF' | null;
}

export interface ILocationSqmInfo {
    id?: number;
    location?: ILocationDetails;
    period?: Date | string;
    totalSqm?: number;
    totalSqf?: number;
    totalCategorySpace?: number;
    totalFrontOfHouseSqm?: number;
    totalFrontOfHouseSqf?: number;
    totalOtherSqm?: number;
    totalBackOfHouseSqm?: number;
    totalBackOfHouseSqf?: number;
    otherFohSqm?: IOtherFohSqm;
    locationSqmCategories?: ILocationSqmCategory[];
    bohSqm?: IBohSqm;
    unmappedSpace?: number;
    unmappedSpaceSqf?: number;
    unmappedSpaceDisplayed?: number;
    unmappedSpaceEditedIn?: 'SQM' | 'SQF' | null;
    unmappedSpaceReason?: string;
    changeReason?: string;
    effectiveDate?: string | Date;
    totalBohSqm?: number;
    totalBohSqf?: number;
    totalFohSqm?: number;
    totalFohSqf?: number;
    dataAccuracyStatus?: string;
    sizeValues?: ILocationSizeValue[];
    createdDate?: string | Date;
    createdBy?: string;
    lastModifiedDate?: string | Date;
    lastModifiedBy?: string;
    fieldsWithErrors?: any;
}

export class LocationSqmInfo implements ILocationSqmInfo {
    constructor(
        public id?: number,
        public location?: ILocationDetails,
        public period?: Date,
        public totalSqm?: number,
        public totalFrontOfHouseSqm?: number,
        public totalOtherSqm?: number,
        public totalBackOfHouseSqm?: number,
        public otherFohSqm?: IOtherFohSqm,
        public locationSqmCategories?: ILocationSqmCategory[],
        public bohSqm?: IBohSqm,
        public unmappedSpace?: number,
        public unmappedSpaceReason?: string,
        public totalBohSqm?: number,
        public totalFohSqm?: number,
        public dataAccuracyStatus?: string,
        public sizeValues?: ILocationSizeValue[],
        public createdDate?: string | Date,
        public createdBy?: string,
        public lastModifiedDate?: string | Date,
        public lastModifiedBy?: string,
        public fieldsWithErrors?: any
    ) {
        this.id = id;
        this.location = location;
        this.period = period || getFirstDayOfMonth(new Date());
        this.totalSqm = totalSqm || 0;
        this.totalFrontOfHouseSqm = totalFrontOfHouseSqm || 0;
        this.totalOtherSqm = totalOtherSqm || 0;
        this.totalBackOfHouseSqm = totalBackOfHouseSqm || 0;
        this.otherFohSqm = otherFohSqm || {};
        this.locationSqmCategories = locationSqmCategories || [];
        this.bohSqm = bohSqm || {};
        this.unmappedSpace = unmappedSpace || 0;
        this.unmappedSpaceReason = unmappedSpaceReason || '';
        this.totalBohSqm = totalBohSqm || 0;
        this.totalFohSqm = totalFohSqm || 0;
        this.dataAccuracyStatus = dataAccuracyStatus || '';
        this.sizeValues = sizeValues || [];
        this.fieldsWithErrors = fieldsWithErrors || {};
    }
}

export interface ILocationSizeReasonData {
    reason: string;
    effectiveDate: string | Date;
    locationSizeConfirmed: boolean;
    dataValidation: string;
}

export interface IDataAccuracyParam {
    totalLocationSize: number;
    totalOperationalSpace: number;
    unmappedSpace: number;
    unmappedSpaceReason: string;
}

export interface IDataAccuracyResponse {
    dataAccuracyStatus: string;
}

export interface IPropertiesParam {
    businessType: string,
    code: string
}

export interface IPropertiesDialogData {
    businessType: string,
    propertyType: string,
    unitOfMeasure: string,
    initialData: ILocationSizeValue[]
}

export type fieldType = ILocationSizeRightPanelField | ILocationSqmCategory | ILocationSizeValue;

