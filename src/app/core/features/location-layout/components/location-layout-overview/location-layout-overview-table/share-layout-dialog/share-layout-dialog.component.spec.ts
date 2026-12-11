import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ShareLayoutDialogComponent } from './share-layout-dialog.component';
import { LocationLayoutOverviewService } from '../../location-layout-overview.service';
import { AlertService } from 'app/core/services/alert.service';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { JhiAlertComponent } from 'app/core/components/alert/alert.component';
import { FormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('ShareLayoutDialogComponent', () => {
    let component: ShareLayoutDialogComponent;
    let fixture: ComponentFixture<ShareLayoutDialogComponent>;
    let mockLocationLayoutOverviewService: jest.Mocked<LocationLayoutOverviewService>;
    let mockAlertService: jest.Mocked<AlertService>;
    let mockDialogRef: jest.Mocked<MatDialogRef<ShareLayoutDialogComponent>>;

    beforeEach(async () => {
        mockLocationLayoutOverviewService = {
            shareLayouts: jest.fn()
        } as unknown as jest.Mocked<LocationLayoutOverviewService>;

        mockAlertService = {
            get: jest.fn(),
            success: jest.fn(),
            error: jest.fn()
        } as unknown as jest.Mocked<AlertService>;

        mockDialogRef = {
            close: jest.fn()
        } as unknown as jest.Mocked<MatDialogRef<ShareLayoutDialogComponent>>;

        await TestBed.configureTestingModule({
            imports: [ShareLayoutDialogComponent, JhiAlertComponent, NoopAnimationsModule, FormsModule, MatFormFieldModule, MatButtonModule, MatDialogModule, MatInputModule],
            providers: [
                { provide: LocationLayoutOverviewService, useValue: mockLocationLayoutOverviewService },
                { provide: AlertService, useValue: mockAlertService },
                { provide: MatDialogRef, useValue: mockDialogRef },
                { provide: MAT_DIALOG_DATA, useValue: { ids: [1], isPackageLevel: false } },
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(ShareLayoutDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should call shareLayouts and handle success', () => {
        const response = new HttpResponse<number[]>({
            status: 200,
            body: [1, 2, 3]
        });
        mockLocationLayoutOverviewService.shareLayouts.mockReturnValue(of(response));
        component.email = 'test@example.com';
        component.save();
        expect(mockLocationLayoutOverviewService.shareLayouts).toHaveBeenCalledWith({
            ids: [1],
            isPackageLevel: false,
            email: 'test@example.com'
        });
        expect(mockAlertService.success).toHaveBeenCalledWith('File was shared successfully!', null, null);
        expect(mockDialogRef.close).toHaveBeenCalled();
    });

    it('should call shareLayouts and handle error', () => {
        const errorResponse = new HttpErrorResponse({ error: { message: 'Sharing failed' }, status: 500 });
        mockLocationLayoutOverviewService.shareLayouts.mockReturnValue(throwError(() => errorResponse));
        component.email = 'test@example.com';
        component.save();
        expect(mockLocationLayoutOverviewService.shareLayouts).toHaveBeenCalledWith({
            ids: [1],
            isPackageLevel: false,
            email: 'test@example.com'
        });
        expect(mockAlertService.error).toHaveBeenCalledWith('Sharing failed', null, null);
    });
    it('should find a simple error message', () => {
        const errorObj = { error: { message: 'Simple error message' } };
        const result = component['findErrorMessage'](errorObj);
        expect(result).toBe('Simple error message');
    });

    it('should find a nested error message', () => {
        const errorObj = {
            someNestedLevel: {
                anotherNestedLevel: {
                    error: { message: 'Nested error message' }
                }
            }
        };
        const result = component['findErrorMessage'](errorObj);
        expect(result).toBe('Nested error message');
    });

    it('should return null if no error message is found', () => {
        const errorObj = {
            someNestedLevel: {
                anotherNestedLevel: {
                    notAnError: 'Just a string'
                }
            }
        };
        const result = component['findErrorMessage'](errorObj);
        expect(result).toBeNull();
    });

    it('should return null if the input is null or undefined', () => {
        const resultNull = component['findErrorMessage'](null);
        const resultUndefined = component['findErrorMessage'](undefined);
        expect(resultNull).toBeNull();
        expect(resultUndefined).toBeNull();
    });

    it('should return null if the error message is an empty string', () => {
        const errorObj = { error: { message: '' } };
        const result = component['findErrorMessage'](errorObj);
        expect(result).toBeNull();
    });

    it('should call alertService.success with "File was shared successfully!" when isPackageLevel is false', () => {
        component.onSuccess();
        expect(mockAlertService.success).toHaveBeenCalledWith('File was shared successfully!', null, null);
    });

    it('should call alertService.success with "Layout was shared successfully!" when isPackageLevel is true', () => {
        component.data.isPackageLevel = true;
        component.onSuccess();
        expect(mockAlertService.success).toHaveBeenCalledWith('Layout was shared successfully!', null, null);
    });

    it('should call alertService.error with the found error message', () => {
        const errorResponse = new HttpErrorResponse({ error: { message: 'Some error occurred' }, status: 500 });
        jest.spyOn(component as any, 'findErrorMessage').mockReturnValue('Some error occurred');
        component.onError(errorResponse);
        expect(mockAlertService.error).toHaveBeenCalledWith('Some error occurred', null, null);
    });

    it('should call alertService.error with "File was not shared successfully!" when no error message is found and isPackageLevel is false', () => {
        const errorResponse = new HttpErrorResponse({ status: 500 });
        jest.spyOn(component as any, 'findErrorMessage').mockReturnValue(null);
        component.onError(errorResponse);
        expect(mockAlertService.error).toHaveBeenCalledWith('File was not shared successfully!', null, null);
    });
});