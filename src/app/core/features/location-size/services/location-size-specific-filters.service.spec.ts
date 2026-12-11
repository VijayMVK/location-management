import { TestBed } from '@angular/core/testing';
import { LocationSizeSpecificFiltersService } from './location-size-specific-filters.service';
import { LOCATION_STATUS_FILTERED_VIEW, LOCATION_TYPE_FILTERED_VIEW, REPORTING_ACTIVE_STATUS_FILTERED_VIEW, SALES_TYPE_FILTERED_VIEW, SHOP_TYPE_FILTERED_VIEW } from 'app/shared/constants/location-size-filtered-view.constants';


describe('LocationSizeSpecificFiltersService', () => {
  let service: LocationSizeSpecificFiltersService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LocationSizeSpecificFiltersService],
    });
    service = TestBed.inject(LocationSizeSpecificFiltersService);
  });

  it('should return specific filters', () => {
    const expectedFilters = {
      locationStatuses: LOCATION_STATUS_FILTERED_VIEW,
      locationTypes: LOCATION_TYPE_FILTERED_VIEW,
      salesTypes: SALES_TYPE_FILTERED_VIEW,
      shopTypes: SHOP_TYPE_FILTERED_VIEW,
      reportingActiveStatuses: REPORTING_ACTIVE_STATUS_FILTERED_VIEW
    };

    expect(service.addSpecificFilters()).toEqual(expectedFilters);
  });
});
