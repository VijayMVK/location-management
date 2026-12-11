import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { UntypedFormBuilder } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpErrorResponse, HttpResponse, provideHttpClient } from '@angular/common/http';
import { CountriesAddEditComponent } from './countries-add-edit.component';
import { ConfigurationFormService } from '../../../configuration-form.service';
import { CountriesService } from '../../services/countries.service';
import { AlertService } from 'app/core/services/alert.service';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { IManagementCountry } from 'app/shared/models/country.model';
import { HasCellErrorPipe } from 'app/shared/pipes/has-cell-error.pipe';
import { GetFieldErrorPipe } from 'app/shared/pipes/get-field-error.pipe';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowLeft, faSave } from '@fortawesome/free-solid-svg-icons';

describe('CountriesAddEditComponent', () => {
    let component: CountriesAddEditComponent;
    let fixture: ComponentFixture<CountriesAddEditComponent>;
    let configurationFormService: ConfigurationFormService;
    let countriesService: CountriesService;
    let alertService: AlertService;
    let router: Router;

    const mockRoute = {
        params: of({}),
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [BrowserAnimationsModule, CountriesAddEditComponent, HasCellErrorPipe, GetFieldErrorPipe, FontAwesomeModule],
            
            providers: [
                ConfigurationFormService,
                CountriesService,
                AlertService,
                provideHttpClient(), provideHttpClientTesting(),
                UntypedFormBuilder,
                { provide: ActivatedRoute, useValue: mockRoute },
                { provide: Router, useValue: { navigate: jest.fn() } },
                { provide: MatDialog, useValue: {} },
            ],
            schemas: [NO_ERRORS_SCHEMA],
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faArrowLeft, faSave);

        fixture = TestBed.createComponent(CountriesAddEditComponent);
        component = fixture.componentInstance;
        configurationFormService = TestBed.inject(ConfigurationFormService);
        countriesService = TestBed.inject(CountriesService);
        alertService = TestBed.inject(AlertService);
        router = TestBed.inject(Router);

        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call getCountryDetails when id exists in route', () => {
        const getCountryDetailsSpy = jest.spyOn(component, 'getCountryDetails');
        component.ngOnInit();
        mockRoute.params = of({ id: 5 });
        component.ngOnInit();
        expect(getCountryDetailsSpy).toHaveBeenCalled();
    });

    it('should initialize form when no id in params', fakeAsync(() => {
        mockRoute.params = of({});
        jest.spyOn(configurationFormService, 'initFormControls').mockReturnValue({ valueChanges: of({}) } as any);
        component.ngOnInit();

        component.listenToFormChanges();
        tick();

        expect(component.countryDescription).toBe('New Country');
    }));

    it('should load data and initialize form in getDetails()', fakeAsync(() => {
        const mockResponse = new HttpResponse<IManagementCountry>({
            body: {
                name: 'ABC',
                codeIso: 'AB',
            },
            status: 200,
            statusText: 'OK',
        });

        component.fields = [{ field: 'name' }] as any;
        component.countryId = 10;

        jest.spyOn(countriesService, 'getCountryDetails').mockReturnValue(of(mockResponse));
        jest.spyOn(configurationFormService, 'initFormControls').mockReturnValue({
            valueChanges: of({}),
        } as any);
        const listenSpy = jest.spyOn(component, 'listenToFormChanges');
        const disableSpy = jest.spyOn(component, 'disableEntityExistentFields');

        component.getCountryDetails();
        tick();

        expect(countriesService.getCountryDetails).toHaveBeenCalledWith(10);
        expect(component.requestData).toEqual(mockResponse.body);
        expect(component.countryDescription).toBe('Edit Country: ABC');
        expect(listenSpy).toHaveBeenCalled();
        expect(disableSpy).toHaveBeenCalled();
    }));

    it('should update requestData on valueChanges', () => {
        const formMock = {
            valueChanges: of({ name: 'Updated' }),
            controls: {},
        } as any;

        component.addEditForm = formMock;
        component.requestData = { code: 'OLD' };

        component.listenToFormChanges();

        expect(component.requestData.name).toBe('Updated');
        expect(component.requestData.code).toBe('OLD');
    });

    it('should call saveNewCountry if !isCountryExistent', () => {
        const spy = jest.spyOn(component, 'saveNewCountry');
        component.countryId = null;
        component.save();
        expect(spy).toHaveBeenCalled();
    });

    it('should call updateExistingCountry if isCountryExistent', () => {
        const spy = jest.spyOn(component, 'updateExistingCountry');
        component.countryId = 123;
        component.save();
        expect(spy).toHaveBeenCalled();
    });

    it('should handle success on countriesService', () => {
        jest.spyOn(countriesService, 'saveNewCountry').mockReturnValue(of({ id: 5 }));
        jest.spyOn(component, 'disableEntityExistentFields');
        jest.spyOn(component, 'onSuccess');

        component.requestData = { name: 'Test' };
        component.formErrors = [{ error: 'e' }] as any;

        component.saveNewCountry();

        expect(component.countryId).toBe(5);
        expect(component.formErrors).toEqual([]);
        expect(component.onSuccess).toHaveBeenCalled();
    });

    it('should handle error on saveNewCountry', () => {
        const error = new HttpErrorResponse({ error: 'fail' });
        jest.spyOn(countriesService, 'saveNewCountry').mockReturnValue(throwError(() => error));
        jest.spyOn(configurationFormService, 'mapErrorMessages').mockReturnValue([{ errorMessage: 'mapped' }]);
        jest.spyOn(component, 'onError');

        component.saveNewCountry();

        expect(component.onError).toHaveBeenCalled();
        expect(component.formErrors).toEqual([{ errorMessage: 'mapped' }]);
    });

    it('should call success message onSuccess', () => {
        component.requestData = { name: 'Test' };
        jest.spyOn(alertService, 'success');
        component.countryId = 5;
        component.onSuccess();
        expect(alertService.success).toHaveBeenCalledWith('Country Test was successfully updated!', null, null);
    });

    it('should call error message onError for create', () => {
        component.requestData = { name: 'Test' };
        component.countryId = null;
        jest.spyOn(alertService, 'error');
        component.onError();
        expect(alertService.error).toHaveBeenCalledWith('Country was not created!', null, null);
    });

    it('should call error message onError for update', () => {
        component.requestData = { name: 'Test' };
        component.countryId = 10;
        jest.spyOn(alertService, 'error');
        component.onError();
        expect(alertService.error).toHaveBeenCalledWith('Country Test was not updated!', null, null);
    });

    it('should copy form value on iso blur', () => {
        const mockForm = {
            controls: {
                codeIso: { value: 'AB' },
                codeAlternative: { setValue: jest.fn() },
            },
        };
        component.addEditForm = mockForm as any;
        component.onIsoBlur();
        expect(mockForm.controls.codeAlternative.setValue).toHaveBeenCalledWith('AB');
    });

    it('should trim text input on field blur', () => {
        const field = { inputType: 'text', formControlName: 'name' } as any;
        component.addEditForm = {
            controls: {
                name: { value: '  trim  ', setValue: jest.fn() },
            },
        } as any;

        component.onFieldBlur(field);
        expect(component.addEditForm.controls.name.setValue).toHaveBeenCalledWith('trim');
    });

    it('should call field.onBlur method if exists', () => {
        const field = { inputType: 'text', formControlName: 'name', onBlur: 'onIsoBlur' } as any;
        const mockForm = {
            controls: {
                name: { value: 'code', setValue: jest.fn() },
                codeIso: { value: 'RO' },
                codeAlternative: { setValue: jest.fn() },
            },
        };
        component.addEditForm = mockForm as any;

        component.onFieldBlur(field);
        expect(mockForm.controls.codeAlternative.setValue).toHaveBeenCalledWith('RO');
    });

    it('should navigate back when navigateBack is called', () => {
        component.navigateBack();
        expect(router.navigate).toHaveBeenCalledWith(['/configuration/countries']);
    });
});















