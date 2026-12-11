import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';
import { HttpResponse } from '@angular/common/http';
import { ReturnDialogComponent } from './return-dialog.component';
import { AlertService } from 'app/core/services/alert.service';
import { LocationLayoutEditViewDataService } from '../../location-layout-edit-view-data.service';
import { LocationLayoutOverviewService } from 'app/core/features/location-layout/components/location-layout-overview/location-layout-overview.service';
import { LAYOUT_STATUS } from 'app/core/features/location-layout/constants/location-layout-general.constants';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';

describe('ReturnDialogComponent', () => {
    let component: ReturnDialogComponent;
    let fixture: ComponentFixture<ReturnDialogComponent>;
    let alertService: AlertService;
    let locationLayoutEditViewDataService: LocationLayoutEditViewDataService;
    let locationLayoutOverviewService: LocationLayoutOverviewService;
    let dialogRef: MatDialogRef<ReturnDialogComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ReturnDialogComponent, MatFormFieldModule, MatButtonModule, MatDialogModule],
            providers: [
                { provide: AlertService, useValue: { success: jest.fn(), error: jest.fn(), get: jest.fn(() => []) } },
                { provide: LocationLayoutEditViewDataService, useValue: { setVersionsTreeRefresh: jest.fn() } },
                { provide: LocationLayoutOverviewService, useValue: { updateStatus: jest.fn() } },
                { provide: MAT_DIALOG_DATA, useValue: { id: '123' } },
                { provide: MatDialogRef, useValue: { close: jest.fn() } },
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(ReturnDialogComponent);
        component = fixture.componentInstance;
        alertService = TestBed.inject(AlertService);
        locationLayoutEditViewDataService = TestBed.inject(LocationLayoutEditViewDataService);
        locationLayoutOverviewService = TestBed.inject(LocationLayoutOverviewService);
        dialogRef = TestBed.inject(MatDialogRef);
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should call updateStatus and show success alert on returnLayout success', () => {
        const params = {
            newStatus: LAYOUT_STATUS.NOT_APPROVED,
            layoutIds: [component.layout.id],
            reason: component.returnReason
        };
        const mockResponse = new HttpResponse({ status: 200, body: {} });
        jest.spyOn(locationLayoutOverviewService, 'updateStatus').mockReturnValue(of(mockResponse));
        jest.spyOn(alertService, 'success').mockImplementation();
        jest.spyOn(locationLayoutEditViewDataService, 'setVersionsTreeRefresh').mockImplementation();
        jest.spyOn(dialogRef, 'close').mockImplementation();
        component.returnLayout();
        expect(locationLayoutOverviewService.updateStatus).toHaveBeenCalledWith(params);
        expect(alertService.success).toHaveBeenCalledWith('Layout has been successfully returned!', null, null);
        expect(locationLayoutEditViewDataService.setVersionsTreeRefresh).toHaveBeenCalled();
        expect(dialogRef.close).toHaveBeenCalled();
    });

    it('should call onError and show error alert on returnLayout error', () => {
        jest.spyOn(locationLayoutOverviewService, 'updateStatus').mockReturnValue(throwError(() => new Error('Error')));
        jest.spyOn(alertService, 'error').mockImplementation();
        jest.spyOn(dialogRef, 'close').mockImplementation();
        component.returnLayout();
        expect(alertService.error).toHaveBeenCalledWith('Layout could not be returned.', null, null);
        expect(dialogRef.close).not.toHaveBeenCalled();
    });

    it('should show success alert on onSuccess', () => {
        const successMessage = 'Layout has been successfully returned!';
        jest.spyOn(alertService, 'success').mockImplementation();
        component.onSuccess();
        expect(alertService.success).toHaveBeenCalledWith(successMessage, null, null);
    });

    it('should show error alert on onError', () => {
        const errorMessage = 'Layout could not be returned.';
        jest.spyOn(alertService, 'error').mockImplementation();
        component.onError();
        expect(alertService.error).toHaveBeenCalledWith(errorMessage, null, null);
    });
});