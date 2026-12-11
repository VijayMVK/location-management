import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { LocationSizePanelFbComponent } from './location-size-panel-fb.component';
import { ILocationSqmInfo } from 'app/shared/models/location-sqm-info.model';
import { RIGHT_PANEL_OPENING_MODS } from 'app/shared/constants/right-panel-opening-mods.constants';
import { UNMAPPED_SPACE_FORMULA_TOOLTIP } from 'app/shared/constants/location-management-messages.constants';
import { UNMAPPED_SPACE_FIELDS } from 'app/shared/constants/unmapped-space-fields.constants';
import { LocationSizeOverviewUnmappedSpaceEditComponent } from '../location-size-overview-unmapped-space-edit/location-size-overview-unmapped-space-edit.component';
import { LocationSizeOverviewUnmappedSpaceViewComponent } from '../location-size-overview-unmapped-space-view/location-size-overview-unmapped-space-view.component';
import { LocationSizePropertiesEditModeComponent } from '../location-size-properties-edit-mode/location-size-properties-edit-mode.component';
import { LocationSizePropertiesViewModeComponent } from '../location-size-properties-view-mode/location-size-properties-view-mode.component';
import { LocationSizeOverviewEditableInputComponent } from '../location-size-overview-editable-input/location-size-overview-editable-input.component';
import { LOCATION_SIZE_PROPERTY_TYPES } from 'app/shared/constants/right-panel-reasons.constants';
import { UnitSymbolPipe } from 'app/shared/pipes/unit-symbol.pipe';
import { IsReasonVisiblePipe } from 'app/shared/pipes/is-reason-visible.pipe';
import { RemoveSpacesPipe } from 'app/shared/pipes/remove-spaces.pipe';
import { IsShopSizeDisabledPipe } from 'app/shared/pipes/is-shop-size-disabled.pipe';
import { GetColorPipe } from 'app/shared/pipes/get-color.pipe';
import { GetDescriptionPipe } from 'app/shared/pipes/get-description.pipe';
import { GetTooltipPipe } from 'app/shared/pipes/get-tooltip.pipe';
import { IsTradingOrNonTradingAreaPipe } from 'app/shared/pipes/is-trading-or-non-trading-area.pipe';
import { EditableInputFieldPropertyPipe } from 'app/shared/pipes/editable-input-field-property.pipe';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { LocationSizeOverviewEditableInputService } from 'app/core/features/location-size/services/location-size-overview-editable-input.service';

describe('LocationSizePanelFbComponent', () => {
    let component: LocationSizePanelFbComponent;
    let fixture: ComponentFixture<LocationSizePanelFbComponent>;

    const mockLocationSqmData: ILocationSqmInfo = {
        location: {
            id: 1,
            globalName: 'Test Location',
            globalCode: 'TEST001',
            localStoreCodeFB: '123',
            hfmShopCode: '456',
            locationStatus: 'Open',
            locationType: 'Trading area',

        },
        effectiveDate: '2025-01-01',
        totalSqm: 100.5,
        totalFrontOfHouseSqm: 80.25,
        totalBackOfHouseSqm: 20.25,
        unmappedSpace: 15,
        unmappedSpaceDisplayed: 15,
        unmappedSpaceReason: 'Test reason',
        locationSqmCategories: [],
        otherFohSqm: {},
        bohSqm: {},
        sizeValues: [
            {
                id: 1,
                sizeId: 100,
                property: {
                    id: 1,
                    name: 'Marketing/Promotions',
                    type: 'Other',
                    propertyGroup: {
                        id: 1,
                        code: 'FoH',
                        name: 'Retail FoH',
                        businessType: 'Retail'
                    },
                    uiRank: 2,
                    visible: true,
                    total: false
                },
                propertyValue: 99
            },
            {
                id: 2,
                sizeId: 100,
                property: {
                    id: 2,
                    name: 'Storage',
                    type: 'BoH',
                    propertyGroup: {
                        id: 2,
                        code: 'BoH',
                        name: 'Retail BoH',
                        businessType: 'Retail'
                    },
                    uiRank: 10001,
                    visible: true,
                    total: false
                },
                propertyValue: 50
            }
        ]
    };

    const mockInitialSqmData: ILocationSqmInfo = {
        ...mockLocationSqmData,
        totalSqm: 100
    };

    const mockPreviousPeriodLocationSqmData: ILocationSqmInfo = {
        ...mockLocationSqmData,
        totalSqm: 95
    };

    const mockUnmappedSpaceReasonsOptions: string[] = [
        'Reason 1',
        'Reason 2',
        'Reason 3'
    ];

    beforeEach(async () => {
        const mockLocationManagementPermissionsService = {
            getMostPermissiveRoleAvailable: jest.fn()
        };

        await TestBed.configureTestingModule({
            imports: [
                LocationSizePanelFbComponent,
                UnitSymbolPipe,
                LocationSizeOverviewUnmappedSpaceEditComponent,
                LocationSizeOverviewUnmappedSpaceViewComponent,
                LocationSizeOverviewEditableInputComponent,
                LocationSizePropertiesEditModeComponent,
                LocationSizePropertiesViewModeComponent,
                EditableInputFieldPropertyPipe,
                IsReasonVisiblePipe,
                RemoveSpacesPipe,
                GetTooltipPipe,
                IsShopSizeDisabledPipe,
                GetColorPipe,
                GetDescriptionPipe,
                IsTradingOrNonTradingAreaPipe,
                FormsModule,
                MatIconModule,
                MatTooltipModule,
                MatAutocompleteModule,
                MatFormFieldModule,
                MatInputModule,
                MatButtonModule,
                NoopAnimationsModule,
                HttpClientTestingModule
            ],
            providers: [
                { provide: LocationManagementPermissionsService, useValue: mockLocationManagementPermissionsService },
                LocationSizeOverviewEditableInputService
            ],
            schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationSizePanelFbComponent);
        component = fixture.componentInstance;
    });

    beforeEach(() => {
        component.currentOpeningMode = RIGHT_PANEL_OPENING_MODS.EDIT;
        component.currentSqmData = mockLocationSqmData;
        component.initialSqmData = mockInitialSqmData;
        component.unitOfMeasure = 'm²';
        component.previousPeriodLocationSqmData = mockPreviousPeriodLocationSqmData;
        component.unmappedSpaceReasonsOptions = mockUnmappedSpaceReasonsOptions;

        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize with correct default values', () => {
        expect(component.locationSizeUnmappedSpaceFields).toEqual(UNMAPPED_SPACE_FIELDS);
        expect(component.RIGHT_PANEL_OPENING_MODS).toBe(RIGHT_PANEL_OPENING_MODS);
        expect(component.UNMAPPED_SPACE_FORMULA_TOOLTIP).toBe(UNMAPPED_SPACE_FORMULA_TOOLTIP);
    });

    describe('Input Properties', () => {
        it('should accept openingMode input', () => {
            expect(component.currentOpeningMode).toBe(RIGHT_PANEL_OPENING_MODS.EDIT);
        });

        it('should accept locationSqmData input', () => {
            expect(component.currentSqmData).toEqual(mockLocationSqmData);
        });

        it('should accept initialSqmData input', () => {
            expect(component.initialSqmData).toEqual(mockInitialSqmData);
        });

        it('should accept unitOfMeasure input', () => {
            expect(component.unitOfMeasure).toBe('m²');
        });

        it('should accept previousPeriodLocationSqmData input', () => {
            expect(component.previousPeriodLocationSqmData).toEqual(mockPreviousPeriodLocationSqmData);
        });

        it('should accept unmappedSpaceReasonsOptions input', () => {
            expect(component.unmappedSpaceReasonsOptions).toEqual(mockUnmappedSpaceReasonsOptions);
        });
    });

    describe('Output Events', () => {
        it('should emit getReasons event', () => {
            jest.spyOn(component.getReasons, 'emit');
            const mockEvent = 'test search';

            component.getUnmappedSpaceReasons(mockEvent);

            expect(component.getReasons.emit).toHaveBeenCalledWith(mockEvent);
        });

        it('should emit valueChange event', () => {
            jest.spyOn(component.valueChange, 'emit');

            component.updateValue();

            expect(component.valueChange.emit).toHaveBeenCalledWith();
        });

        it('should emit fieldError event', () => {
            jest.spyOn(component.fieldError, 'emit');
            const mockError = { field: 'test', error: 'required' } as any;

            component.handleFieldError(mockError);

            expect(component.fieldError.emit).toHaveBeenCalledWith(mockError);
        });
    });

    describe('Template Rendering', () => {
        it('should render edit mode when openingMode is EDIT', () => {
            component.currentOpeningMode = RIGHT_PANEL_OPENING_MODS.EDIT;
            fixture.detectChanges();

            const compiled = fixture.nativeElement;
            expect(compiled.querySelector('jhi-location-size-overview-unmapped-space-edit')).toBeTruthy();
            expect(compiled.querySelector('jhi-location-size-overview-unmapped-space-view')).toBeFalsy();
        });

        it('should render view mode when openingMode is not EDIT', () => {
            component.currentOpeningMode = RIGHT_PANEL_OPENING_MODS.VIEW;
            fixture.detectChanges();

            const compiled = fixture.nativeElement;
            expect(compiled.querySelector('jhi-location-size-overview-unmapped-space-view')).toBeTruthy();
            expect(compiled.querySelector('jhi-location-size-overview-unmapped-space-edit')).toBeFalsy();
        });

        it('should display Total Location Size with correct value', () => {
            const compiled = fixture.nativeElement;
            const totalLocationSizeElement = compiled.querySelector('.red-underline');

            expect(totalLocationSizeElement).toBeTruthy();
            expect(totalLocationSizeElement.textContent).toContain('100.50');
        });

        it('should display Total Front Of House', () => {
            const compiled = fixture.nativeElement;
            const fohElements = compiled.querySelectorAll('.yellow-underline');
            const fohElement = fohElements[0];

            expect(fohElement).toBeTruthy();
            expect(fohElement.textContent).toContain('Total Front Of House (FoH):');
        });

        it('should display Total Back Of House', () => {
            const compiled = fixture.nativeElement;
            const bohElements = compiled.querySelectorAll('.yellow-underline');
            const bohElement = bohElements[1];

            expect(bohElement).toBeTruthy();
            expect(bohElement.textContent).toContain('Total Back Of House (BoH):');
        });

        it('should display Unmapped Space with correct value', () => {
            const compiled = fixture.nativeElement;
            const unmappedSpaceElement = compiled.querySelector('.purple-underline');

            expect(unmappedSpaceElement).toBeTruthy();
            expect(unmappedSpaceElement.textContent).toContain('15');
        });

        it('should display help icon with tooltip', () => {
            const compiled = fixture.nativeElement;
            const helpIcon = compiled.querySelector('mat-icon');

            expect(helpIcon).toBeTruthy();
            expect(helpIcon.textContent.trim()).toBe('add_circle_outline');
        });
    });

    describe('Form Integration', () => {
        it('should pass correct inputs to unmapped space edit component', () => {
            component.currentOpeningMode = RIGHT_PANEL_OPENING_MODS.EDIT;
            fixture.detectChanges();

            const compiled = fixture.nativeElement;
            const editComponent = compiled.querySelector('jhi-location-size-overview-unmapped-space-edit');

            expect(editComponent).toBeTruthy();
        });

        it('should pass correct inputs to unmapped space view component', () => {
            component.currentOpeningMode = RIGHT_PANEL_OPENING_MODS.VIEW;
            fixture.detectChanges();

            const compiled = fixture.nativeElement;
            const viewComponent = compiled.querySelector('jhi-location-size-overview-unmapped-space-view');

            expect(viewComponent).toBeTruthy();
        });
    });

    describe('Constants and Configuration', () => {
        it('should have correct RIGHT_PANEL_OPENING_MODS constant', () => {
            expect(component.RIGHT_PANEL_OPENING_MODS).toBe(RIGHT_PANEL_OPENING_MODS);
        });

        it('should have correct UNMAPPED_SPACE_FORMULA_TOOLTIP constant', () => {
            expect(component.UNMAPPED_SPACE_FORMULA_TOOLTIP).toBe(UNMAPPED_SPACE_FORMULA_TOOLTIP);
        });

        it('should initialize locationSizeUnmappedSpaceFields correctly', () => {
            expect(component.locationSizeUnmappedSpaceFields).toEqual(UNMAPPED_SPACE_FIELDS);
        });
    });

    describe('Event Handling', () => {
        it('should handle getUnmappedSpaceReasons with different event types', () => {
            jest.spyOn(component.getReasons, 'emit');
            component.getUnmappedSpaceReasons('search term');
            expect(component.getReasons.emit).toHaveBeenCalledWith('search term');
            component.getUnmappedSpaceReasons('');
            expect(component.getReasons.emit).toHaveBeenCalledWith('');
            component.getUnmappedSpaceReasons(null);
            expect(component.getReasons.emit).toHaveBeenCalledWith(null);
        });

        it('should handle updateValue with different parameters', () => {
            jest.spyOn(component.valueChange, 'emit');

            component.updateValue();

            expect(component.valueChange.emit).toHaveBeenCalledWith();
        });

        it('should handle handleFieldError with different error types', () => {
            jest.spyOn(component.fieldError, 'emit');
            const objectError = { field: 'test', error: 'required' } as any;
            component.handleFieldError(objectError);
            expect(component.fieldError.emit).toHaveBeenCalledWith(objectError);

            const stringError = 'Simple error message' as any;
            component.handleFieldError(stringError);
            expect(component.fieldError.emit).toHaveBeenCalledWith(stringError);
            component.handleFieldError(null);
            expect(component.fieldError.emit).toHaveBeenCalledWith(null);
        });
    });

    describe('Component Lifecycle', () => {
        it('should initialize correctly on component creation', () => {
            expect(component).toBeTruthy();
            expect(component.locationSizeUnmappedSpaceFields).toBeDefined();
            expect(component.RIGHT_PANEL_OPENING_MODS).toBeDefined();
            expect(component.UNMAPPED_SPACE_FORMULA_TOOLTIP).toBeDefined();
        });

        it('should handle input changes correctly', () => {
            const newLocationSqmData = { ...mockLocationSqmData, totalSqm: 200 };
            component.currentSqmData = newLocationSqmData;
            fixture.detectChanges();

            expect(component.currentSqmData.totalSqm).toBe(200);
        });
    });

    describe('Edge Cases', () => {
        it('should handle empty unmappedSpaceReasonsOptions', () => {
            component.unmappedSpaceReasonsOptions = [];
            fixture.detectChanges();

            expect(component.unmappedSpaceReasonsOptions).toEqual([]);
        });

        it('should handle null unmappedSpaceReasonsOptions', () => {
            component.unmappedSpaceReasonsOptions = null;
            fixture.detectChanges();

            expect(component.unmappedSpaceReasonsOptions).toBeNull();
        });

        it('should handle undefined unitOfMeasure', () => {
            component.unitOfMeasure = undefined;
            fixture.detectChanges();

            expect(component.unitOfMeasure).toBeUndefined();
        });

        it('should handle empty string unitOfMeasure', () => {
            component.unitOfMeasure = '';
            fixture.detectChanges();

            expect(component.unitOfMeasure).toBe('');
        });
    });

    describe('Properties Functionality', () => {
        it('should filter FoH properties correctly', () => {
            const fohProperties = component.fohProperties;
            expect(fohProperties.length).toBe(1);
            expect(fohProperties[0].property.propertyGroup.code).toBe('FoH');
            expect(fohProperties[0].property.name).toBe('Marketing/Promotions');
        });

        it('should filter BoH properties correctly', () => {
            const bohProperties = component.bohProperties;
            expect(bohProperties.length).toBe(1);
            expect(bohProperties[0].property.propertyGroup.code).toBe('BoH');
            expect(bohProperties[0].property.name).toBe('Storage');
        });

        it('should handle empty sizeValues array', () => {
            component.currentSqmData.sizeValues = [];
            fixture.detectChanges();

            expect(component.fohProperties).toEqual([]);
            expect(component.bohProperties).toEqual([]);
        });


        it('should display location-size-properties-edit-mode in edit mode', () => {
            component.currentOpeningMode = RIGHT_PANEL_OPENING_MODS.EDIT;
            fixture.detectChanges();

            const compiled = fixture.nativeElement;
            const editModeComponents = compiled.querySelectorAll('location-size-properties-edit-mode');
            expect(editModeComponents.length).toBe(2);
        });

        it('should display location-size-properties-view-mode in view mode', () => {
            component.currentOpeningMode = RIGHT_PANEL_OPENING_MODS.VIEW;
            fixture.detectChanges();

            const compiled = fixture.nativeElement;
            const viewModeComponents = compiled.querySelectorAll('location-size-properties-view-mode');
            expect(viewModeComponents.length).toBe(2);
        });
    });

    describe('insertOrUpdateSizeValues', () => {
        it('should update existing properties with new values', () => {
            const target = [
                {
                    property: { id: 1, name: 'Property1', type: 'FOH', total: false },
                    propertyValue: 100,
                    displayedValue: 100
                },
                {
                    property: { id: 2, name: 'Property2', type: 'FOH', total: false },
                    propertyValue: 200,
                    displayedValue: 200
                }
            ];

            const source = [
                {
                    property: { id: 1, name: 'Property1', type: 'FOH', total: false },
                    propertyValue: 150,
                    displayedValue: 150
                }
            ];

            const result = component.insertOrUpdateSizeValues('FOH', target, source);

            expect(result).toHaveLength(1);
            expect(result[0].propertyValue).toBe(150);
            expect(result[0].displayedValue).toBe(150);
        });

        it('should add new properties when they do not exist', () => {
            const target = [
                {
                    property: { id: 1, name: 'Property1', type: 'FOH', total: false },
                    propertyValue: 100,
                    displayedValue: 100
                }
            ];

            const source = [
                {
                    property: { id: 2, name: 'Property2', type: 'FOH', total: false },
                    propertyValue: 200,
                    displayedValue: 200
                }
            ];

            const result = component.insertOrUpdateSizeValues('FOH', target, source);

            expect(result).toHaveLength(1);
            expect(result[0].propertyValue).toBe(200);
            expect(result[0].displayedValue).toBe(200);
        });

        it('should handle displayedValue fallback when not provided', () => {
            const target = [
                {
                    property: { id: 1, name: 'Property1', type: 'FOH', total: false },
                    propertyValue: 100,
                    displayedValue: 100
                }
            ];

            const source = [
                {
                    property: { id: 1, name: 'Property1', type: 'FOH', total: false },
                    propertyValue: 150
                }
            ];

            const result = component.insertOrUpdateSizeValues('FOH', target, source);

            expect(result).toHaveLength(1);
            expect(result[0].propertyValue).toBe(150);
            expect(result[0].displayedValue).toBe(150);
        });

        it('should filter out properties of different types', () => {
            const target = [
                {
                    property: { id: 1, name: 'FOH Property', type: 'FOH', total: false },
                    propertyValue: 100,
                    displayedValue: 100
                },
                {
                    property: { id: 2, name: 'BOH Property', type: 'BOH', total: false },
                    propertyValue: 200,
                    displayedValue: 200
                }
            ];

            const source = [
                {
                    property: { id: 1, name: 'FOH Property', type: 'FOH', total: false },
                    propertyValue: 150,
                    displayedValue: 150
                }
            ];

            const result = component.insertOrUpdateSizeValues('FOH', target, source);

            expect(result).toHaveLength(2);
            expect(result[0].propertyValue).toBe(150); 
            expect(result[1].propertyValue).toBe(200); 
        });

        it('should preserve total properties', () => {
            const target = [
                {
                    property: { id: 1, name: 'FOH Property', type: 'FOH', total: false },
                    propertyValue: 100,
                    displayedValue: 100
                },
                {
                    property: { id: 2, name: 'Total FOH', type: 'FOH', total: true },
                    propertyValue: 100,
                    displayedValue: 100
                }
            ];

            const source = [
                {
                    property: { id: 1, name: 'FOH Property', type: 'FOH', total: false },
                    propertyValue: 150,
                    displayedValue: 150
                }
            ];

            const result = component.insertOrUpdateSizeValues('FOH', target, source);

            expect(result).toHaveLength(2);
            expect(result[0].propertyValue).toBe(150);
            expect(result[1].propertyValue).toBe(100);
        });

        it('should handle empty source array', () => {
            const target = [
                {
                    property: { id: 1, name: 'Property1', type: 'FOH', total: false },
                    propertyValue: 100,
                    displayedValue: 100
                }
            ];

            const source: any[] = [];

            const result = component.insertOrUpdateSizeValues('FOH', target, source);

            expect(result).toHaveLength(0);
        });

        it('should handle empty target array', () => {
            const target: any[] = [];

            const source = [
                {
                    property: { id: 1, name: 'Property1', type: 'FOH', total: false },
                    propertyValue: 100,
                    displayedValue: 100
                }
            ];

            const result = component.insertOrUpdateSizeValues('FOH', target, source);

            expect(result).toHaveLength(1);
            expect(result[0].propertyValue).toBe(100);
        });

        it('should insert or update size values and remove missing ones', () => {
            const target = [
                { property: { id: 1 }, propertyValue: 100 },
                { property: { id: 2 }, propertyValue: 200 }
            ];
            const source = [
                { property: { id: 2 }, propertyValue: 250 },
                { property: { id: 3 }, propertyValue: 300 }
            ];
            const result = component.insertOrUpdateSizeValues(LOCATION_SIZE_PROPERTY_TYPES.FOH, target, source);
            expect(result).toEqual([
                { property: { id: 1 }, propertyValue: 100 },
                { displayedValue: 250, property: { id: 2 }, propertyValue: 250 },
                { property: { id: 3 }, propertyValue: 300 }
            ]);
        });

    });
});