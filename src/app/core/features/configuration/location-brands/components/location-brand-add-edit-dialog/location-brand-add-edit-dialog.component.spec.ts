import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { NO_ERRORS_SCHEMA } from '@angular/core';

import { LocationBrandAddEditDialogComponent } from './location-brand-add-edit-dialog.component';
import { LocationBrandService } from '../../services/location-brand.service';
import { AlertService } from 'app/core/services/alert.service';
import { LocationBrandDataService } from '../../services/location-brand-data.service';
import { ILocationBrandAssociation } from 'app/core/features/configuration/location-brands/models/location-brand-association.model';

describe('LocationBrandAddEditDialogComponent', () => {
    let component: LocationBrandAddEditDialogComponent;
    let fixture: ComponentFixture<LocationBrandAddEditDialogComponent>;

    let mockLocationBrandService: jest.Mocked<LocationBrandService>;
    let mockAlertService: jest.Mocked<AlertService>;
    let mockDialogRef: jest.Mocked<MatDialogRef<LocationBrandAddEditDialogComponent>>;
    let mockLocationBrandDataService: jest.Mocked<LocationBrandDataService>;

    let dialogData: { association: ILocationBrandAssociation | null };

    beforeEach(async () => {
        dialogData = { association: null };

        mockLocationBrandService = {
            getLocationBrandOptions: jest.fn(),
            createLocationBrandAssociation: jest.fn(),
            updateLocationBrandAssociation: jest.fn(),
            getLocationBrandAssociations: jest.fn(),
        } as unknown as jest.Mocked<LocationBrandService>;

        mockAlertService = {
            success: jest.fn(),
            error: jest.fn(),
            get: jest.fn(() => [])
        } as unknown as jest.Mocked<AlertService>;

        mockDialogRef = {
            close: jest.fn(),
        } as unknown as jest.Mocked<MatDialogRef<LocationBrandAddEditDialogComponent>>;

        mockLocationBrandDataService = {
            setTableRowsRefresh: jest.fn(),
        } as unknown as jest.Mocked<LocationBrandDataService>;

        await TestBed.configureTestingModule({
            imports: [LocationBrandAddEditDialogComponent, ReactiveFormsModule],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: LocationBrandService, useValue: mockLocationBrandService },
                { provide: AlertService, useValue: mockAlertService },
                { provide: MatDialogRef, useValue: mockDialogRef },
                { provide: MAT_DIALOG_DATA, useValue: dialogData },
                { provide: LocationBrandDataService, useValue: mockLocationBrandDataService },
                FormBuilder,
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(LocationBrandAddEditDialogComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        it('should initialize in add mode and load location brand options', () => {
            const optionsResponse = new HttpResponse<string[]>({
                body: ['Brand1', 'Brand2', 'Brand3'],
            });

            mockLocationBrandService.getLocationBrandOptions.mockReturnValue(of(optionsResponse));

            component.ngOnInit();

            expect(component.isEditMode).toBe(false);
            expect(component.dialogTitle).toBe('Add A Location Brand');
            expect(mockLocationBrandService.getLocationBrandOptions).toHaveBeenCalled();
            expect(component.locationBrandOptions).toEqual(['Brand1', 'Brand2', 'Brand3']);
        });

        it('should initialize in edit mode and populate form, disabling locationBrand', () => {
            dialogData.association = {
                id: 1,
                locationBrand: 'Brand1',
                displayBrand: 'Selected1',
                brandRegion: 'Global',
            };

            const optionsResponse = new HttpResponse<string[]>({
                body: ['Brand1', 'Brand2'],
            });

            mockLocationBrandService.getLocationBrandOptions.mockReturnValue(of(optionsResponse));

            component.ngOnInit();

            expect(component.isEditMode).toBe(true);
            expect(component.dialogTitle).toBe('Edit Location Brand : Selected1 - Global');
            expect(component.addEditForm.get('locationBrand')?.disabled).toBe(true);
            expect(component.addEditForm.get('locationBrand')?.value).toBe('Brand1');
            expect(component.addEditForm.get('displayBrand')?.value).toBe('Selected1');
            expect(component.addEditForm.get('brandRegion')?.value).toBe('Global');
        });

        it('should use an empty option list when the response body is missing', () => {
            mockLocationBrandService.getLocationBrandOptions.mockReturnValue(
                of(new HttpResponse<string[]>({ body: null }))
            );

            component.ngOnInit();

            expect(component.locationBrandOptions).toEqual([]);
        });

        it('should populate empty fallbacks and an edit title when brand fields are missing', () => {
            dialogData.association = {
                id: 1,
                locationBrand: '',
            };

            mockLocationBrandService.getLocationBrandOptions.mockReturnValue(
                of(new HttpResponse<string[]>({ body: ['Brand1'] }))
            );

            component.ngOnInit();

            expect(component.dialogTitle).toBe('Edit Location Brand : ');
            expect(component.addEditForm.getRawValue()).toEqual({
                locationBrand: '',
                displayBrand: '',
                brandRegion: '',
            });
        });

        it('should show error when loading options fails', () => {
            const error = new HttpErrorResponse({
                error: { message: 'Load error' },
                status: 500,
            });

            mockLocationBrandService.getLocationBrandOptions.mockReturnValue(
                throwError(() => error)
            );

            component.ngOnInit();

            expect(mockAlertService.error).toHaveBeenCalledWith(
                'Failed to load location brand options',
                null,
                null
            );
        });
    });

    describe('save', () => {
        beforeEach(() => {
            const optionsResponse = new HttpResponse<string[]>({
                body: ['Brand1', 'Brand2'],
            });

            mockLocationBrandService.getLocationBrandOptions.mockReturnValue(of(optionsResponse));
            component.ngOnInit();
        });

        it('should not call service when form is invalid', () => {
            component.addEditForm.patchValue({
                locationBrand: '',
                displayBrand: '',
                brandRegion: '',
            });

            component.save();

            expect(mockLocationBrandService.createLocationBrandAssociation).not.toHaveBeenCalled();
            expect(mockLocationBrandService.updateLocationBrandAssociation).not.toHaveBeenCalled();
        });

        it('should create new association on save in add mode', () => {
            const association: ILocationBrandAssociation = {
                locationBrand: 'Brand1',
                displayBrand: 'Selected1',
                brandRegion: 'Global',
            };

            component.addEditForm.patchValue(association);

            mockLocationBrandService.createLocationBrandAssociation.mockReturnValue(of(void 0));

            component.save();

            expect(mockLocationBrandService.createLocationBrandAssociation).toHaveBeenCalledWith(
                association
            );
            expect(mockAlertService.success).toHaveBeenCalledWith(
                'Location Brand association was successfully created!',
                null,
                null
            );
            expect(mockDialogRef.close).toHaveBeenCalledWith('success');
            expect(mockLocationBrandDataService.setTableRowsRefresh).toHaveBeenCalled();
        });

        it('should update association on save in edit mode', () => {
            dialogData.association = {
                id: 234,
                brandId: 91,
                locationBrand: 'Brand1',
                displayBrand: 'Selected1',
                brandRegion: 'Global',
            };

            component.ngOnInit();

            component.addEditForm.patchValue({
                displayBrand: 'UpdatedSelected',
                brandRegion: 'Germany',
            });

            const updatedAssociation: ILocationBrandAssociation = {
                id: 234,
                brandId: 91,
                locationBrand: 'Brand1',
                displayBrand: 'UpdatedSelected',
                brandRegion: 'Germany',
            };

            mockLocationBrandService.updateLocationBrandAssociation.mockReturnValue(of(void 0));

            component.save();

            expect(mockLocationBrandService.updateLocationBrandAssociation).toHaveBeenCalledWith(
                234,
                updatedAssociation
            );
            expect(mockAlertService.success).toHaveBeenCalledWith(
                'Location Brand association was successfully updated!',
                null,
                null
            );
            expect(mockDialogRef.close).toHaveBeenCalledWith('success');
        });

        it('should handle save error and show API message', () => {
            component.addEditForm.patchValue({
                locationBrand: 'Brand1',
                displayBrand: 'Selected1',
                brandRegion: 'Global',
            });

            const error = new HttpErrorResponse({
                error: { message: 'Server error' },
                status: 500,
            });

            mockLocationBrandService.createLocationBrandAssociation.mockReturnValue(
                throwError(() => error)
            );

            component.save();

            expect(mockAlertService.error).toHaveBeenCalledWith('Server error', null, null);
        });

        it('should save empty strings when display brand and brand region values are missing', () => {
            component.addEditForm.get('displayBrand')?.clearValidators();
            component.addEditForm.get('brandRegion')?.clearValidators();
            component.addEditForm.patchValue({
                locationBrand: 'Brand1',
                displayBrand: null,
                brandRegion: null,
            });
            component.addEditForm.updateValueAndValidity();

            mockLocationBrandService.createLocationBrandAssociation.mockReturnValue(of(void 0));

            component.save();

            expect(mockLocationBrandService.createLocationBrandAssociation).toHaveBeenCalledWith({
                locationBrand: 'Brand1',
                displayBrand: '',
                brandRegion: '',
            });
        });

        it('should trim display brand and brand region before saving', () => {
            component.addEditForm.patchValue({
                locationBrand: 'Brand1',
                displayBrand: '  Selected1  ',
                brandRegion: '  Global  ',
            });

            mockLocationBrandService.createLocationBrandAssociation.mockReturnValue(of(void 0));

            component.save();

            expect(mockLocationBrandService.createLocationBrandAssociation).toHaveBeenCalledWith({
                locationBrand: 'Brand1',
                displayBrand: 'Selected1',
                brandRegion: 'Global',
            });
        });

        it('should show a duplicate combination message from the API', () => {
            component.addEditForm.patchValue({
                locationBrand: 'Brand1',
                displayBrand: 'Selected1',
                brandRegion: 'Global',
            });

            const error = new HttpErrorResponse({
                error: { detail: 'Location Brand, Display Brand and Brand Region must be unique.' },
                status: 409,
            });

            mockLocationBrandService.createLocationBrandAssociation.mockReturnValue(
                throwError(() => error)
            );

            component.save();

            expect(mockAlertService.error).toHaveBeenCalledWith(
                'Location Brand, Display Brand and Brand Region must be unique.',
                null,
                null
            );
        });

        it('should show a string API error body', () => {
            component.addEditForm.patchValue({
                locationBrand: 'Brand1',
                displayBrand: 'Selected1',
                brandRegion: 'Global',
            });

            mockLocationBrandService.createLocationBrandAssociation.mockReturnValue(
                throwError(() => new HttpErrorResponse({ error: 'Plain text error', status: 500 }))
            );

            component.save();

            expect(mockAlertService.error).toHaveBeenCalledWith('Plain text error', null, null);
        });

        it('should fall back to the error message and then the default save message', () => {
            component.addEditForm.patchValue({
                locationBrand: 'Brand1',
                displayBrand: 'Selected1',
                brandRegion: 'Global',
            });

            mockLocationBrandService.createLocationBrandAssociation.mockReturnValue(
                throwError(() => ({ message: 'Network failed' }))
            );
            component.save();
            expect(mockAlertService.error).toHaveBeenCalledWith('Network failed', null, null);

            mockLocationBrandService.createLocationBrandAssociation.mockReturnValue(
                throwError(() => ({}))
            );
            component.save();
            expect(mockAlertService.error).toHaveBeenCalledWith('Save failed. Please try again.', null, null);
        });
    });

    describe('form validation rules', () => {
        beforeEach(() => {
            const optionsResponse = new HttpResponse<string[]>({
                body: ['Brand1', 'Brand2'],
            });

            mockLocationBrandService.getLocationBrandOptions.mockReturnValue(of(optionsResponse));
            component.ngOnInit();
        });

        it('should enforce required validators', () => {
            expect(component.addEditForm.get('locationBrand')?.hasError('required')).toBe(true);
            expect(component.addEditForm.get('displayBrand')?.hasError('required')).toBe(true);
            expect(component.addEditForm.get('brandRegion')?.hasError('required')).toBe(true);
            expect(component.addEditForm.get('brandRegion')?.value).toBe('');
        });

        it('should enforce maxlength validator on displayBrand', () => {
            const longValue = 'a'.repeat(101);

            component.addEditForm.patchValue({
                locationBrand: 'Brand1',
                displayBrand: longValue,
            });

            expect(component.addEditForm.get('displayBrand')?.hasError('maxlength')).toBe(true);
        });

        it('should enforce required and maxlength validators on brandRegion', () => {
            component.addEditForm.patchValue({
                brandRegion: '',
            });
            expect(component.addEditForm.get('brandRegion')?.hasError('required')).toBe(true);

            component.addEditForm.patchValue({
                brandRegion: 'a'.repeat(101),
            });
            expect(component.addEditForm.get('brandRegion')?.hasError('maxlength')).toBe(true);
        });

        it('should be valid when all fields satisfy validators', () => {
            component.addEditForm.patchValue({
                locationBrand: 'Brand1',
                displayBrand: 'Selected1',
                brandRegion: 'Germany',
            });

            expect(component.addEditForm.valid).toBe(true);
        });
    });
});
