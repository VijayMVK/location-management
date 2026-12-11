import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { EndDateDialogComponent } from './end-date-dialog.component';
import { LocationLayoutEditViewService } from '../../location-layout-edit-view.service';
import { LocationLayoutEditViewDataService } from '../../location-layout-edit-view-data.service';
import { AlertService } from 'app/core/services/alert.service';
import { ILayoutVersion } from 'app/core/features/location-layout/models/layouts-versions.model';
import { ILocationDetails } from 'app/shared/models/location-details.model';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { DayjsDateAdapter, MAT_DAYJS_DATE_ADAPTER_OPTIONS } from 'app/core/components/dayjs-date-adapter/dayjs-date-adapter';
import { MONTH_YEAR_FORMAT } from 'app/shared/constants/datepicker-formats.constants';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('EndDateDialogComponent', () => {
    let component: EndDateDialogComponent;
    let fixture: ComponentFixture<EndDateDialogComponent>;

    const mockLocationLayoutEditViewService = {
        saveLocationLayout: jest.fn()
    };

    const mockLocationLayoutEditViewDataService = {
        setVersionsTreeRefresh: jest.fn()
    };

    const mockAlertService = {
        success: jest.fn(),
        error: jest.fn(),
        get: jest.fn(() => [])
    };

    const dialogRefMock = {
        close: jest.fn()
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [EndDateDialogComponent, NoopAnimationsModule],
            providers: [
                { provide: MatDialogRef, useValue: dialogRefMock },
                { provide: MAT_DIALOG_DATA, useValue: { layout: { versionName: 'Test Layout', startDate: '2023-01-01' } as unknown as ILayoutVersion, locationDetails: { id: 1 } as ILocationDetails } },
                { provide: LocationLayoutEditViewService, useValue: mockLocationLayoutEditViewService },
                { provide: LocationLayoutEditViewDataService, useValue: mockLocationLayoutEditViewDataService },
                { provide: AlertService, useValue: mockAlertService },
                { provide: DateAdapter, useClass: DayjsDateAdapter },
                { provide: MAT_DATE_LOCALE, useValue: 'en-US' },
                { provide: MAT_DATE_FORMATS, useValue: MONTH_YEAR_FORMAT },
                { provide: MAT_DAYJS_DATE_ADAPTER_OPTIONS, useValue: { useUtc: true } }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(EndDateDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize minDate correctly', () => {
        expect(component.minDate).toBeInstanceOf(Date);
    });

    it('should save layout and call success method on success', () => {
        mockLocationLayoutEditViewService.saveLocationLayout.mockReturnValue(of({}));
        component.endDate = new Date();
        component.save();
        expect(mockLocationLayoutEditViewService.saveLocationLayout).toHaveBeenCalledWith(
            { versionName: 'Test Layout', startDate: '2023-01-01', endDate: component.endDate } as unknown as ILayoutVersion,
            { locationId: 1 }
        );
        expect(mockLocationLayoutEditViewDataService.setVersionsTreeRefresh).toHaveBeenCalled();
        expect(mockAlertService.success).toHaveBeenCalledWith('Layout Test Layout end date was successfully updated!', null, null);
        expect(dialogRefMock.close).toHaveBeenCalled();
    });

    it('should handle error correctly', () => {
        const errorResponse = new HttpErrorResponse({ error: { message: 'Error occurred' } });
        mockLocationLayoutEditViewService.saveLocationLayout.mockReturnValue(throwError(() => errorResponse));
        component.endDate = new Date();
        component.save();
        expect(mockAlertService.error).toHaveBeenCalledWith('Error occurred', null, null);
    });

    it('should call alertService.success with the correct message in onSuccess', () => {
        component.onSuccess();
        expect(mockAlertService.success).toHaveBeenCalledWith('Layout Test Layout end date was successfully updated!', null, null);
    });

    it('should call alertService.error with the correct message in onError when message is provided', () => {
        const errorMessage = 'Custom error message';
        component.onError(errorMessage);
        expect(mockAlertService.error).toHaveBeenCalledWith(errorMessage, null, null);
    });

    it('should call alertService.error with a default message in onError when message is not provided', () => {
        component.onError();
        expect(mockAlertService.error).toHaveBeenCalledWith('Layout Test Layout end date was not successfully updated!', null, null);
    });
});