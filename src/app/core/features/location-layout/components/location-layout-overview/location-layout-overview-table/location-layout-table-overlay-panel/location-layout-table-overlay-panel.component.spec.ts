import { LocationLayoutTableOverlayPanelComponent } from './location-layout-table-overlay-panel.component';
import { EXCLUDED_LOCATIONS_DESCRIPTION, INACTIVE_SHOPS_FILTERS } from 'app/shared/constants/location-management-messages.constants';

describe('LocationLayoutTableOverlayPanelComponent', () => {
    let component: LocationLayoutTableOverlayPanelComponent;

    beforeEach(() => {
        component = new LocationLayoutTableOverlayPanelComponent();
    });

    it('should have EXCLUDED_LOCATIONS_DESCRIPTION defined', () => {
        expect(component.EXCLUDED_LOCATIONS_DESCRIPTION).toBe(EXCLUDED_LOCATIONS_DESCRIPTION);
    });

    it('should have INACTIVE_SHOPS_FILTERS defined', () => {
        expect(component.INACTIVE_SHOPS_FILTERS).toBe(INACTIVE_SHOPS_FILTERS);
    });
});
