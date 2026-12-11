import {LocationManagementReasonsDialogComponent} from './location-management-reasons-dialog.component';
import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

describe('LocationManagementReasonsDialogComponent', () => {
    let component: LocationManagementReasonsDialogComponent;
    const mockReasonList = ['One', 'Two'];
    const mockData = { reasonsList: mockReasonList };

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                LocationManagementReasonsDialogComponent,
                {provide: MAT_DIALOG_DATA, useValue: mockData}
            ]
        }).compileComponents();

        component = TestBed.inject(LocationManagementReasonsDialogComponent);
    });

    it('should initialize reasonsList on ngOnInit', () => {
        component.ngOnInit();
        expect(component.reasonsList).toEqual(mockReasonList);
    });
});
