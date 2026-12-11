export interface ILocationLayoutArchivedVersionsFilters {
    versionName?: string;
    startDate?: Date;
    endDate?: Date;
    createdBy?: string;
    createdDate?: Date;
    lastModifiedBy?: string;
    lastModifiedDate?: Date;
}

export class LocationLayoutArchivedVersionsFilters implements ILocationLayoutArchivedVersionsFilters {
    constructor(
        public versionName?: string,
        public startDate?: Date,
        public endDate?: Date,
        public createdBy?: string,
        public createdDate?: Date,
        public lastModifiedBy?: string,
        public lastModifiedDate?: Date
    ) {
        this.versionName = versionName;
        this.startDate = startDate;
        this.endDate = endDate;
        this.createdBy = createdBy;
        this.createdDate = createdDate;
        this.lastModifiedBy = lastModifiedBy;
        this.lastModifiedDate = lastModifiedDate;
    }
}
