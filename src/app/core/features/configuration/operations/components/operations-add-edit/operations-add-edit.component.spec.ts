import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OperationsAddEditComponent } from './operations-add-edit.component';
import { FormBuilder, UntypedFormArray, UntypedFormControl, UntypedFormGroup, UntypedFormBuilder } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { OperationsService } from '../../services/operations.service';
import { HelperService } from 'app/core/services/helper.service';
import { MatDialog } from '@angular/material/dialog';
import { IRowError } from 'app/shared/models/row-error.model';
import { ITransitLocation } from 'app/core/features/configuration/shared/models/transit-location.model';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { OPERATIONS_FORM_FIELDS } from 'app/core/features/configuration/operations/constants/operations-form-field.constants';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { ConfigurationFormService } from '../../../configuration-form.service';
import { CountriesService } from '../../../countries/services/countries.service';
import { AlertService } from 'app/core/services/alert.service';
import { IsFieldDisabledOperations } from 'app/core/features/configuration/operations/pipes/field-disabled-operations.pipe';
import { HasCellErrorPipe } from 'app/shared/pipes/has-cell-error.pipe';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowLeft, faSave } from '@fortawesome/free-solid-svg-icons';

describe('OperationsAddEditComponent', () => {
    let component: OperationsAddEditComponent;
    let fixture: ComponentFixture<OperationsAddEditComponent>;
    let operationsServiceMock: any;
    let helperServiceMock: any;
    let router: Router;

    beforeEach(async () => {
        operationsServiceMock = {
            getPagedCompaniesByCountry: jest.fn(),
            saveExistingOperation: jest.fn(),
            saveNewOperation: jest.fn(),
            createNewTransitLocation: jest.fn(),
        };

        helperServiceMock = {
            setLabelOnEntity: jest.fn(),
            addLabelAndSortByCode: jest.fn(),
        };

        await TestBed.configureTestingModule({
            imports: [OperationsAddEditComponent, IsFieldDisabledOperations, HasCellErrorPipe, FontAwesomeModule],
            
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                FormBuilder,
                provideHttpClient(), provideHttpClientTesting(),
                { provide: OperationsService, useValue: operationsServiceMock },
                { provide: HelperService, useValue: helperServiceMock },
                { provide: MatDialog, useValue: { open: jest.fn() } },
                { provide: ActivatedRoute, useValue: { params: of({ id: '123' }) } },
            ],
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faArrowLeft, faSave);

        fixture = TestBed.createComponent(OperationsAddEditComponent);
        component = fixture.componentInstance;
        component.requestData = {
            companies: []
        };

        router = TestBed.inject(Router);

        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    describe('onCompanySearch', () => {
        it('should fetch and update companies on search', () => {
            const mockCompanies = [{ id: 1, code: 'A', name: 'Company A' }];
            operationsServiceMock.getPagedCompaniesByCountry.mockReturnValue(of({ body: mockCompanies }));
            helperServiceMock.addLabelAndSortByCode.mockReturnValue(mockCompanies);
            component.requestData = { country: { id: 1 } } as any;
            component.onCompanySearch({ term: 'test' });
            expect(operationsServiceMock.getPagedCompaniesByCountry).toHaveBeenCalledWith({
                page: 0,
                size: 20,
                query: 'test',
                countryId: 1,
            });
            expect(component.companies).toEqual(mockCompanies);
        });
    });

    describe('updateExistingOperation', () => {
        it('should update an existing operation', () => {
            const mockResponse = { body: { id: 1, name: 'Operation 1' } };
            operationsServiceMock.saveExistingOperation.mockReturnValue(of(mockResponse));
            component.operationId = 1;
            component.updateExistingOperation();
            expect(operationsServiceMock.saveExistingOperation).toHaveBeenCalledWith(1, { companies: [], includedInPax: null });
            expect(component.requestData).toEqual(mockResponse.body);
            expect(component.operationDescription).toBe('Edit Operation: Operation 1');
        });

        it('should update the operation and clear form errors on success', () => {
            const mockResponse = { body: { id: 1, name: 'Updated Operation' } };
            operationsServiceMock.saveExistingOperation.mockReturnValue(of(mockResponse));
            component.updateExistingOperation();
            expect(component.requestData).toEqual(mockResponse.body);
            expect(component.formErrors).toEqual([]);
            expect(component.operationDescription).toBe('Edit Operation: Updated Operation');
        });

        it('should set formErrors on failure with mapped error messages', () => {
            const mockError = { error: 'Validation Error' };
            operationsServiceMock.saveExistingOperation.mockReturnValue(throwError(() => (mockError)));
            jest.spyOn(component.configurationFormService, 'mapErrorMessages').mockReturnValue([<IRowError>[]]);
            component.updateExistingOperation();
            expect(component.formErrors).toEqual([[]]);
        });

        it('should handle errors during update', () => {
            const mockError = { error: 'Error occurred' };
            operationsServiceMock.saveExistingOperation.mockReturnValue(throwError(() => (mockError)));
            jest.spyOn(component.configurationFormService, 'mapErrorMessages').mockReturnValue([<IRowError>{}]);
            component.updateExistingOperation();
            expect(component.formErrors).toEqual([{}]);
        });
    });

    describe('onFieldBlur', () => {
        it('should handle all onFieldBlur scenarios correctly', () => {
            const field = {
                inputType: 'text',
                formControlName: 'sampleField',
                onBlur: 'customOnBlurMethod',
                formControl: new UntypedFormControl('   initial value   '),
            };
            const col = { field: 'colField', inputType: 'number' };
            const event = { target: { value: '   new value   ' }, relatedTarget: null };
            const fieldValue = 'testFieldValue';
            const index = 0;

            // Mock methods
            jest.spyOn(component, 'shouldReturnOnBlur').mockReturnValue(false);
            jest.spyOn(component, 'handleTextInputBlur').mockImplementation();
            jest.spyOn(component, 'invokeCustomOnBlur').mockImplementation();
            jest.spyOn(component, 'getControl').mockReturnValue(new UntypedFormControl(''));
            jest.spyOn(component, 'handleInputValue').mockImplementation();
            component['customOnBlurMethod'] = jest.fn();
            component.addEditForm.addControl('sampleField', new UntypedFormControl('   sample value   '));
            component.onFieldBlur(field, event, fieldValue, index, col);
            expect(component.shouldReturnOnBlur).toHaveBeenCalledWith(event);
            expect(component.handleTextInputBlur).toHaveBeenCalledWith(field, event);
            expect(component.invokeCustomOnBlur).toHaveBeenCalledWith(field, event, fieldValue, index);
            expect(component.getControl).toHaveBeenCalledWith(field, index, col);
            expect(component.handleInputValue).toHaveBeenCalled();
        });

        it('should handle number input values correctly', () => {
            const control = new UntypedFormControl();
            const event = { target: { value: '-42' } };
            component.handleNumberInputValue(control, event);
            expect(control.value).toBe(null);
            control.setValue(5);
            event.target.value = '';
            component.handleNumberInputValue(control, event);
            expect(control.value).toEqual(5);
            control.setValue(10);
            event.target.value = '10';
            component.handleNumberInputValue(control, event);
            expect(control.value).toBe(10);
            event.target.value = 'invalid';
            component.handleNumberInputValue(control, event);
            expect(control.value).toBe(10);
        });

        it('should trim text input and update the form control value', () => {
            const field = { formControlName: 'exampleField', inputType: 'text' };
            component.addEditForm = new UntypedFormGroup({
                exampleField: new UntypedFormControl('  trimmed value  '),
            });
            const event = { relatedTarget: null, target: { value: '  trimmed value  ' } };
            component.onFieldBlur(field, event);
            expect(component.addEditForm.controls['exampleField'].value).toBe('trimmed value');
        });

        it('should not process blur if event target is a MAT-OPTION', () => {
            const event = { relatedTarget: { nodeName: 'MAT-OPTION' } };
            const field = {};
            jest.spyOn(component, 'handleTextInputBlur');
            component.onFieldBlur(field, event);
            expect(component.handleTextInputBlur).not.toHaveBeenCalled();
        });

        it('should handle number input if input is empty', () => {
            const field = { formControl: new UntypedFormControl(123), inputType: 'number' };
            const event = { target: { value: '' } };
            component.onFieldBlur(field, event);
            expect(field.formControl.value).toEqual(123);
        });

        it('invokeCustomOnBlur should call given methode', () => {
            const field = { formControl: new UntypedFormControl(123), inputType: 'number', onBlur: 'onAutocompleteBlur' };
            const event = { target: { value: '' } };
            const blurSpy = jest.spyOn(component, 'onAutocompleteBlur').mockImplementation();
            component.invokeCustomOnBlur(field, event);
            expect(blurSpy).toHaveBeenCalled();
        });
    });

    describe('createNewTransitLocation', () => {
        it('should add a new transit location to the form array', () => {
            const mockTransitLocation = { id: 1, name: 'Location A' };
            const mockResponse = { body: mockTransitLocation };
            operationsServiceMock.createNewTransitLocation.mockReturnValue(of(mockResponse));
            component.addEditForm = new UntypedFormGroup({
                transitLocations: new UntypedFormArray([]),
            });
            component.createNewTransitLocation(mockTransitLocation);

            const formArray = component.addEditForm.controls['transitLocations'] as UntypedFormArray;
            expect(formArray.length).toBe(1);
        });
        it('should handle an empty response body gracefully', () => {
            operationsServiceMock.createNewTransitLocation.mockReturnValue(of({ body: null }));
            component.createNewTransitLocation({ id: 1, name: 'Test Location' });
            const formArray = component.addEditForm.controls['transitLocations'] as UntypedFormArray;
            expect(formArray?.length).toBe(undefined);
            expect(component.transitLocationMultipleInput).toBeUndefined();
        });

        it('should handle errors while creating a new transit location', () => {
            const mockError = { error: 'Error occurred' };
            operationsServiceMock.createNewTransitLocation.mockReturnValue(throwError(() => (mockError)));
            jest.spyOn(component, 'onNewTransitLocationError');
            component.createNewTransitLocation({ id: 1, name: 'Location A' });
            expect(component.onNewTransitLocationError).toHaveBeenCalledWith(mockError);
        });
    });

    describe('getSortedTransitLocations', () => {
        it('should sort transit locations by iata code', () => {
            const unsortedLocations = [
                { iata: 'ZRH' },
                { iata: 'ATL' },
                { iata: 'LAX' }
            ] as ITransitLocation[];
            const sortedLocations = component.getSortedTransitLocations(unsortedLocations);
            expect(sortedLocations).toEqual([
                { iata: 'ATL' },
                { iata: 'LAX' },
                { iata: 'ZRH' }
            ]);
        });
    });

    describe('saveNewOperation', () => {
        it('should save a new operation and update requestData', () => {
            const mockResponse = { body: { id: 1, name: 'New Operation' } };
            operationsServiceMock.saveNewOperation.mockReturnValue(of(mockResponse));
            component.saveNewOperation();
            expect(operationsServiceMock.saveNewOperation).toHaveBeenCalled();
            expect(component.requestData).toEqual({ companies: [] });
            expect(component.operationId).toBe('123');
            expect(component.operationDescription).toBe(undefined);
        });

        it('should handle no response body gracefully', () => {
            operationsServiceMock.saveNewOperation.mockReturnValue(of({ body: null }));
            component.saveNewOperation();
            expect(component.requestData).not.toBeNull();
            expect(component.operationDescription).toBeUndefined();
        });

        it('should handle errors during save', () => {
            const mockError = { error: 'Error occurred' };
            operationsServiceMock.saveNewOperation.mockReturnValue(throwError(() => (mockError)));
            jest.spyOn(component.configurationFormService, 'mapErrorMessages').mockReturnValue([<IRowError>{}]);
            component.saveNewOperation();
            expect(component.formErrors).toEqual([{}]);
        });
    });

    it('should navigate back', () => {
        const navigateSpy: jest.SpyInstance = jest.spyOn(router, 'navigate');

        component.navigateBack();

        expect(navigateSpy).toHaveBeenCalledWith(['/configuration/operations']);
    });

    it('should push to formArray', () => {
        const pushToFormArraySpy = jest.spyOn(component, 'pushToFormArray');
        jest.spyOn(operationsServiceMock, 'createNewTransitLocation').mockReturnValue(of(new HttpResponse({body: {}})));
        const transitLocationsFields = OPERATIONS_FORM_FIELDS.find(f => f.field ==='transitLocations');

        component.addInput(transitLocationsFields);

        expect(pushToFormArraySpy).toHaveBeenCalled();
    });

    describe('getAddButtonTooltip', () => {
        it('should ask for saving the location first', () => {
            const countryField = OPERATIONS_FORM_FIELDS.find(f => f.field === 'country');
            delete component.operationId;

            const tooltip = component.getAddButtonTooltip(countryField);

            expect(tooltip).toEqual('Make sure to save the operation first.');
        });

        it('should ask for the field not being empty', () => {
            const countryField = OPERATIONS_FORM_FIELDS.find(f => f.field === 'transitLocations');

            const tooltip = component.getAddButtonTooltip(countryField);

            expect(tooltip).toEqual(`Field ${countryField.label} cannot be empty.`);

        });
    });

    describe('Included in PAX flag', () => {
        it('should map missing includedInPax from the API as null (No selection)', () => {
            helperServiceMock.addLabelAndSortByCode.mockReturnValue([]);
            component.mapOperationToForm({
                id: 1,
                name: 'Op',
                companies: [],
                transitLocations: []
            } as any);

            expect(component.requestData.includedInPax).toBeNull();
        });

        it('should preserve includedInPax true from the API', () => {
            helperServiceMock.addLabelAndSortByCode.mockReturnValue([]);
            component.mapOperationToForm({
                id: 1,
                name: 'Op',
                companies: [],
                transitLocations: [],
                includedInPax: true
            } as any);

            expect(component.requestData.includedInPax).toBe(true);
        });

        it('should preserve includedInPax false from the API', () => {
            helperServiceMock.addLabelAndSortByCode.mockReturnValue([]);
            component.mapOperationToForm({
                id: 1,
                name: 'Op',
                companies: [],
                transitLocations: [],
                includedInPax: false
            } as any);

            expect(component.requestData.includedInPax).toBe(false);
        });

        it('should include includedInPax in the save payload', () => {
            component.addEditForm = new UntypedFormGroup({
                includedInPax: new UntypedFormControl(true)
            });
            component.requestData = { companies: [] };

            expect(component.mapFormToOperation().includedInPax).toBe(true);
        });

        it('should persist null when Included in PAX is No selection', () => {
            component.addEditForm = new UntypedFormGroup({
                includedInPax: new UntypedFormControl(null)
            });
            component.requestData = { companies: [] };

            expect(component.mapFormToOperation().includedInPax).toBeNull();
        });

        it('should expose Included in PAX options including No selection', () => {
            expect(component.includedInPaxRadioOptions).toEqual(
                expect.arrayContaining([
                    expect.objectContaining({ label: 'Yes', value: true }),
                    expect.objectContaining({ label: 'No', value: false }),
                    expect.objectContaining({ label: 'No selection', value: null })
                ])
            );
        });
    });
});

describe('On Search', () => {
    let component: OperationsAddEditComponent;
    let fixture: ComponentFixture<OperationsAddEditComponent>;
    let operationsService: any;
    let helperService: any;
    let formBuilder: UntypedFormBuilder;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [OperationsAddEditComponent],
            providers: [
                UntypedFormBuilder,
                provideHttpClient(), provideHttpClientTesting(),
                { provide: OperationsService, useValue: { getPagedCompaniesByCountry: jest.fn(() => of({ body: [] })), getAllCompaniesByCountry: jest.fn(() => of({ body: [] })), getTransitLocationsByCountry: jest.fn(() => of({ body: [] })), createNewTransitLocation: jest.fn(() => of({ body: {} })), saveExistingOperation: jest.fn(() => of({ body: {} })), saveNewOperation: jest.fn(() => of({ body: {} })), getOperationDetails: jest.fn(() => of({})) } },
                { provide: HelperService, useValue: { addLabelAndSortByCode: jest.fn(() => []), setLabelOnEntity: jest.fn(() => 'label'), addLabelToElements: jest.fn(() => []), sortByLabel: jest.fn(() => []) } },
                { provide: Router, useValue: { navigate: jest.fn() } },
                { provide: ActivatedRoute, useValue: { params: of({}) } },
                { provide: MatDialog, useValue: {} },
                { provide: ConfigurationFormService, useValue: { mapErrorMessages: jest.fn(() => []) } },
                { provide: CountriesService, useValue: { getCountries: jest.fn(() => of({ body: { content: [] } })) } },
                { provide: AlertService, useValue: { success: jest.fn(), error: jest.fn(), get: jest.fn(() => []) } }
            ]
        }).compileComponents();
        fixture = TestBed.createComponent(OperationsAddEditComponent);
        component = fixture.componentInstance;
        operationsService = TestBed.inject(OperationsService);
        helperService = TestBed.inject(HelperService);
        formBuilder = TestBed.inject(UntypedFormBuilder);
        component.addEditForm = formBuilder.group({ companies: formBuilder.control([]), transitLocations: formBuilder.array([]) });
        component.fields = [{ field: 'companies', inputType: 'text', formControl: formBuilder.control([]) }, { field: 'transitLocations', inputType: 'text', formControl: formBuilder.control([]) }];
        component.requestData = { companies: [], country: { id: 1 }, transitLocations: [] };
    });

    it('should call onAutocompleteSearch and early return', () => {
        const field = {};
        expect(() => component.onAutocompleteSearch(field, {})).not.toThrow();
    });
    it('should call onAutocompleteSearch and call search', () => {
        const field = { onSearch: 'onCountrySearch' };
        const spy = jest.spyOn(component, 'onCountrySearch').mockImplementation();
        component.onAutocompleteSearch(field, {});
        expect(spy).toHaveBeenCalled();
    });
    it('should call onCountrySearch and update countries', () => {
        helperService.addLabelAndSortByCode.mockReturnValue([{ id: 1 }]);
        component.countriesService = { getCountries: jest.fn(() => of({ body: { content: [{ id: 1 }] } })) } as any;
        component.onCountrySearch({ target: { value: 'test' } });
        expect(component.countries).toBeDefined();
    });
    it('should call onTransitLocationSearch and update transitLocations', () => {
        helperService.addLabelToElements.mockReturnValue([{ id: 1 }]);
        helperService.sortByLabel.mockReturnValue([{ id: 1 }]);
        operationsService.getTransitLocationsByCountry.mockReturnValue(of({ body: [{ id: 1 }] }));
        component.onTransitLocationSearch({ target: { value: 'test' } });
        expect(component.transitLocations).toBeDefined();
    });
    it('should call onFieldChange and early return', () => {
        const field = {};
        expect(() => component.onFieldChange(field, {})).not.toThrow();
    });
    it('should call onFieldChange and call method', () => {
        const field = { onChange: 'onCountryChange' } as any;
        const spy = jest.spyOn(component, 'onCountryChange').mockImplementation();
        component.onFieldChange(field, {});
        expect(spy).toHaveBeenCalled();
    });
    it('should call changeFieldType', () => {
        component.fields = [{ field: 'foo', inputType: 'text' }];
        component.changeFieldType('foo', 'number');
        expect(component.fields[0].inputType).toBe('number');
    });
    it('should call onCountryChange and enable/disable fields', () => {
        component.addEditForm.addControl('companies', formBuilder.control([]));
        component.addEditForm.addControl('transitLocations', formBuilder.control([]));
        component.onCountryChange();
        expect(component.addEditForm.controls['companies'].enabled).toBe(true);
    });
    it('should call enableOrDisableField', () => {
        component.addEditForm.addControl('foo', formBuilder.control([]));
        (component as any).enableOrDisableField('foo', 'enable');
        expect(component.addEditForm.controls['foo'].enabled).toBe(true);
    });
    it('should call onFieldSelectAll and early return', () => {
        const field = { field: 'companies' };
        component.addEditForm.addControl('companies', formBuilder.control([]));
        expect(() => component.onFieldSelectAll(field, {} as any)).not.toThrow();
    });
    it('should call onFieldSelectAll and call method', () => {
        const field = { field: 'companies', onSelectAll: 'selectAllCompanies' };
        component.addEditForm.addControl('companies', formBuilder.control([]));
        const spy = jest.spyOn(component, 'selectAllCompanies').mockImplementation();
        component.onFieldSelectAll(field, { checked: true } as any);
        expect(spy).toHaveBeenCalled();
    });
    it('should call selectAllCompanies checked', () => {
        const field = { field: 'companies', formControl: formBuilder.control([]) };
        component.fields = [field];
        operationsService.getAllCompaniesByCountry.mockReturnValue(of({ body: [{ id: 1 }] }));
        component.requestData.country = { id: 1 };
        component.selectAllCompanies({ checked: true } as any);
        expect(component.numberOfTotalCompanies).toBeDefined();
    });
    it('should call selectAllCompanies unchecked', () => {
        const field = { field: 'companies', formControl: formBuilder.control([]) };
        component.fields = [field];
        component.addEditForm.addControl('companies', formBuilder.control([]));
        component.helperService.resetField = jest.fn();
        component.selectAllCompanies({ checked: false } as any);
        expect(component.transitLocationMultipleInput).toEqual(undefined);
    });
    it('should call allOptionsSelected and call method', () => {
        const field = { allOptionsSelected: 'allCompaniesAreSelected' };
        const spy = jest.spyOn(component, 'allCompaniesAreSelected').mockReturnValue(true);
        expect(component.allOptionsSelected(field)).toBe(true);
        spy.mockRestore();
    });
    it('should call allCompaniesAreSelected', () => {
        component.addEditForm.controls['companies'].setValue([{ id: 1 }, { id: 2 }]);
        component.numberOfTotalCompanies = 2;
        expect(component.allCompaniesAreSelected()).toBe(true);
    });
    it('should call isOptionSelected and call method', () => {
        const field = { isOptionSelected: 'isCompanySelected' };
        const spy = jest.spyOn(component, 'isCompanySelected').mockReturnValue(true);
        expect(component.isOptionSelected(field, {})).toBe(true);
        spy.mockRestore();
    });
    it('should call isCompanySelected', () => {
        component.requestData.companies = [{ id: 1 }];
        expect(component.isCompanySelected({ id: 1 })).toBe(true);
    });
    it('should call mapFormToOperation', () => {
        component.requestData.companies = [{ id: 1, code: 'c', name: 'n' }];
        const result = component.mapFormToOperation();
        expect(result.companies[0]).toEqual({ id: 1, code: 'c', name: 'n' });
    });
});

describe('Change Detection', () => {
    let component: OperationsAddEditComponent;
    let fixture: ComponentFixture<OperationsAddEditComponent>;
    let formBuilder: UntypedFormBuilder;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [OperationsAddEditComponent],
            providers: [
                UntypedFormBuilder,
                provideHttpClient(), provideHttpClientTesting(),
                { provide: OperationsService, useValue: { getOperationDetails: jest.fn(() => of({ id: 1, name: 'Op', country: { id: 1 }, companies: [], transitLocations: [] })), getAllCompaniesByCountry: jest.fn(() => of({ body: [{ id: 1 }] })) } },
                { provide: HelperService, useValue: { setLabelOnEntity: jest.fn(() => 'label'), addLabelAndSortByCode: jest.fn(() => []), addLabelToElements: jest.fn(() => []), sortByLabel: jest.fn(() => []) } },
                { provide: Router, useValue: { navigate: jest.fn() } },
                { provide: ActivatedRoute, useValue: { params: of({ id: 1 }) } },
                { provide: MatDialog, useValue: {} },
                { provide: ConfigurationFormService, useValue: { initFormControls: jest.fn(() => new UntypedFormGroup({})), mapErrorMessages: jest.fn(() => []) } },
                { provide: CountriesService, useValue: { getCountries: jest.fn(() => of({ body: { content: [] } })) } },
                { provide: AlertService, useValue: { success: jest.fn(), error: jest.fn(), get: jest.fn(() => []) } }
            ]
        }).compileComponents();
        fixture = TestBed.createComponent(OperationsAddEditComponent);
        component = fixture.componentInstance;
        formBuilder = TestBed.inject(UntypedFormBuilder);
        component.addEditForm = formBuilder.group({ companies: formBuilder.control([]), transitLocations: formBuilder.array([]) });
        component.fields = [{ field: 'companies', inputType: 'text', formControl: formBuilder.control([]) }, { field: 'transitLocations', inputType: 'text', formControl: formBuilder.control([]) }];
        component.requestData = { companies: [], country: { id: 1 }, transitLocations: [] };
    });

    it('should call ngOnInit with id', () => {
        const spy = jest.spyOn(component, 'getTransitLocationDetails').mockImplementation();
        component.activatedRoute = { params: of({ id: 1 }) } as any;
        component.ngOnInit();
        expect(spy).toHaveBeenCalled();
    });
    it('should call ngOnInit without id', () => {
        const spy = jest.spyOn(component, 'listenToFormChanges').mockImplementation();
        component.activatedRoute = { params: of({}) } as any;
        component.ngOnInit();
        expect(spy).toHaveBeenCalled();
    });
    it('should update requestData on listenToFormChanges', () => {
        component.addEditForm = formBuilder.group({ foo: formBuilder.control('bar') });
        component.requestData = { foo: 'baz' } as any;
        component.listenToFormChanges();
        component.addEditForm.controls['foo'].setValue('new');
        expect(component.requestData['foo']).toBe('new');
    });
    it('should test isAddButtonDisabled', () => {
        component.operationId = 1;
        component['someInput'] = 'val';
        expect(component.isAddButtonDisabled({ multipleInputName: 'someInput' })).toBe(false);
        expect(component.isAddButtonDisabled({ multipleInputName: 'otherInput' })).toBe(true);
    });
    it('should test handleInputValue for text and number', () => {
        const control = new UntypedFormControl('abc');
        component.handleInputValue(control, 'text', { target: { value: '' } });
        expect(control.value).toBe(null);
        const numControl = new UntypedFormControl(5);
        const spy = jest.spyOn(component, 'handleNumberInputValue').mockImplementation();
        component.handleInputValue(numControl, 'number', { target: { value: '5' } });
        expect(spy).toHaveBeenCalled();
    });
    it('should test save for existent and new', () => {
        const updateSpy = jest.spyOn(component, 'updateExistingOperation').mockImplementation();
        const saveSpy = jest.spyOn(component, 'saveNewOperation').mockImplementation();
        component.operationId = 1;
        component.save();
        expect(updateSpy).toHaveBeenCalled();
        component.operationId = undefined;
        component.save();
        expect(saveSpy).toHaveBeenCalled();
    });
    it('should call onSuccess and onError', () => {
        component.requestData = { name: 'Test' };
        component.operationId = 1;
        (component as any).alertService = { success: jest.fn(), error: jest.fn(), get: jest.fn(() => []) };
        component.onSuccess();
        expect(component.alertService.success).toHaveBeenCalled();
        component.onError();
        expect(component.alertService.error).toHaveBeenCalled();
    });
    it('should call getTransitLocationDetails and set up form', () => {
        jest.spyOn(component, 'mapOperationToForm').mockImplementation();
        component.configurationFormService = { initFormControls: jest.fn(() => new UntypedFormGroup({})), mapErrorMessages: jest.fn(() => []) } as any;
        component.listenToFormChanges = jest.fn();
        component.disableEntityExistentFields = jest.fn();
        (component as any).enableCompaniesField = jest.fn();
        component.operationId = 1;
        component.operationsService = { getOperationDetails: jest.fn(() => of({ id: 1, name: 'Op', country: { id: 1 }, companies: [], transitLocations: [] })) } as any;
        component.getTransitLocationDetails();
        expect((component as any).enableCompaniesField).toHaveBeenCalled();
    });
    it('should call enableCompaniesField and set numberOfTotalCompanies', () => {
        component.requestData = { country: { id: 1 } };
        component.addEditForm.addControl('companies', formBuilder.control([]));
        component.operationsService = { getAllCompaniesByCountry: jest.fn(() => of({ body: [{ id: 1 }, { id: 2 }] })) } as any;
        (component as any).enableCompaniesField();
        expect(component.numberOfTotalCompanies).toBe(2);
    });
    it('should call disableEntityExistentFields', () => {
        component.fields = [{ field: 'foo', disabledIfEntityExistent: true }];
        component.addEditForm.addControl('foo', formBuilder.control('bar'));
        component.disableEntityExistentFields();
        expect(component.addEditForm.controls['foo'].disabled).toBe(true);
    });
    it('should call allOptionsSelected with no method', () => {
        expect(component.allOptionsSelected({})).toBeUndefined();
    });
    it('should call isOptionSelected with no method', () => {
        expect(component.isOptionSelected({}, {})).toBeUndefined();
    });
});















