import { IGridColumn } from 'app/shared/models/grid-column.model';

export interface IPaxByDestinationByTerminalGridColumn extends IGridColumn {
  uploadedThroughPortal?: boolean;
  isEstimated?: boolean;
}
