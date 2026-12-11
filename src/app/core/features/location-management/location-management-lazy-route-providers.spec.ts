import { SelectionService } from 'app/shared/services/selection.service';
import { LocationSizeDataMappingService } from '../location-size/services/location-size-data-mapping.service';
import { LocationSizeOverviewService } from '../location-size/services/location-size-overview.service';
import { LocationSizePanelService } from '../location-size/services/location-size-panel.service';
import { MandatoryForDraftService } from '../location-size/services/mandatory-for-draft.service';
import { LOCATION_MANAGEMENT_LAZY_ROUTE_PROVIDERS } from './location-management-lazy-route-providers';
import { LocationManagementActionsService } from './services/location-management-actions.service';
import { LocationManagementCopyStoreService } from './services/location-management-copy-store.service';
import { LocationManagementHistoryDialogService } from './services/location-management-history-dialog.service';
import { LocationManagementOverviewDataService } from './services/location-management-overview-data.service';
import { LocationManagementOverviewService } from './services/location-management-overview.service';
import { LocationManagementTooltipService } from './services/location-management-tooltip.service';
import { WorkingDaysService } from './services/working-days.service';

describe('LOCATION_MANAGEMENT_LAZY_ROUTE_PROVIDERS', () => {
    it('should register all location management lazy route services', () => {
        expect(LOCATION_MANAGEMENT_LAZY_ROUTE_PROVIDERS).toEqual([
            WorkingDaysService,
            SelectionService,
            LocationManagementCopyStoreService,
            LocationManagementOverviewService,
            LocationManagementOverviewDataService,
            LocationManagementActionsService,
            LocationManagementHistoryDialogService,
            LocationManagementTooltipService,
            LocationSizeOverviewService,
            LocationSizeDataMappingService,
            LocationSizePanelService,
            MandatoryForDraftService,
        ]);
    });

    it('should contain twelve providers', () => {
        expect(LOCATION_MANAGEMENT_LAZY_ROUTE_PROVIDERS).toHaveLength(12);
    });
});
