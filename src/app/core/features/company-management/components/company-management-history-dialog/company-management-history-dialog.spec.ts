import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { CompanyManagementHistoryDialogComponent } from './company-management-history-dialog.component';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import {CompanyManagementAddEditService} from '../../services/company-management-add-edit.service';
import { HelperService } from 'app/core/services/helper.service';
import { of } from 'rxjs';
import { ChangeDetectorRef } from '@angular/core';
import { TreeTable } from 'primeng/treetable';

describe('CompanyManagementHistoryDialogComponent', () => {
    let component: CompanyManagementHistoryDialogComponent;
    let fixture: ComponentFixture<CompanyManagementHistoryDialogComponent>;

    const mockData = {
        selectedField: { field: 'testField' },
        companyId: 1
    };

    const mockService = {
        getHistory: jest.fn().mockReturnValue(of({}))
    };

    const mockHelperService = {
        treeTableHasVerticalScrollbar: jest.fn().mockReturnValue('has-scrollbar'),
        detectChanges: jest.fn()
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [CompanyManagementHistoryDialogComponent],
            providers: [
                { provide: MAT_DIALOG_DATA, useValue: mockData },
                { provide: CompanyManagementAddEditService, useValue: mockService },
                { provide: HelperService, useValue: mockHelperService },
                { provide: ChangeDetectorRef, useValue: {} }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(CompanyManagementHistoryDialogComponent);
        component = fixture.componentInstance;

        component['historyTreeTable'] = {} as TreeTable;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should get history data on init', () => {
        const getHistoryDataSpy = jest.spyOn(component, 'getHistoryData');

        component.ngOnInit();

        expect(getHistoryDataSpy).toHaveBeenCalled();
    });

    it('should fetch history data and map it correctly', () => {
        const mockResponse = {
            body: [
                {
                    name: 'Company 1',
                    historyField: { history: ['Created', 'Updated'] }
                }
            ]
        };

        mockService.getHistory.mockReturnValue(of(mockResponse));
        component.getHistoryData();

        expect(mockService.getHistory).toHaveBeenCalledWith({
            fieldName: 'testField',
            id: 1
        });

        expect(component.rows.length).toBe(1);
        expect(component.rows[0].data.history).toEqual(['Created', 'Updated']);
    });

    it('should map data correctly in mapDataToRegularField', () => {
        const mockInput = [
            {
                name: 'Test',
                historyField: { history: ['Change 1'] }
            }
        ];

        const result = component.mapDataToRegularField(mockInput);
        expect(result.length).toBe(1);
        expect(result[0].data.name).toBe('Test');
        expect(result[0].data.history).toEqual(['Change 1']);
    });

    it('should fix table alignment in ngAfterViewInit', fakeAsync(() => {
        component.ngAfterViewInit();
        tick();
        expect(mockHelperService.treeTableHasVerticalScrollbar).toHaveBeenCalled();
        expect(mockHelperService.detectChanges).toHaveBeenCalled();
    }));
});
