import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { ChangeDetectorRef } from '@angular/core';
import { TreeTableModule } from 'primeng/treetable';
import { HelperService } from 'app/core/services/helper.service';
import { OrganicGrowthHistoryDialogComponent } from './organic-growth-history-dialog.component';
import { HISTORY_STANDARD_COLUMNS } from 'app/core/features/organic-growth/constants/organic-growth-history-dialog.constants';
import { IOrganicGrowthHistory, IOrganicGrowthHistoryData } from 'app/core/features/organic-growth/models/organic-growth.model';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { ScopePipe } from 'app/core/features/organic-growth/pipes/organic-growth-scope.pipe';
import { YesNoPipe } from 'app/shared/pipes/yes-no.pipe';

describe('OrganicGrowthHistoryDialogComponent', () => {
    let component: OrganicGrowthHistoryDialogComponent;
    let fixture: ComponentFixture<OrganicGrowthHistoryDialogComponent>;
    let mockHelperService;
    const mockHistory: IOrganicGrowthHistory[] = [{
        id: 1,
        lastUpdatedBy: 'User 1',
        historyField: {
            history: 'Sample History',
            type: 'text'
        },
        lastUpdatedDate: '2024-12-01'
    }];

    const mockData: IOrganicGrowthHistoryData = {
        ogId: 1,
        label: 'OG',
        selectedField: 'fieldA',
        history: mockHistory
    };

    beforeEach(waitForAsync(() => {
        mockHelperService = {
            treeTableHasVerticalScrollbar: jest.fn().mockReturnValue('some-class'),
            detectChanges: jest.fn()
        };

        TestBed.configureTestingModule({
            imports: [OrganicGrowthHistoryDialogComponent, ScopePipe,TreeTableModule, MatDialogModule, MatTooltipModule, MatButtonModule, FontAwesomeModule, YesNoPipe],
            providers: [
                { provide: MAT_DIALOG_DATA, useValue: mockData },
                { provide: HelperService, useValue: mockHelperService },
                ChangeDetectorRef
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faCheck);
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(OrganicGrowthHistoryDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize with standard columns and load history data', () => {
        component.ngOnInit();
        expect(component.tableColumns).toEqual(HISTORY_STANDARD_COLUMNS);
        expect(component.rows.length).toBeGreaterThan(0);
    });

    it('should map history data to tree nodes correctly', () => {
        const historyMock: IOrganicGrowthHistory[] = [{ id: 1, lastUpdatedBy: 'User 1', historyField: { history: 'Change 1', type: 'text' }, lastUpdatedDate: '2024-12-01' }];
        const treeNodes = component.mapDataToRegularField(historyMock);
        expect(treeNodes[0].data.history).toBe('Change 1');
    });

    it('should handle empty history data gracefully', () => {
        component.data = { ...mockData, history: [] };
        component.ngOnInit();
        expect(component.rows.length).toBe(0);
    });

    it('should set HISTORY_STANDARD_COLUMNS on ngOnInit', () => {
        component.ngOnInit();
        expect(component.tableColumns).toEqual(HISTORY_STANDARD_COLUMNS);
    });

    it('should initialize rows from dialog data history', () => {
        component.data = {
            ...mockData,
            history: [
                {
                    id: 1,
                    lastUpdatedBy: 'User A',
                    lastUpdatedDate: '2024-12-01',
                    historyField: { type: 'text', history: 'Updated Field A' }
                }
            ]
        };
        component.ngOnInit();
        expect(component.rows).toEqual([
            {
                data: {
                    id: 1,
                    lastUpdatedBy: 'User A',
                    lastUpdatedDate: '2024-12-01',
                    historyField: { type: 'text', history: 'Updated Field A' },
                    history: 'Updated Field A'
                }
            }
        ]);
    });

    it('should dynamically apply scrollbar class based on helper service result', fakeAsync(() => {
        mockHelperService.treeTableHasVerticalScrollbar.mockReturnValue('has-scrollbar');
        component.fixTableAlignment();
        tick();
        fixture.detectChanges();
        expect(mockHelperService.treeTableHasVerticalScrollbar).toHaveBeenCalledWith(component.historyTreeTable);
        expect(component.treeTableVerticalScrollbarClass).toBe('has-scrollbar');
        expect(mockHelperService.detectChanges).toHaveBeenCalled();
    }));

    it('should map history data to TreeNode structure correctly', () => {
        const historyData = [
            {
                id: 1,
                lastUpdatedBy: 'User A',
                lastUpdatedDate: '2024-12-01',
                historyField: { type: 'text', history: 'Updated Field A' }
            }
        ];

        const treeNodes = component.mapDataToRegularField(historyData);
        expect(treeNodes).toEqual([
            {
                data: {
                    id: 1,
                    lastUpdatedBy: 'User A',
                    lastUpdatedDate: '2024-12-01',
                    historyField: { type: 'text', history: 'Updated Field A' },
                    history: 'Updated Field A'
                }
            }
        ]);
    });
});