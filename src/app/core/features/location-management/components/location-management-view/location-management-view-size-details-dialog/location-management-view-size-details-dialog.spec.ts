import { LocationManagementViewSizeDetailsDialogComponent } from './location-management-view-size-details-dialog.component';
import { of } from 'rxjs';
import { HttpResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ILocationSizeValue, ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { LOCATION_SIZE_PROPERTY_TYPES } from 'app/shared/constants/right-panel-reasons.constants';
import { LocationSizeOverviewService } from 'app/core/features/location-size/services/location-size-overview.service';
import { LocationSizeDataMappingService } from 'app/core/features/location-size/services/location-size-data-mapping.service';
import { LocationSizePanelService } from 'app/core/features/location-size/services/location-size-panel.service';
import { UnitsOfMeasureService } from 'app/shared/components/units-of-measure/units-of-measure.service';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { OTHER_FOH_FIELDS } from 'app/shared/constants/other-foh-sqm-fields.constants';
import { BOH_FIELDS } from 'app/shared/constants/boh-fields.constants';
import { UnitSymbolPipe } from 'app/shared/pipes/unit-symbol.pipe';
import { UnitConversionPipe } from 'app/shared/pipes/unit-conversion.pipe';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCheck } from '@fortawesome/free-solid-svg-icons';

describe('LocationManagementViewSizeDetailsDialogComponent', () => {
    let component: LocationManagementViewSizeDetailsDialogComponent;
    let fixture: ComponentFixture<LocationManagementViewSizeDetailsDialogComponent>;
    let mockLocationSizeOverviewService: any;
    let mockLocationSizeDataMappingService: any;
    let mockUnitsOfMeasureService: any;
    let mockLocationSizePanelService: any;

    const mockDialogData = {
        locationId: 2548,
        isBusinessTypeFB: false,
        unitOfMeasure: 'SQM_VALUE'
    };

    const mockSizeValues: ILocationSizeValue[] = [
        {
            id: 1,
            sizeId: 5353,
            property: {
                id: 2,
                propertyGroup: {
                    id: 1,
                    businessType: 'Retail',
                    code: 'FoH',
                    name: 'Retail FoH',
                    description: 'SQM property group containing all Front of House attributes'
                },
                name: 'Marketing/Promotions',
                type: LOCATION_SIZE_PROPERTY_TYPES.OTHER,
                uiRank: 2,
                visible: true,
                total: false
            },
            propertyValue: 99
        },
        {
            id: 2,
            sizeId: 5353,
            property: {
                id: 10,
                propertyGroup: {
                    id: 1,
                    businessType: 'Retail',
                    code: 'FoH',
                    name: 'Retail FoH',
                    description: 'SQM property group containing all Front of House attributes'
                },
                name: 'Toys',
                type: LOCATION_SIZE_PROPERTY_TYPES.CATEGORY,
                uiRank: 10,
                visible: true,
                total: false,
                connectionFk: 8
            },
            propertyValue: 44
        },
        {
            id: 3,
            sizeId: 5353,
            property: {
                id: 19,
                propertyGroup: {
                    id: 2,
                    businessType: 'Retail',
                    code: 'BoH',
                    name: 'Retail BoH',
                    description: 'SQM property group containing all Back of House attributes'
                },
                name: 'Storage',
                type: LOCATION_SIZE_PROPERTY_TYPES.BOH,
                uiRank: 10001,
                visible: true,
                total: false
            },
            propertyValue: 120
        }
    ];

    const mockLocationSqmData: ILocationSqmInfo = {
        id: 5353,
        location: {
            id: 2548,
            globalName: 'TestWD2',
            shopSize: {
                totalCommercialSpace: 1000
            }
        },
        effectiveDate: '2025-09-30',
        totalSqm: 955,
        totalBohSqm: 120,
        totalFohSqm: 705,
        unmappedSpace: 130,
        unmappedSpaceReason: 'TOS_System_update',
        changeReason: 'Refurbishment',
        dataAccuracyStatus: 'Unverified',
        sizeValues: mockSizeValues,
        fieldsWithErrors: {},
        locationSqmCategories: [],
        otherFohSqm: {},
        bohSqm: {}
    };

    beforeEach(async () => {
        mockLocationSizeOverviewService = {
            getLocationSize: jest.fn().mockReturnValue(of(new HttpResponse({ body: mockLocationSqmData })))
        };

        mockLocationSizeDataMappingService = {
            mapLocationCategoriesOnReceive: jest.fn(),
            mapOtherFohSqmOnReceive: jest.fn(),
            mapBohSqmOnReceive: jest.fn(),
            mapValueOnReceive: jest.fn(),
            mapLocationDetailsOnReceive: jest.fn(),
            getTotalCategories: jest.fn(),
            getOtherFoh: jest.fn(),
            getTotalBoh: jest.fn(),
            getTotalUnmappedSpace: jest.fn(),
            getTotalSqm: jest.fn(),
            getOperationalDisplayValue: jest.fn().mockReturnValue(500),
            computeDifference: jest.fn(),
            getDisplayClass: jest.fn(),
            updateFbTotals: jest.fn()
        };

        mockUnitsOfMeasureService = {
            getUnitOfMeasure: jest.fn().mockReturnValue(of(new HttpResponse({ body: 'SQM_VALUE' }))),
            getCurrentUnitOfMeasure: jest.fn().mockReturnValue('SQM_VALUE')
        };

        mockLocationSizePanelService = {
            computeDifference: jest.fn(),
            getDisplayClass: jest.fn()
        };

        await TestBed.configureTestingModule({
            imports: [MatDialogModule, LocationManagementViewSizeDetailsDialogComponent, UnitSymbolPipe, FontAwesomeModule],
            providers: [
                DatePipe,
                DecimalPipe,
                UnitConversionPipe,
                { provide: LocationSizeOverviewService, useValue: mockLocationSizeOverviewService },
                { provide: LocationSizeDataMappingService, useValue: mockLocationSizeDataMappingService },
                { provide: UnitsOfMeasureService, useValue: mockUnitsOfMeasureService },
                { provide: MAT_DIALOG_DATA, useValue: mockDialogData },
                { provide: LocationSizePanelService, useValue: mockLocationSizePanelService }
            ],
            schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faCheck);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationManagementViewSizeDetailsDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should get current unit of measure on init', () => {
        expect(mockUnitsOfMeasureService.getUnitOfMeasure).toHaveBeenCalled();
        expect(component.unitOfMeasure).toBe('SQM_VALUE');
    });

    describe('convertNewResponseToLegacyStructure', () => {
        it('should prioritize existing locationSqmCategories when they contain data', () => {
            const resp = {
                ...mockLocationSqmData,
                sizeValues: mockSizeValues,
                locationSqmCategories: [
                    { id: 1, category: { id: 2, code: '2', description: 'Tobacco' }, area: 92, displayedArea: 92 }
                ]
            };
            const spy = jest.spyOn((component as any), 'applyCommonMapping').mockReturnValue(resp);

            const result = (component as any).convertNewResponseToLegacyStructure(resp);

            expect(spy).toHaveBeenCalledWith(resp);
            expect(result).toBe(resp);
        });

        it('should convert from sizeValues when locationSqmCategories has no data', () => {
            const resp = {
                ...mockLocationSqmData,
                sizeValues: mockSizeValues,
                locationSqmCategories: [{ id: 1, category: { id: 2, code: '2', description: 'Tobacco' }, area: 0, displayedArea: 0 }]
            };
            const spy = jest.spyOn((component as any), 'applyCommonMapping').mockReturnValue(resp);

            (component as any).convertNewResponseToLegacyStructure(resp);

            expect(spy).toHaveBeenCalledWith(expect.objectContaining({
                locationSqmCategories: expect.arrayContaining([
                    expect.objectContaining({
                        category: expect.objectContaining({ id: 8, code: '8', description: 'Toys' }),
                        area: 44,
                        displayedArea: 44
                    })
                ]),
                otherFohSqm: expect.objectContaining({
                    marketingPromotions: 99,
                    marketingPromotionsDisplayed: 99
                }),
                bohSqm: expect.objectContaining({
                    storage: 120,
                    storageDisplayed: 120
                })
            }));
        });

        it('should convert from sizeValues when locationSqmCategories is empty', () => {
            const resp = {
                ...mockLocationSqmData,
                sizeValues: mockSizeValues,
                locationSqmCategories: []
            };
            const spy = jest.spyOn((component as any), 'applyCommonMapping').mockReturnValue(resp);

            (component as any).convertNewResponseToLegacyStructure(resp);

            expect(spy).toHaveBeenCalledWith(expect.objectContaining({
                locationSqmCategories: expect.arrayContaining([
                    expect.objectContaining({
                        category: expect.objectContaining({ id: 8, code: '8', description: 'Toys' }),
                        area: 44,
                        displayedArea: 44
                    })
                ])
            }));
        });

        it('should handle sizeValues with null properties', () => {
            const resp = {
                ...mockLocationSqmData,
                sizeValues: [
                    { id: 1, sizeId: 5353, property: null, propertyValue: 99 }
                ]
            };
            const spy = jest.spyOn((component as any), 'applyCommonMapping').mockReturnValue(resp);

            (component as any).convertNewResponseToLegacyStructure(resp);

            expect(spy).not.toHaveBeenCalled();
        });
    });

    describe('applyCommonMapping', () => {
        it('should apply common mapping to all fields', () => {
            const resp = {
                ...mockLocationSqmData,
                locationSqmCategories: [{ id: 1, category: { id: 2 }, area: 100 }],
                otherFohSqm: { marketingPromotions: 50 },
                bohSqm: { storage: 75 },
                unmappedSpace: 25,
                location: { id: 2548 }
            };

            mockLocationSizeDataMappingService.mapLocationCategoriesOnReceive.mockReturnValue([{ mapped: 'category' }]);
            mockLocationSizeDataMappingService.mapOtherFohSqmOnReceive.mockReturnValue({ mapped: 'otherFoh' });
            mockLocationSizeDataMappingService.mapBohSqmOnReceive.mockReturnValue({ mapped: 'boh' });
            mockLocationSizeDataMappingService.mapValueOnReceive.mockReturnValue(30);
            mockLocationSizeDataMappingService.mapLocationDetailsOnReceive.mockReturnValue({ mapped: 'location' });

            const result = (component as any).applyCommonMapping(resp);

            expect(result).toEqual({
                ...resp,
                locationSqmCategories: [{ mapped: 'category' }],
                otherFohSqm: { mapped: 'otherFoh' },
                bohSqm: { mapped: 'boh' },
                unmappedSpace: 30,
                unmappedSpaceDisplayed: 30,
                location: { mapped: 'location' }
            });
        });
    });

    describe('mapProperty', () => {
        it('should map Other FoH property using field constants', () => {
            const otherFohSqm = {};
            const propertyName = 'Marketing/Promotions';
            const propertyValue = 99;

            (component as any).mapProperty(otherFohSqm, propertyName, OTHER_FOH_FIELDS, propertyValue);

            expect(otherFohSqm).toEqual({
                marketingPromotions: 99,
                marketingPromotionsDisplayed: 99
            });
        });

        it('should handle property name with special characters', () => {
            const otherFohSqm = {};
            const propertyName = 'Cash/POS';
            const propertyValue = 100;

            (component as any).mapProperty(otherFohSqm, propertyName, OTHER_FOH_FIELDS, propertyValue);

            expect(otherFohSqm).toEqual({
                cashPos: 100,
                cashPosDisplayed: 100
            });
        });

        it('should handle null or undefined propertyValue', () => {
            const otherFohSqm = {};
            const propertyName = 'Marketing/Promotions';

            (component as any).mapProperty(otherFohSqm, propertyName, OTHER_FOH_FIELDS, null);
            expect(otherFohSqm).toEqual({
                marketingPromotions: null,
                marketingPromotionsDisplayed: null
            });

            (component as any).mapProperty(otherFohSqm, propertyName, OTHER_FOH_FIELDS, undefined);
            expect(otherFohSqm).toEqual({
                marketingPromotions: 0,
                marketingPromotionsDisplayed: 0
            });
        });

        it('should map BoH property using field constants', () => {
            const bohSqm = {};
            const propertyName = 'Storage';
            const propertyValue = 120;

            (component as any).mapProperty(bohSqm, propertyName, BOH_FIELDS, propertyValue);

            expect(bohSqm).toEqual({
                storage: 120,
                storageDisplayed: 120
            });
        });

        it('should handle null or undefined propertyValue', () => {
            const bohSqm = {};
            const propertyName = 'Storage';

            (component as any).mapProperty(bohSqm, propertyName, BOH_FIELDS, null);
            expect(bohSqm).toEqual({
                storage: null,
                storageDisplayed: null
            });
        });
    });

    describe('updateDifference', () => {
        it('should compute and update displayedDifference using unit-aware operational display', () => {
            component.unitOfMeasure = 'SQF';
            component.locationSqmData = {
                location: {
                    shopSize: {
                        totalCommercialSpace: 51.1,
                        totalCommercialSpaceSqf: 550,
                    },
                    locationOperationalSize: {
                        totalOperationalSpace: 51.1,
                        totalOperationalSpaceSqf: 550,
                    },
                },
                totalSqm: 765
            } as any;

            mockLocationSizeDataMappingService.getOperationalDisplayValue.mockReturnValue(550);
            mockLocationSizePanelService.computeDifference.mockReturnValue('(-215.00)');
            mockLocationSizePanelService.getDisplayClass.mockReturnValue('negative');

            (component as any).updateDifference();

            expect(mockLocationSizeDataMappingService.getOperationalDisplayValue).toHaveBeenCalledWith(
                component.locationSqmData.location,
                'SQF',
            );
            expect(mockLocationSizePanelService.computeDifference).toHaveBeenCalledWith(550, 765);
            expect(component.displayedDifference).toBe('(-215.00)');
            expect(component.displayedDifferenceClass).toBe('negative');
            expect(component.totalOperationalDisplay).toBe(550);
        });
    });

    describe('ngOnInit', () => {
        it('should call getLocationSizeData on init', () => {
            const spy = jest.spyOn((component as any), 'getLocationSizeData');
            component.ngOnInit();
            expect(spy).toHaveBeenCalled();
        });
    });

    describe('Property type constants usage', () => {
        it('should use LOCATION_SIZE_PROPERTY_TYPES constants correctly', () => {
            expect(LOCATION_SIZE_PROPERTY_TYPES.CATEGORY).toBe('Category');
            expect(LOCATION_SIZE_PROPERTY_TYPES.OTHER).toBe('Other');
            expect(LOCATION_SIZE_PROPERTY_TYPES.BOH).toBe('BoH');
        });
    });

    describe('Error handling', () => {
        it('should handle API errors gracefully', () => {
            mockLocationSizeOverviewService.getLocationSize.mockReturnValue(of(new HttpResponse({
                body: null,
                status: 404
            })));

            expect(() => (component as any).getLocationSizeData()).not.toThrow();
        });

        it('should handle null response body', () => {
            mockLocationSizeOverviewService.getLocationSize.mockReturnValue(of(new HttpResponse({
                body: null
            })));

            expect(() => (component as any).getLocationSizeData()).not.toThrow();
        });
    });

    describe('updateFBTotals', () => {
        it('should call updateFbTotals for FB', async () => {
            const fbTotalsSpy = jest.spyOn(mockLocationSizeDataMappingService,'updateFbTotals');
            component.isBusinessTypeFB = true;

            component.updateTotals();
            await Promise.resolve();

            expect(fbTotalsSpy).toHaveBeenCalled();
        });
    });
});
