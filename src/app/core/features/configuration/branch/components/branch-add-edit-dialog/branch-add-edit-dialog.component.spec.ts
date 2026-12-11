import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BranchAddEditDialogComponent } from './branch-add-edit-dialog.component';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { ConfigurationFormService } from '../../../configuration-form.service';
import { BranchService } from '../../services/branch.service';
import { BranchDataService } from '../../services/branch-data.service';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HelperService } from 'app/core/services/helper.service';
import { BRANCH_FORM_FIELDS } from 'app/core/features/configuration/branch/constants/branch-add-edit-form-fields.constants';
import { HasCellErrorPipe } from 'app/shared/pipes/has-cell-error.pipe';
import { GetFieldErrorPipe } from 'app/shared/pipes/get-field-error.pipe';
import { CountriesService } from '../../../countries/services/countries.service';

describe('BranchAddEditDialogComponent', () => {
    let component: BranchAddEditDialogComponent;
    let fixture: ComponentFixture<BranchAddEditDialogComponent>;
    let branchServiceMock: any;
    let configurationFormServiceMock: any;
    let matDialogRefMock: any;
    let countriesServiceMock: any;
    let helperService: HelperService;

    beforeEach(async () => {
        branchServiceMock = {
            updateExistingBranch: jest.fn(() => of({})),
            saveNewBranch: jest.fn(() => of({})),
            getBranchCode: jest.fn(() => of({}))
        };
        configurationFormServiceMock = {
            mapErrorMessages: jest.fn(),
        };
        matDialogRefMock = {
            close: jest.fn(),
        };
        countriesServiceMock = {
            getCountries: jest.fn(() => of({ body: { content: [] } }))
        };
        await TestBed.configureTestingModule({
            schemas: [NO_ERRORS_SCHEMA],
            imports: [
                BranchAddEditDialogComponent, HasCellErrorPipe, GetFieldErrorPipe,
                ReactiveFormsModule,
                BrowserAnimationsModule,
                MatAutocompleteModule,
                MatInputModule,
                MatTooltipModule,
                MatFormFieldModule,
                MatButtonModule,
                MatIconModule,
                MatDialogModule
            ],
            providers: [
                { provide: MatDialogRef, useValue: matDialogRefMock },
                { provide: MAT_DIALOG_DATA, useValue: { branch: { id: 1 } } },
                { provide: BranchService, useValue: branchServiceMock },
                { provide: CountriesService, useValue: countriesServiceMock },
                BranchDataService,
                ConfigurationFormService,
                HelperService
            ],
        }).compileComponents();
        fixture = TestBed.createComponent(BranchAddEditDialogComponent);
        component = fixture.componentInstance;
        helperService = TestBed.inject(HelperService);
        configurationFormServiceMock = TestBed.inject(ConfigurationFormService);
        fixture.detectChanges();
    });

    it('should initialize a dialog with branch data', () => {
        expect(component.branch).toEqual({
            branch: {
                code: undefined,
                name: undefined
            },
            id: 1
        });
    });

    it('should initialize the dialog', () => {
        component.data = { branch: { id: 2 } };
        component.initializeDialog()
        expect(component.branch.id).toEqual(2);
    });

    it('should handle error in updateExistingBranch', () => {
        jest.spyOn(branchServiceMock, 'updateExistingBranch').mockReturnValue(throwError(() => new HttpErrorResponse({ status: 400 })));
        const mapErrorSpy = jest.spyOn(configurationFormServiceMock, 'mapErrorMessages');
        component.updateExistingBranch();
        expect(mapErrorSpy).toHaveBeenCalled();
    });

    it('should handle error in saveNewBranch', () => {
        jest.spyOn(branchServiceMock, 'saveNewBranch').mockReturnValue(throwError(() => new HttpErrorResponse({ status: 400 })));
        const mapErrorSpy = jest.spyOn(configurationFormServiceMock, 'mapErrorMessages');
        component.saveNewBranch();
        expect(mapErrorSpy).toHaveBeenCalled();
    });

    it('should disable entity existent fields correctly', () => {
        const fields = [{ subFields: [{}, {}] }];
        const spy = jest.spyOn(helperService, 'resetField');
        component.disableEntityExistentFields(fields);
        expect(spy).toHaveBeenCalledTimes(0);
    });

    it('should clear field if event target value is not empty', () => {
        const resetFieldSpy = jest.spyOn(helperService, 'resetField');
        const field = BRANCH_FORM_FIELDS.find(f => f.field === 'country');
        const event = {
            target: {
                value: {}
            }
        };

        component.clearField(field, event);

        expect(resetFieldSpy).toHaveBeenCalled();
    });

    it('should not clear field if event target value is empty', () => {
        const resetFieldSpy = jest.spyOn(helperService, 'resetField');
        const field = BRANCH_FORM_FIELDS.find(f => f.field === 'country');
        const event = {
            target: {
                value: ''
            }
        };

        component.clearField(field, event);

        expect(resetFieldSpy).not.toHaveBeenCalled();
    });

    it('should update existing branch if id exists', () => {
        const updateExistingBranch = jest.spyOn(component, 'updateExistingBranch');
        jest.spyOn(component, 'isBranchExistent').mockReturnValue(true);

        component.save();

        expect(updateExistingBranch).toHaveBeenCalled();
    });

    it('should save new branch if id does not exist', () => {
        const saveNewBranch = jest.spyOn(component, 'saveNewBranch');
        jest.spyOn(component, 'isBranchExistent').mockReturnValue(false);

        component.save();

        expect(saveNewBranch).toHaveBeenCalled();
    });

    it('should call updateExistingBranch and handle success', () => {
        branchServiceMock.updateExistingBranch.mockReturnValue(of({}));
        jest.spyOn(component, 'updateAfterSave');
        component.updateExistingBranch();
        expect(branchServiceMock.updateExistingBranch).toHaveBeenCalled();
        expect(component.updateAfterSave).toHaveBeenCalled();
    });
    it('should call updateExistingBranch and handle error', () => {
        const errorResponse = new HttpErrorResponse({});
        branchServiceMock.updateExistingBranch.mockReturnValue(throwError(() => errorResponse));
        configurationFormServiceMock.mapErrorMessages = jest.fn().mockReturnValue(['error']);
        component.updateExistingBranch();
        expect(branchServiceMock.updateExistingBranch).toHaveBeenCalled();
        expect(configurationFormServiceMock.mapErrorMessages).toHaveBeenCalledWith(errorResponse);
        expect(component.formErrors).toEqual(['error']);
    });

    it('should call saveNewBranch and handle success', () => {
        branchServiceMock.saveNewBranch.mockReturnValue(of({}));
        jest.spyOn(component, 'updateAfterSave');
        component.saveNewBranch();
        expect(branchServiceMock.saveNewBranch).toHaveBeenCalled();
        expect(component.updateAfterSave).toHaveBeenCalled();
    });

    it('should call saveNewBranch and handle error', () => {
        const errorResponse = new HttpErrorResponse({});
        branchServiceMock.saveNewBranch.mockReturnValue(throwError(() => errorResponse));
        configurationFormServiceMock.mapErrorMessages = jest.fn().mockReturnValue(['error']);
        component.saveNewBranch();
        expect(branchServiceMock.saveNewBranch).toHaveBeenCalled();
        expect(component.formErrors).toEqual(['error']);
    });

    it('should perform search onAutocompleteSearch', () => {
        const onCountrySearchSpy = jest.spyOn(component, 'onCountrySearch');
        const field = BRANCH_FORM_FIELDS.find(f => f.field === 'country');
        const event = {
            target: {
                value: {}
            }
        };

        component.onAutocompleteSearch(field, event);

        expect(onCountrySearchSpy).toHaveBeenCalled();
    });

    it('should not perform search onAutocompleteSearch if field does not have search', () => {
        const onCountrySearchSpy = jest.spyOn(component, 'onCountrySearch');
        const field = { ...BRANCH_FORM_FIELDS.find(f => f.field === 'country'), onSearch: undefined };
        const event = {
            target: {
                value: {}
            }
        };

        component.onAutocompleteSearch(field, event);

        expect(onCountrySearchSpy).not.toHaveBeenCalled();
    });

    it('should trigger onChange method on field select method', () => {
        const getBranchCodeSpy = jest.spyOn(branchServiceMock, 'getBranchCode');
        const field = BRANCH_FORM_FIELDS.find(f => f.field === 'country');
        const event = {
            source: null,
            option: null
        };
        jest.spyOn(component, 'isBranchExistent').mockReturnValue(false);
        component.addEditForm.get('country').setValue({ id: 1 });

        component.onFieldSelect(event, field);

        expect(getBranchCodeSpy).toHaveBeenCalled();
    });

    it('should trigger OnBlur from onFieldBlur method', () => {
        const onAutocompleteBlurSpy = jest.spyOn(component, 'onAutocompleteBlur');
        const field = BRANCH_FORM_FIELDS.find(f => f.field === 'country');
        const event = {
            source: null,
            option: null
        };

        component.onFieldBlur(field, event, 'value');

        expect(onAutocompleteBlurSpy).toHaveBeenCalled();
    });
});
















