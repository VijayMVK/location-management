import { Page } from 'app/shared/models/page.model';
import { ILoyaltyDropdownsResponse, ILoyaltyGridResponse } from 'app/core/features/location-loyalty/models/loyalty-grid-response.model';
import { ILoyaltyTableRow } from 'app/core/features/location-loyalty/models/loyalty-overview-grid-row.model';

const content: ILoyaltyTableRow[] = [
    {
    id: 1,
    locationId: 1,
    loyaltyParticipation: '',
    locationStatus: 'locationStatus',
    globalCode: 'globalCode',
    storeName: 'storeName',
    localCode: 'localCode',
    brandType: 'brandType',
    brands: 1,
    country: 'country',
    locationType: 'locationType',
    transitLocationCode: 'transitLocationCode',
    transitLocationName: 'transitLocationName',
    terminalCode: 'terminalCode',
    terminalType: 'terminalType',
    concourse: 'concourse',
    gate: 'gate',
    security: 'security',
    partnerProgramsCount: 2,
    serviceType: 'serviceType',
    cuisineType: 'cuisineType',
    dietaryType: 'dietaryType',
    gps: 'gps',
    menuUrl: 'menuUrl',
    openTableId: 'openTableId',
    googleMaps: 'https://maps.google.com',
    appleMaps: 'APPLE_TEST_1',
    preOrder: true,
    insertDateClubAvolta: new Date(),
    activeStatus: 'activeStatus',
    },
    {
      id: 2,
      locationId: 2,
      loyaltyParticipation: 'No Participation',
      locationStatus: 'locationStatus',
      globalCode: 'globalCode',
      storeName: 'storeName',
      localCode: 'localCode',
      brandType: 'brandType',
      brands: 1,
      country: 'country',
      locationType: 'locationType',
      transitLocationCode: 'transitLocationCode',
      transitLocationName: 'transitLocationName',
      terminalCode: 'terminalCode',
      terminalType: 'terminalType',
      concourse: 'concourse',
      gate: 'gate',
      security: 'security',
      partnerProgramsCount: 0,
      serviceType: 'serviceType',
      cuisineType: 'cuisineType',
      dietaryType: 'dietaryType',
      gps: 'gps',
      menuUrl: 'menuUrl',
      openTableId: 'openTableId',
      googleMaps: 'https://maps.google.com',
      appleMaps: 'APPLE_TEST_2',
      preOrder: true,
      insertDateClubAvolta: new Date(),
      activeStatus: 'activeStatus',
      }
  ];

  const loyaltyGrid: Page<ILoyaltyTableRow> = {
    content,
    totalPages: 0,
    totalElements: 2,
    last: true,
    first: true,
    numberOfElements: 2,
    size: 2,
    number: 2,
    empty: false
  };


  const dropdown: ILoyaltyDropdownsResponse = {
    loyaltyParticipation: ['participation1'],
    locationStatus: ['status1'],
    brandType: ['brandType1'],
    locationType: ['locationType1'],
    terminalType: ['terminalType1'],
    serviceType: ['serviceType1'],
    cuisineType: ['cuisineType1'],
    dietaryType: ['dietaryType1'],
    activeStatus: ['activeStatus1'],
    preOrder: [true]
  };

  export const MOCK_RESP_LOYALTY_GRID: ILoyaltyGridResponse = {
    loyaltyGrid,
    dropdown
  };