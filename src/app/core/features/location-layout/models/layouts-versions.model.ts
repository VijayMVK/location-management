export interface ILayoutVersion {
    id?: number;
    versionName?: string;
    startDate?: Date;
    endDate?: Date;
    layoutYN?: string;
    fileTypes?: string;
    filesCount?: number;
    filesTotalSize?: number;
    versionLayoutStatus?: string;
    cad?: string;
    approvalStatus?: string;
    comments?: string;
}

export class LayoutVersion implements ILayoutVersion {
    constructor(public versionName?: string) {
        this.versionName = versionName;
    }
}