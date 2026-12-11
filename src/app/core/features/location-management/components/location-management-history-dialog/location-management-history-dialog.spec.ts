import { LocationManagementHistoryDialogComponent } from './location-management-history-dialog.component';
import { of } from 'rxjs';
import { WORKING_DAYS_DEFAULT_VALUES } from 'app/shared/constants/location-management-form-fields.constants';
import { TreeNode } from 'primeng/api';
import { TestBed } from '@angular/core/testing';
import { ILocationHistoryDialogData } from 'app/shared/models/location-management-history-dialog-data.model';
import { LocationManagementAddEditService } from 'app/core/features/location-management/services/location-management-add-edit.service';
import { HelperService } from 'app/core/services/helper.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

describe('LocationManagementHistoryDialogComponent', () => {
    let component: LocationManagementHistoryDialogComponent;
    const mockAddEditService = { getHistory: jest.fn() };
    const mockHelper = {
        treeTableHasVerticalScrollbar: jest.fn().mockReturnValue('has-scroll'),
        addLabelAndSortByCode: jest.fn(arr => arr.map(x => ({ ...x, label: `${x.code}-${x.description}` })))
    };
    const mockTrack = {};
    const mockData: ILocationHistoryDialogData = {
        selectedField: { field: 'workingDays' } as any,
        locationId: 5,
        unitOfMeasure: 'sqm'
    };
    let helperService: any;

    beforeEach(() => {
        mockAddEditService.getHistory.mockReturnValue(of([{ historyField: { history: WORKING_DAYS_DEFAULT_VALUES } }]));
        
        TestBed.configureTestingModule({
            providers: [
                LocationManagementHistoryDialogComponent,
                {provide: LocationManagementAddEditService, useValue: mockAddEditService},
                {provide: HelperService, useValue: mockHelper},
                {provide: LocationManagementTrackByService, useValue: mockTrack},
                {provide: MAT_DIALOG_DATA, useValue: mockData}
            ]
        }).compileComponents();

        component = TestBed.inject(LocationManagementHistoryDialogComponent);

        helperService = {
            addLabelAndSortByCode: jest.fn(arr => arr.map(x => ({ ...x, label: x.code + '-' + x.description })))
        };

        component.ngOnInit();
    });

    it('should initialize selectedField, locationId, unitOfMeasure', () => {
        expect(component.selectedField).toEqual(mockData.selectedField);
        expect(component.locationId).toBe(5);
        expect(component.unitOfMeasure).toBe('sqm');
    });

    it('mapTableColumnsByField sets correct mappingMethod for "workingDays"', () => {
        expect(component.mappingMethod).toBe('mapDataToWorkingDays');
    });

    it('getHistoryData populates rows correctly via mapping', () => {
        expect(component.rows.length).toBeGreaterThan(0);
        expect(component.rows[0].children?.length).toBe(WORKING_DAYS_DEFAULT_VALUES.length);
    });

    it('mapDataToLocalShopPosIds transforms correctly', () => {
        const history = [
            { key: 'X', historyField: { history: [101, 102] }, meta: 5 }
        ];
        const result: TreeNode[] = component.mapDataToLocalShopPosIds(history);

        expect(result.length).toBe(1);
        expect(result[0].data).toMatchObject({ key: 'X', meta: 5 });
        expect(result[0].children).toHaveLength(1);
        expect((result[0].children as any)[0].data.localShopPosIds).toEqual([101, 102]);
    });

    it('mapDataToMultiBrand handles presence and absence', () => {
        const historyWith = [
            { m: 'x', historyField: { history: [{ code: 'B', description: 'Beta' }] } }
        ];
        const withRes = component.mapDataToMultiBrand(historyWith);

        expect(mockHelper.addLabelAndSortByCode).toHaveBeenCalled();
        expect(withRes[0].children[0].data.multiBrand).toEqual(
            helperService.addLabelAndSortByCode(historyWith[0].historyField.history)
        );

        const historyWithout = [
            { m: 'y', historyField: { history: null } }
        ];
        const withoutRes = component.mapDataToMultiBrand(historyWithout);

        expect(withoutRes[0].children[0].data.multiBrand).toEqual([]);
    });

    it('mapDataToFbMultiBrand formats code and brandRegion as Display Brand - Brand Region', () => {
        mockHelper.addLabelAndSortByCode.mockImplementationOnce(arr =>
            arr.map(x => ({ ...x, label: x.code })),
        );

        const result = component.mapDataToFbMultiBrand([
            {
                historyField: {
                    history: [
                        { id: 1, code: 'Acafe', brandRegion: 'Global' },
                        { id: 4, code: 'Aperol', brandRegion: 'Global' },
                    ],
                },
            },
        ]);

        expect(result[0].children[0].data.fbMultiBrand.map((b: any) => b.label)).toEqual([
            'Acafe - Global',
            'Aperol - Global',
        ]);
    });

    it('mapDataToMultiBrand formats brandRegion when present', () => {
        mockHelper.addLabelAndSortByCode.mockImplementationOnce(arr =>
            arr.map(x => ({ ...x, label: `${x.code}-${x.description}` })),
        );

        const result = component.mapDataToMultiBrand([
            {
                historyField: {
                    history: [{ id: 1, code: 'B1', description: 'Beta', brandRegion: 'Global' }],
                },
            },
        ]);

        expect(result[0].children[0].data.multiBrand[0].label).toBe('Beta - Global');
    });
});
