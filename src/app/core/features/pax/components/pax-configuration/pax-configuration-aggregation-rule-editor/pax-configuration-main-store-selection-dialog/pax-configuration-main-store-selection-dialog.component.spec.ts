import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxConfigurationMainStoreSelectionDialogComponent } from './pax-configuration-main-store-selection-dialog.component';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { HelperService } from 'app/core/services/helper.service';
import { PaxConfigurationService } from '../../../../services/pax-configuration.service';
import { of } from 'rxjs';
import { LazyLoadEvent } from 'primeng/api';
import { ElementRef, NO_ERRORS_SCHEMA } from '@angular/core';
import { TableModule } from 'primeng/table';
import { MatRadioModule } from '@angular/material/radio';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { PaxScrollbarPipe } from 'app/shared/pipes/pax-scrollbar.pipe';

describe('PaxConfigurationMainStoreSelectionDialogComponent', () => {
    let component: PaxConfigurationMainStoreSelectionDialogComponent;
    let fixture: ComponentFixture<PaxConfigurationMainStoreSelectionDialogComponent>;
    let mockHelperService: any;
    let mockPaxConfigService: any;

    const mockData = {
        rule: { operation: { id: 1 }, terminal: { id: 2 }, terminalPassengerType: 'type' },
        configuration: { company: { id: 3 }, subregion: { id: 4 } },
        mainStore: { id: 5, name: 'Main Store' }
    };

    beforeEach(async () => {
        mockHelperService = { detectChanges: jest.fn(), sort: jest.fn().mockReturnValue('id,desc'), gridHasHorizontalScrollbar: jest.fn(), gridHasVerticalScrollbar: jest.fn() };
        mockPaxConfigService = { getStores: jest.fn().mockReturnValue(of({ body: { content: [], totalElements: 0 } })) };

        await TestBed.configureTestingModule({
            schemas: [NO_ERRORS_SCHEMA],
            imports: [PaxConfigurationMainStoreSelectionDialogComponent, PaxScrollbarPipe, TableModule, MatDialogModule, MatRadioModule, MatTooltipModule, MatButtonModule],
            providers: [
                { provide: MAT_DIALOG_DATA, useValue: mockData },
                { provide: HelperService, useValue: mockHelperService },
                { provide: PaxConfigurationService, useValue: mockPaxConfigService }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(PaxConfigurationMainStoreSelectionDialogComponent);
        component = fixture.componentInstance;
        component.data = <any>{}; // Mocked @Input()
        component.lazyLoadEvent = {}; // Ensure inputs used in lifecycle hooks are set
        component.configuration = {};
        component.rule = {};
        component.mainStore = {};
        component.searchInput = {
            nativeElement: document.createElement('input'),
        } as ElementRef;
    });

    it('should initialize with injected data', () => {
        expect(component.rule).toEqual({});
        expect(component.configuration).toEqual({});
        expect(component.mainStore).toEqual({});
    });

    it('should clear search and emit search event', () => {
        jest.spyOn(component, 'emitCurrentSearch');
        component.clearSearch();

        expect(component.currentSearch).toBeNull();
        expect(component.emitCurrentSearch).toHaveBeenCalled();
    });

    it('should populate the main store table', () => {
        component.requestParams = {};
        component.populateMainStoreTable();

        expect(mockPaxConfigService.getStores).toHaveBeenCalledWith(component.requestParams);
        expect(component.tableRows).toEqual([]);
        expect(component.totalRecords).toBe(0);
    });

    it('should set request parameters and lazy load data', () => {
        const event: LazyLoadEvent = { first: 0, rows: 10, sortField: 'name', sortOrder: 1 };

        jest.spyOn(component, 'getRequestParams');
        jest.spyOn(component, 'populateMainStoreTable');

        component.lazyLoad(event);

        expect(component.lazyLoadEvent).toEqual(event);
        expect(component.getRequestParams).toHaveBeenCalledWith(event);
        expect(component.populateMainStoreTable).toHaveBeenCalled();
    });

    it('should identify if a store is the main store', () => {
        const otherStore = { id: 6, name: 'Other Store' };
        expect(component.isMainStore(otherStore)).toBe(false);
    });

    it('should set the main store and mark it as changed', () => {
        const store = { id: 6, name: 'New Main Store' };
        component.setMainStore(store);

        expect(component.mainStore).toEqual(store);
        expect(component.mainStoreChanged).toBe(true);
    });
});
