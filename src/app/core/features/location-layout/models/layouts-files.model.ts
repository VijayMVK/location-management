export interface ILayoutFile {
    id?: number;
    azPath?: string;
    name?: string;
    fileDescription?: string;
    fileType?: string;
    fileExtension?: string;
    fileSize?: number;
    createdDate?: Date | string;
    createdBy?: string;
    pendingDeletionDate?: Date;
    pendingDeletion?: boolean;
    isSelected?: boolean;
    editMode?: boolean;
}