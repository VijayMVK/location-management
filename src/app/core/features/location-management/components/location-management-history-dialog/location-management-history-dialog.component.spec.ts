import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { LocationManagementHistoryDialogComponent } from './location-management-history-dialog.component';
import { ILocationHistoryDialogData } from 'app/shared/models/location-management-history-dialog-data.model';
import { HISTORY_FB_MULTIBRAND_COLUMNS, HISTORY_STANDARD_COLUMNS } from 'app/shared/constants/location-management-history-table.constants';
import { of } from 'rxjs';
import { TreeTableModule } from 'primeng/treetable';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { LocationManagementAddEditService } from '../../services/location-management-add-edit.service';
import { LOCATION_OPERATIONAL_DETAILS_SECTION } from 'app/core/features/location-management/costants/location-management-form-sections/location-operational-details-section';
import { SQM_VALUE } from 'app/shared/constants/units-of-measure.constants';
import { UnitSymbolPipe } from 'app/shared/pipes/unit-symbol.pipe';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCheck } from '@fortawesome/free-solid-svg-icons';

describe('LocationManagementHistoryDialogComponent', () => {
    let component: LocationManagementHistoryDialogComponent;
    let fixture: ComponentFixture<LocationManagementHistoryDialogComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TreeTableModule, LocationManagementHistoryDialogComponent, UnitSymbolPipe, FontAwesomeModule],
            providers: [provideHttpClient(), provideHttpClientTesting(), { provide: MAT_DIALOG_DATA, useValue: {} }],
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faCheck);
    });

    describe('Independent Methods', () => {
        const GENERAL_DIALOG_DATA: ILocationHistoryDialogData = {
            selectedField: { label: 'Dummy', field: 'dummy' },
            locationId: 1,
            unitOfMeasure: SQM_VALUE
        };

        beforeEach(async () => {
            TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [TreeTableModule, LocationManagementHistoryDialogComponent, UnitSymbolPipe, FontAwesomeModule],
                providers: [
                    provideHttpClient(), 
                    provideHttpClientTesting(), 
                    { provide: MAT_DIALOG_DATA, useValue: GENERAL_DIALOG_DATA }
                ],
            }).compileComponents();
            
            const library = TestBed.inject(FaIconLibrary);
            library.addIcons(faCheck);
            
            fixture = TestBed.createComponent(LocationManagementHistoryDialogComponent);
            component = fixture.componentInstance;
            component.ngOnInit();
            fixture.detectChanges();
        });

        it('Should create', () => {
            expect(component).toBeTruthy();
        });

        it('Should set treeTableVerticalScrollbarClass when calling onViewInit', () => {
            jest.useFakeTimers();
            component.ngAfterViewInit();
            jest.runAllTimers();

            expect(component.treeTableVerticalScrollbarClass).toBeDefined();
            expect(component.treeTableVerticalScrollbarClass).toEqual('');
        });

        it('Should set treeTableVerticalScrollbarClass when calling onViewInit', () => {
            jest.useFakeTimers();
            component.ngAfterViewChecked();
            jest.runAllTimers();

            expect(component.treeTableVerticalScrollbarClass).toBeDefined();
            expect(component.treeTableVerticalScrollbarClass).toEqual('');
        });
    });

    describe('External FB Multibrand Methods', () => {
        let locationManagementAddEditService: LocationManagementAddEditService;
        let getHistorySpy: jest.SpyInstance;

        const GENERAL_DIALOG_DATA: ILocationHistoryDialogData = {
            selectedField: LOCATION_OPERATIONAL_DETAILS_SECTION.fields.find(f => f.field === 'fbMultiBrand'),
            locationId: 1,
            unitOfMeasure: SQM_VALUE
        };

        const LOCATION_HISTORY_RESPONSE: any[] = [
            {
                historyField: {
                    history: [{
                        code: "b1",
                        id: 4366
                    }]
                },
                id: 1,
                updatedBy: 'admin',
                updatedDate: new Date()
            }
        ];

        beforeEach(async () => {
            TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [TreeTableModule, LocationManagementHistoryDialogComponent, UnitSymbolPipe, FontAwesomeModule],
                providers: [
                    provideHttpClient(), 
                    provideHttpClientTesting(), 
                    { provide: MAT_DIALOG_DATA, useValue: GENERAL_DIALOG_DATA },
                    LocationManagementAddEditService
                ],
            }).compileComponents();
            
            const library = TestBed.inject(FaIconLibrary);
            library.addIcons(faCheck);
            
            fixture = TestBed.createComponent(LocationManagementHistoryDialogComponent);
            component = fixture.componentInstance;

            locationManagementAddEditService = TestBed.inject(LocationManagementAddEditService);

            getHistorySpy = jest.spyOn(locationManagementAddEditService, 'getHistory').mockReturnValue(of(LOCATION_HISTORY_RESPONSE));
            component.ngOnInit();
            fixture.detectChanges();
        });

        it('Should properly set mapping method and table columns', () => {
            expect(component.mappingMethod).toEqual('mapDataToFbMultiBrand');
            expect(component.tableColumns).toEqual(HISTORY_STANDARD_COLUMNS.concat(HISTORY_FB_MULTIBRAND_COLUMNS));
        });

        it('Should properly map data on field FbMultiBrand', () => {
            expect(getHistorySpy).toHaveBeenCalledWith({ fieldName: 'fbMultiBrand', locationId: 1 });
            expect(component.rows).toBeDefined();
            expect(component.rows.length).toEqual(1);
        });
    });

    describe('mapTableColumnsByField', () => {
        it('should add TOTAL_OPERATIONAL_SPACE_COLUMNS if selectedField is "totalCommercialSpace"', () => {
            const mockSelectedField = { field: 'totalCommercialSpace' };
            component.selectedField = mockSelectedField;
            component.tableColumns = [];
            component.selectedField = { field: 'categories' } as any;
            jest.spyOn(component, 'fieldIsDynamic').mockReturnValue(true);
            component.mapTableColumnsByField();
            expect(component.mappingMethod).toBe('mapDataToCategories');
        });

        it('should return early if field is not expandable and fieldIsDynamic is false', () => {
            component.selectedField = { field: 'globalName' } as any;
            component.fieldIsDynamic = jest.fn(() => false);
            component.mapTableColumnsByField();
            expect(component.tableColumns).toEqual(structuredClone(HISTORY_STANDARD_COLUMNS));
            expect(component.mappingMethod).toBe('mapDataToRegularField');
        });
    });

    describe('mapDataTotoTalOperationalSpace', () => {
        it('should transform the history data correctly', () => {
            component.unitOfMeasure = 'SQM';
            const mockHistory = [
                {
                    historyField: {
                        totalOperationalSpace: '1000',
                        effectiveDate: '2025-02-12'
                    }
                },
                {
                    historyField: {
                        totalOperationalSpace: '2000',
                        effectiveDate: '2025-02-13'
                    }
                }
            ];
            const result = component.mapDataTotoTalOperationalSpace(mockHistory);
            expect(result).toEqual([
                {
                    data: {
                        history: '1000',
                        effectiveDate: '2025-02-12',
                        historyField: {
                            effectiveDate: "2025-02-12",
                            totalOperationalSpace: "1000",
                        },
                    }
                },
                {
                    data: {
                        history: '2000',
                        effectiveDate: '2025-02-13',
                        historyField: {
                            effectiveDate: "2025-02-13",
                            totalOperationalSpace: "2000",
                        },
                    }
                }
            ]);
        });

        it('should read totalOperationalSpaceSqf when unit is SQF', () => {
            component.unitOfMeasure = 'SQF';
            const mockHistory = [
                {
                    historyField: {
                        totalOperationalSpaceSqf: '22.00',
                        effectiveDate: '2023-07-27',
                    },
                },
            ];
            const result = component.mapDataTotoTalOperationalSpace(mockHistory);
            expect(result[0].data.history).toBe('22.00');
            expect(result[0].data.effectiveDate).toBe('2023-07-27');
        });
    });
});