import { TestBed } from '@angular/core/testing';
import { HelperService } from 'app/core/services/helper.service';
import { LocationSizeDataMappingService } from './location-size-data-mapping.service';
import { ILocationSqmCategory } from 'app/shared/models/location-sqm-category.model';
import { IOtherFohSqm } from 'app/shared/models/other-foh-sqm.model';
import { IBohSqm } from 'app/shared/models/boh-sqm.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { LOCATION_SIZE_PROPERTY_TYPES } from 'app/shared/constants/right-panel-reasons.constants';
import { SQM_VALUE } from 'app/shared/constants/units-of-measure.constants';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { _cloneDeep } from 'app/shared/services/lodash-utils/utils';

describe('LocationSizeDataMappingService', () => {
  let service: LocationSizeDataMappingService;
  let unitConversionPipe: jest.Mocked<UnitConversionPipe>;
  let helperService: jest.Mocked<HelperService>;

  beforeEach(() => {
    unitConversionPipe = {
      transform: jest.fn()
    } as unknown as jest.Mocked<UnitConversionPipe>;

    helperService = {
      setLabelOnEntity: jest.fn()
    } as unknown as jest.Mocked<HelperService>;

    TestBed.configureTestingModule({
      providers: [
        LocationSizeDataMappingService,
        { provide: UnitConversionPipe, useValue: unitConversionPipe },
        { provide: HelperService, useValue: helperService }
      ]
    });

    service = TestBed.inject(LocationSizeDataMappingService);
  });

  it('should return sorted and labeled categories from mapLocationCategoriesOnReceive', () => {
    const categories: ILocationSqmCategory[] = [
      { area: 100, category: { code: '2', description: 'A' } },
      { area: 200, category: { code: '1', description: 'B' } }
    ];

    unitConversionPipe.transform.mockImplementation((value: number) => value);
    helperService.setLabelOnEntity.mockImplementation(category => category);

    const result = service.mapLocationCategoriesOnReceive(categories, SQM_VALUE);
    expect(result).toEqual([
      { area: 200, areaSqf: null, displayedArea: 200, editedIn: null, category: { code: '1', description: 'B', label: { code: '1', description: 'B' } } },
      { area: 100, areaSqf: null, displayedArea: 100, editedIn: null, category: { code: '2', description: 'A', label: { code: '2', description: 'A' } } }
    ]);
  });

  it('should return empty from mapLocationCategoriesOnReceive, if not valid', () => {
    const result = service.mapLocationCategoriesOnReceive(<any>null, '');
    expect(result).toEqual([]);
  });

  it('should get total unmapped space', () => {
    const locationSqmData: ILocationSqmInfo = {
      unmappedSpace: 20
    };
    const result = service.getTotalUnmappedSpace(locationSqmData);
    expect(result).toBe(20);
  });

  it('should map and transform other FOH sqm data from mapOtherFohSqmOnReceive', () => {
    const otherFohSqm: IOtherFohSqm = {
      marketingPromotions: 100,
      cashPos: 200,
      walkway: 300
    };

    unitConversionPipe.transform.mockImplementation(value => value);

    const result = service.mapOtherFohSqmOnReceive(otherFohSqm, SQM_VALUE);
    expect(result).toEqual({
      marketingPromotions: 100,
      marketingPromotionsSqf: null,
      marketingPromotionsDisplayed: 100,
      marketingPromotionsEditedIn: null,
      cashPos: 200,
      cashPosSqf: null,
      cashPosDisplayed: 200,
      cashPosEditedIn: null,
      walkway: 300,
      walkwaySqf: null,
      walkwayDisplayed: 300,
      walkwayEditedIn: null,
    });
  });

  it('should map and transform BOH sqm data from mapBohSqmOnReceive', () => {
    const bohSqm: IBohSqm = { storage: 500 };

    unitConversionPipe.transform.mockImplementation(value => value);

    const result = service.mapBohSqmOnReceive(bohSqm, SQM_VALUE);
    expect(result).toEqual({
      storage: 500,
      storageSqf: null,
      storageDisplayed: 500,
      storageEditedIn: null,
    });
  });

  it('should calculate total sqm from getTotalSqm', () => {
    const locationSqmData: ILocationSqmInfo = {
      locationSqmCategories: [{ area: 100 }, { area: 200 }],
      otherFohSqm: { cashPos: 50, marketingPromotions: 50, walkway: 50 },
      bohSqm: { storage: 100 },
      unmappedSpace: 20
    };

    service.getTotalCategories = jest.fn().mockReturnValue(300);
    service.getOtherFoh = jest.fn().mockReturnValue(150);
    service.getTotalBoh = jest.fn().mockReturnValue(100);
    service.getTotalUnmappedSpace = jest.fn().mockReturnValue(20);

    const result = service.getTotalSqm(locationSqmData);
    expect(result).toBe(570);
  });

  it('should calculate total categories area from getTotalCategories', () => {
    const locationSqmData: ILocationSqmInfo = {
      locationSqmCategories: [{ area: 100 }, { area: 200 }]
    };

    const result = service.getTotalCategories(locationSqmData);
    expect(result).toBe(300);
  });

  it('should calculate total other FOH sqm from getOtherFoh', () => {
    const locationSqmData: ILocationSqmInfo = {
      otherFohSqm: { cashPos: 50, marketingPromotions: 50, walkway: 50 }
    };

    const result = service.getOtherFoh(locationSqmData);
    expect(result).toBe(150);
  });

  it('should get total BOH sqm storage from getTotalBoh', () => {
    const locationSqmData: ILocationSqmInfo = {
      bohSqm: { storage: 100 }
    };

    const result = service.getTotalBoh(locationSqmData);
    expect(result).toBe(100);
  });

  it('should transform unmapped space from mapValueOnReceive', () => {
    unitConversionPipe.transform.mockImplementation((value) => value);

    const result = service.mapValueOnReceive(500, 'm2');
    expect(result).toBe(500);
  });

  it('should transform location sqm categories to save from mapLocationSqmCategoriesOnSave', () => {
    const categories: ILocationSqmCategory[] = [
      { category: { code: '1', description: 'Description 1' }, area: 100 }
    ];

    unitConversionPipe.transform.mockImplementation((value) => value);

    const result = service.mapLocationSqmCategoriesOnSave(categories, SQM_VALUE);
    expect(result).toEqual([
      {
        category: { code: '1', description: 'Description 1' },
        area: 100,
        areaSqf: null,
      }
    ]);
  });

  it('should transform other FOH SQM fields to save from mapOtherFohSqmOnSave', () => {
    const otherFoh: IOtherFohSqm = {
      marketingPromotions: 100,
      cashPos: 50,
      walkway: 25
    };

    unitConversionPipe.transform.mockImplementation((value) => value);

    const result = service.mapOtherFohSqmOnSave(otherFoh, SQM_VALUE);
    expect(result).toEqual({
      marketingPromotions: 100,
      marketingPromotionsSqf: null,
      cashPos: 50,
      cashPosSqf: null,
      walkway: 25,
      walkwaySqf: null,
    });
  });

  it('should transform BOH SQM fields to save from mapBohSqmOnSave', () => {
    const bohSqm: IBohSqm = { storage: 300 };

    unitConversionPipe.transform.mockImplementation((value) => value);

    const result = service.mapBohSqmOnSave(bohSqm, SQM_VALUE);
    expect(result).toEqual({
      storage: 300,
      storageSqf: null,
    });
  });

  it('should transform unmapped space to save from mapValueOnSave', () => {
    unitConversionPipe.transform.mockImplementation((value) => value);

    const result = service.mapValueOnSave(500, SQM_VALUE);
    expect(result).toBe(500);
  });

  it('should map location details with transformed shop size from mapLocationDetailsOnReceive', () => {
    const locationDetails: ILocationDetails = {
      shopSize: {
        totalCommercialSpace: 1000,
        totalContractualSpace: 500
      },
      locationOperationalSize: {
        totalOperationalSpace: 1000
      }
    };

    unitConversionPipe.transform.mockImplementation((value) => value);

    const result = service.mapLocationDetailsOnReceive(locationDetails, SQM_VALUE);
    expect(result).toEqual({
      shopSize: {
        totalCommercialSpace: 1000,
        totalCommercialSpaceSqf: null,
        totalContractualSpace: 500,
        totalContractualSpaceSqf: null,
      },
      locationOperationalSize: {
        totalOperationalSpace: 1000,
        totalOperationalSpaceSqf: null,
      }
    });
  });

  it('should keep canonical duals and fall back to shopSize when operational companions are missing', () => {
    const locationDetails: ILocationDetails = {
      shopSize: {
        totalCommercialSpace: 100.25,
        totalCommercialSpaceSqf: 1079.08,
        totalContractualSpace: 50,
        totalContractualSpaceSqf: 538.2,
      },
      locationOperationalSize: undefined,
    };

    const result = service.mapLocationDetailsOnReceive(locationDetails, 'SQF');
    expect(result.shopSize.totalCommercialSpace).toBe(100.25);
    expect(result.shopSize.totalCommercialSpaceSqf).toBe(1079.08);
    expect(service.getOperationalDisplayValue(result, 'SQF')).toBe(1079.08);
  });

  it('should prefer locationOperationalSize duals from sizes API (no shopSize on payload)', () => {
    // Shape from GET /api/sm/sizes/{id}?effectiveDate=… — operational duals live under location.
    const locationDetails: ILocationDetails = {
      totalContractualSpace: 200,
      totalContractualSpaceSqf: 2152.78,
      locationOperationalSize: {
        locationId: 2546,
        totalOperationalSpace: 2.04,
        totalOperationalSpaceSqf: 22,
        effectiveDate: '2023-07-27',
      },
    } as ILocationDetails;

    const result = service.mapLocationDetailsOnReceive(locationDetails, 'SQF');
    expect(result.shopSize.totalCommercialSpace).toBe(2.04);
    expect(result.shopSize.totalCommercialSpaceSqf).toBe(22);
    expect(service.getOperationalDisplayValue(result, 'SQF')).toBe(22);
    expect(service.getOperationalDisplayValue(result, 'SQM')).toBe(2.04);
  });

  it('should map location details for saving with transformed shop size from mapLocationDetailsOnSave', () => {
    const locationDetails: ILocationDetails = {
      shopSize: {
        totalCommercialSpace: 1000,
        totalContractualSpace: 500
      },
      locationOperationalSize: {
        totalOperationalSpace: 1000
      }
    };

    unitConversionPipe.transform.mockImplementation((value) => value);

    const result = service.mapLocationDetailsOnSave(locationDetails, 'm2');
    expect(result).toEqual({
      shopSize: {
        totalCommercialSpace: 1000,
        totalContractualSpace: 500
      },
      locationOperationalSize: {
        totalOperationalSpace: 1000
      }
    });
  });

  it('should update all sqm totals with correctly rounded values', () => {
    const locationDetails: ILocationSqmInfo = {
    };
    jest.spyOn(service, 'getTotalCategories').mockReturnValue(12.345);
    jest.spyOn(service, 'getOtherFoh').mockReturnValue(7.891);
    jest.spyOn(service, 'getTotalBoh').mockReturnValue(5.123);
    jest.spyOn(service, 'getTotalUnmappedSpace').mockReturnValue(3.456);
    jest.spyOn(service, 'getTotalSqm').mockReturnValue(28.815);


    service.updateRetailTotals(locationDetails);

    expect(locationDetails.totalCategorySpace).toBe(12.35);
    expect(locationDetails.totalOtherSqm).toBe(7.89);
    expect(locationDetails.totalBackOfHouseSqm).toBe(5.12);
    expect(locationDetails.unmappedSpaceDisplayed).toBe(3.46);
    expect(locationDetails.totalFrontOfHouseSqm).toBe(20.24);
    expect(locationDetails.totalSqm).toBe(28.82);
  });

  describe('updateFBTotals', () => {
    let mockLocationSqmData: ILocationSqmInfo;

    beforeEach(() => {
      jest.spyOn(service, 'getTotalUnmappedSpace').mockReturnValue(2.345);

      mockLocationSqmData = {
        sizeValues: [
          {
            property: { type: LOCATION_SIZE_PROPERTY_TYPES.FOH, total: false }, propertyValue: '10',
          },
          {
            property: { type: LOCATION_SIZE_PROPERTY_TYPES.FOH, total: false }, propertyValue: '5.5',
          },
          {
            property: { type: LOCATION_SIZE_PROPERTY_TYPES.FOH, total: true, propertyGroup: { code: LOCATION_SIZE_PROPERTY_TYPES.FOH } }, propertyValue: 20,
          },
          {
            property: { type: LOCATION_SIZE_PROPERTY_TYPES.BOH, total: false }, propertyValue: '3.9',
          },
          {
            property: { type: LOCATION_SIZE_PROPERTY_TYPES.BOH, total: false }, propertyValue: '2.1',
          },
          {
            property: { type: LOCATION_SIZE_PROPERTY_TYPES.BOH, total: true, propertyGroup: { code: LOCATION_SIZE_PROPERTY_TYPES.BOH } }, propertyValue: 7.77,
          },
        ]
      } as ILocationSqmInfo;
    });

    test('should calculate detailed totals correctly', () => {
      service.updateFbTotals(mockLocationSqmData);

      expect(mockLocationSqmData.totalFrontOfHouseSqm).toBe(35.5);
      expect(mockLocationSqmData.totalBackOfHouseSqm).toBe(13.77);
      expect(mockLocationSqmData.unmappedSpaceDisplayed).toBe(2.35);
      expect(mockLocationSqmData.totalSqm).toBeCloseTo(35.5 + 13.77 + 2.35, 2);
    });
  });

  describe('normalize', () => {
    test('should remove non-letter characters and make string lowercase', () => {
      expect(service.normalize('Abc123!@#Def')).toBe('abcdef');
    });

    test('should handle an empty string', () => {
      expect(service.normalize('')).toBe('');
    });

    test('should handle only symbols', () => {
      expect(service.normalize('!@#$%^')).toBe('');
    });

    test('should handle strings with spaces and mixed case', () => {
      expect(service.normalize('He llo W ORLD')).toBe('helloworld');
    });
  });


  describe('mapLocationSqmDataOnReceive', () => {
    let mockResp: ILocationSqmInfo;

    beforeEach(() => {
      jest.spyOn(service, 'mapValueOnReceive').mockImplementation((v) => v);
      jest.spyOn(service, 'mapLocationCategoriesOnReceive').mockImplementation((v) => v);
      jest.spyOn(service, 'mapOtherFohSqmOnReceive').mockImplementation((v) => v);
      jest.spyOn(service, 'mapBohSqmOnReceive').mockImplementation((v) => v);
      jest.spyOn(service, 'mapLocationDetailsOnReceive').mockImplementation((v) => v);

      mockResp = {
        sizeValues: [
          {
            id: 1,
            property: { type: LOCATION_SIZE_PROPERTY_TYPES.CATEGORY, name: 'CatName' },
            propertyValue: 100,
          },
          {
            id: 2,
            property: { type: LOCATION_SIZE_PROPERTY_TYPES.OTHER, name: 'OtherFohName' },
            propertyValue: 22,
          },
          {
            id: 3,
            property: { type: LOCATION_SIZE_PROPERTY_TYPES.BOH, name: 'BackOfHouseName' },
            propertyValue: 33,
          },
        ],
        unmappedSpace: 5,
        location: {},
      } as ILocationSqmInfo;
    });

    it('should map values correctly for retail', () => {
      const isBusinessTypeFB = false;
      const result = service.mapLocationSqmDataOnReceive(mockResp, isBusinessTypeFB, SQM_VALUE);

      expect(service.mapLocationCategoriesOnReceive).toHaveBeenCalled();
      expect(service.mapOtherFohSqmOnReceive).toHaveBeenCalled();
      expect(service.mapBohSqmOnReceive).toHaveBeenCalled();

      expect(result.locationSqmCategories).toEqual(expect.any(Array));
      expect(result.otherFohSqm).toBeDefined();
      expect(result.bohSqm).toBeDefined();

      for (let i = 0; i < result.sizeValues.length; i++) {
        expect(result.sizeValues[i].propertyValue).toBe(mockResp.sizeValues[i].propertyValue);
      }
    });

    it('should set displayedValue for each sizeValue if isBusinessTypeFB', () => {
      const result = service.mapLocationSqmDataOnReceive(mockResp, true, SQM_VALUE);

      for (let i = 0; i < result.sizeValues.length; i++) {
        expect(result.sizeValues[i].displayedValue).toBe(mockResp.sizeValues[i].propertyValue);
      }
    });

    it('should map location and unmappedSpace on output', () => {
      const result = service.mapLocationSqmDataOnReceive(mockResp, false, SQM_VALUE);
      expect(result.location).toBeDefined();
      expect(result.unmappedSpace).toBe(5);
      expect(result.unmappedSpaceDisplayed).toBe(5);
    });

    it('should pick SQF companions without converting', () => {
      mockResp.sizeValues = [
        {
          id: 1,
          property: { type: LOCATION_SIZE_PROPERTY_TYPES.CATEGORY, name: 'Tobacco', code: '10' } as any,
          propertyValue: 89,
          propertyValueSqf: 957.99,
        },
      ];
      mockResp.unmappedSpace = 496;
      mockResp.unmappedSpaceSqf = 5338.9;
      mockResp.totalSqm = 2688;
      mockResp.totalSqf = 28933.39;

      jest.spyOn(service, 'mapLocationCategoriesOnReceive').mockRestore();
      jest.spyOn(service, 'mapOtherFohSqmOnReceive').mockRestore();
      jest.spyOn(service, 'mapBohSqmOnReceive').mockRestore();
      jest.spyOn(service, 'mapLocationDetailsOnReceive').mockImplementation(v => v);

      const result = service.mapLocationSqmDataOnReceive(mockResp, false, 'SQF');

      expect(result.sizeValues[0].displayedValue).toBe(957.99);
      expect(result.unmappedSpaceDisplayed).toBe(5338.9);
      expect(result.totalSqm).toBe(2688);
      expect(result.totalSqf).toBe(28933.39);
    });

    it('should map only location when missing sizeValues', () => {
      const resp = _cloneDeep(mockResp);
      resp.sizeValues = undefined;
      const result = service.mapLocationSqmDataOnReceive(resp, false, SQM_VALUE);

      expect(result.location).toBeDefined();
    });
  });
});
