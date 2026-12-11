import { ILayoutFile } from 'app/core/features/location-layout/models/layouts-files.model';

export class FilesFilters implements ILayoutFile {
    constructor(
        public id?: number,
        public azPath?: string,
        public name?: string,
        public fileDescription?: string,
        public fileType?: string,
        public fileSize?: number,
        public createdDate?: Date,
        public pendingDeletionDate?: Date,
        public pendingDeletion?: boolean
    ) {
        this.id = id;
        this.name = name;
        this.azPath = azPath;
        this.fileDescription = fileDescription;
        this.fileType = fileType;
        this.fileSize = fileSize;
        this.createdDate = createdDate;
        this.pendingDeletion = pendingDeletion;
        this.pendingDeletionDate = pendingDeletionDate;
    }
}

export function getValuesFromConstant(constant: any, ignoredValues?: any[]): any[] {
    const allValues = Object.keys(constant).map(key => constant[key]);
    return ignoredValues ? allValues.filter(key => !ignoredValues.includes(key)) : allValues;
}
