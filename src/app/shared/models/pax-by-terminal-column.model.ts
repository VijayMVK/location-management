import {IGridColumn} from 'app/shared/models/grid-column.model';

export interface IPaxByTerminalGridColumn extends IGridColumn {
    uploadedThroughPortal?: boolean;
    isEstimated?: boolean;
}
