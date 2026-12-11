import { HttpErrorResponse, HttpResponse, provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule, UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { FaIconLibrary } from '@fortawesome/angular-fontawesome';
import { faArrowLeft, faSave } from '@fortawesome/free-solid-svg-icons';
import { AlertService } from 'app/core/services/alert.service';
import { HelperService } from 'app/core/services/helper.service';
import { BACK_OFFICE_FORM_FIELDS } from 'app/core/features/configuration/back-office/constants/back-office-form-fields.constants';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { of, throwError } from 'rxjs';
import { ConfigurationFormService } from '../../../configuration-form.service';
import { CountriesService } from '../../../countries/services/countries.service';
import { BackOfficeService } from '../../services/back-office.service';
import { BackOfficeAddEditComponent } from './back-office-add-edit.component';

describe('BackOfficeAddEditComponent', () => {
    let component: BackOfficeAddEditComponent;
    let fixture: ComponentFixture<BackOfficeAddEditComponent>;
    let backOfficeService: {
        saveNewBackOffice: jest.Mock;
        saveExistingBackOffice: jest.Mock;
        getBackOfficeCode: jest.Mock;
        getBackOfficeDetails: jest.Mock;
        getCompaniesByCountry: jest.Mock;
        getBranchesCompany: jest.Mock;
    };
    let routerMock: { navigate: jest.Mock };
    let countriesService: { getCountries: jest.Mock };
    let configurationFormService: { initFormControls: jest.Mock; mapErrorMessages: jest.Mock };

    beforeEach(async () => {
        backOfficeService = {
            saveNewBackOffice: jest.fn(() => of({ id: 1 })),
            saveExistingBackOffice: jest.fn(() => of(new HttpResponse({ body: {} }))),
            getBackOfficeCode: jest.fn(() => of({ body: '001' })),
            getBackOfficeDetails: jest.fn(() => of(new HttpResponse({ body: { name: 'BackOffice', country: {}, company: {}, branch: {}, backOffice: {} } }))),
            getCompaniesByCountry: jest.fn(() => of({ body: [] })),
            getBranchesCompany: jest.fn(() => of({ content: [] }))
        };
        routerMock = {
            navigate: jest.fn()
        };
        countriesService = {
            getCountries: jest.fn(() => of({ body: { content: [] } }))
        };

        await TestBed.configureTestingModule({
            imports: [ReactiveFormsModule, BackOfficeAddEditComponent],
            providers: [
                UntypedFormBuilder,
                { provide: ActivatedRoute, useValue: { params: of({ id: 1 }) } },
                { provide: Router, useValue: routerMock },
                { provide: BackOfficeService, useValue: backOfficeService },
                { provide: CountriesService, useValue: countriesService },
                { provide: LockUtilsService, useValue: { listenToLockExtension: jest.fn() } },
                {
                    provide: ConfigurationFormService,
                    useValue: {
                        initFormControls: jest.fn(() => new UntypedFormGroup({
                            backOffice: new FormGroup({
                                code: new FormControl('001'),
                                name: new FormControl('BackOffice')
                            }),
                            country: new FormControl(null),
                            company: new FormControl(null),
                            branch: new FormControl(null)
                        })),
                        mapErrorMessages: jest.fn(() => [])
                    }
                },
                { provide: AlertService, useValue: { success: jest.fn(), error: jest.fn(), get: jest.fn(() => []) } },
                {
                    provide: HelperService,
                    useValue: {
                        addLabelAndSortByCode: jest.fn(values => values),
                        setLabelOnEntity: jest.fn(() => 'label'),
                        preventTypingInvalidCharacters: jest.fn()
                    }
                }
            ]
        })
            .overrideComponent(BackOfficeAddEditComponent, {
                set: { template: '' }
            })
            .compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faArrowLeft, faSave);
        configurationFormService = TestBed.inject(ConfigurationFormService) as any;

        fixture = TestBed.createComponent(BackOfficeAddEditComponent);
        component = fixture.componentInstance;
        component.requestData = {
            backOffice: { code: '001', name: 'BackOffice' },
            company: { id: 1 },
            country: { id: 1 },
            branch: { id: 1 }
        };
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should keep backOfficeId after saving a new back office', () => {
        component.backOfficeId = undefined;

        component.saveNewBackOffice();

        expect(component.backOfficeId).toBe(1);
    });

    it('should update existing back office without closing dialog', () => {
        component.backOfficeId = 1;
        component.requestData = {
            ...component.requestData,
            backOffice: { code: '001', name: 'BackOffice' },
            company: { id: 1 },
            country: { id: 1 },
            branch: { id: 1 }
        };

        component.updateExistingBackOffice();

        expect(backOfficeService.saveExistingBackOffice).toHaveBeenCalled();
    });

    it('should handle save errors without closing the dialog', () => {
        backOfficeService.saveExistingBackOffice.mockReturnValue(throwError(() => new HttpErrorResponse({ error: { code: 400, message: 'Error' } })));
        component.backOfficeId = 1;
        component.requestData = {
            ...component.requestData,
            backOffice: { code: '001', name: 'BackOffice' },
            company: { id: 1 },
            country: { id: 1 },
            branch: { id: 1 }
        };

        component.updateExistingBackOffice();

        expect(backOfficeService.saveExistingBackOffice).toHaveBeenCalled();
    });

    it('should load countries through CountriesService', () => {
        component.onCountrySearch({ target: { value: 'de' } });

        expect(countriesService.getCountries).toHaveBeenCalled();
    });

    it('should navigate back to overview', () => {
        component.navigateBack();

        expect(routerMock.navigate).toHaveBeenCalledWith(['/configuration/back-office']);
    });

    it('onBranchChange should trigger getBackOfficeCode', () => {
        const getBackOfficeCodeSpy = jest.spyOn(backOfficeService, 'getBackOfficeCode');
        const event = { source: null, option: null };
        component.addEditForm.get('company').setValue({id: 1});
        component.addEditForm.get('branch').setValue({id: 1});

        component.onBranchChange(event,{});

        expect(getBackOfficeCodeSpy).toHaveBeenCalled();
    });

    it('getBackOfficeDetails should set description', () => {
        const resp: any = of(new HttpResponse({body: {
            name: 'name',
            country: {},
            company: {},
            branch: {},
            backOffice: {}
        }}));
        const getBackOfficeDetailsSpy = jest.spyOn(backOfficeService, 'getBackOfficeDetails').mockReturnValue(resp);
        jest.spyOn(configurationFormService, 'initFormControls').mockReturnValue(new UntypedFormGroup({
            backOffice: new FormGroup({
                code: new FormControl()
            }),
            country: new FormControl(),
            company: new FormControl(),
            branch: new FormControl()
        }));

        component.getBackOfficeDetails();

        expect(getBackOfficeDetailsSpy).toHaveBeenCalled();
        expect(component.backOfficeDescription).toEqual(`Edit BackOffice: name`);
    });

    it('should early return if field has no onChange', () => {
        const countryField = {
            ...BACK_OFFICE_FORM_FIELDS.find(f => f.field === 'country'),
            onChange: undefined
        };
        const event: MatAutocompleteSelectedEvent = {
            source: null,
            option: null
        };
        const countryChangeSpy = jest.spyOn(component, 'onCountryChange');

        component.onFieldChange(event, countryField);

        expect(countryChangeSpy).not.toHaveBeenCalled();
    });

    it('should trigger OnBlur from onFieldBlur method', () => {
        const onAutocompleteBlurSpy = jest.spyOn(component, 'onAutocompleteBlur');
        const field = component.fields.find(f => f.field === 'country');
        const event = {
            source: null,
            option: null
        };
        field.formControl = new FormControl();

        component.onFieldBlur(field, event, {});

        expect(onAutocompleteBlurSpy).toHaveBeenCalled();
    });

    describe('On Search', () => {
        let component: BackOfficeAddEditComponent;
        let fixture: ComponentFixture<BackOfficeAddEditComponent>;
        let formBuilder: UntypedFormBuilder;

        beforeEach(async () => {
            TestBed.resetTestingModule();
            await TestBed.configureTestingModule({
                imports: [ ReactiveFormsModule, BackOfficeAddEditComponent],
                providers: [
                    UntypedFormBuilder,
                    provideHttpClient(), provideHttpClientTesting(),
                    { provide: BackOfficeService, useValue: { getCountries: jest.fn(() => of({ body: { content: [] } })), getCompaniesByCountry: jest.fn(() => of({ body: [] })), getBranchesCompany: jest.fn(() => of({ content: [] })), getBackOfficeCode: jest.fn(() => of({ body: 'CODE' })) } },
                    { provide: ConfigurationFormService, useValue: { initFormControls: jest.fn(() => new UntypedFormGroup({})), mapErrorMessages: jest.fn(() => []) } },
                    { provide: AlertService, useValue: { success: jest.fn(), error: jest.fn(), get: jest.fn(() => []) } },
                    { provide: Router, useValue: { navigate: jest.fn() } },
                    { provide: ActivatedRoute, useValue: { params: of({}) } },
                    { provide: MatDialog, useValue: {} },
                    { provide: HelperService, useValue: { addLabelAndSortByCode: jest.fn(() => []), setLabelOnEntity: jest.fn(() => 'label') } }
                ]
            }).compileComponents();
            fixture = TestBed.createComponent(BackOfficeAddEditComponent);
            component = fixture.componentInstance;
            formBuilder = TestBed.inject(UntypedFormBuilder);
            component.addEditForm = formBuilder.group({
                backOffice: formBuilder.group({ code: ['123'] }),
                company: [null],
                country: [null],
                branch: [null]
            });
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
        it('should call onCompanyChange and setBackOfficeCode', () => {
            const spy = jest.spyOn(component as any, 'setBackOfficeCode').mockImplementation();
            component.onCompanyChange({});
            expect(spy).toHaveBeenCalled();
        });
        it('should enable and disable fields', () => {
            component.addEditForm.addControl('test', formBuilder.control(''));
            const field = { formControlName: 'test' };
            component.enableField(field);
            component.disableField(field);
            expect(component.addEditForm.controls['test'].enabled).toBe(false);
        });
        it('should clearField with event.target.value empty', () => {
            const field = { formControl: formBuilder.control('') };
            component.clearField(field, { target: { value: '' } });
            expect(field.formControl.value).toBe('');
        });
        it('should clearField for country', () => {
            const field = { field: 'country', formControl: formBuilder.control(''), formControlName: 'country' };
            component.fields = [
                { field: 'company', formControl: formBuilder.control(''), formControlName: 'company' },
                { field: 'branch', formControl: formBuilder.control(''), formControlName: 'branch' }
            ];
            component.addEditForm.addControl('company', formBuilder.control(''));
            component.addEditForm.addControl('branch', formBuilder.control(''));
            component.clearField(field);
            expect(component.fields[0].formControl.value).toBe(null);
        });
        it('should call onCompanySearch and update companies', () => {
            component.helperService = { addLabelAndSortByCode: jest.fn(() => [{ id: 1 }]) } as any;
            component.backOfficeService = { getCompaniesByCountry: jest.fn(() => of({ body: [{ id: 1 }] })) } as any;
            component.addEditForm.controls['country'].setValue({ id: 1 });
            component.onCompanySearch({ target: { value: 'test' } });
            expect(component.companies).toBeDefined();
        });
        it('should call onBranchSearch and update branches', () => {
            component.helperService = { addLabelAndSortByCode: jest.fn(() => [{ id: 1 }]) } as any;
            component.backOfficeService = { getBranchesCompany: jest.fn(() => of({ content: [{ id: 1 }] })) } as any;
            component.addEditForm.controls['country'].setValue({ id: 1 });
            component.onBranchSearch({ target: { value: 'test' } });
            expect(component.branches).toBeDefined();
        });
        it('should call onAutocompleteBlur and clearField if value is string', () => {
            const field = { formControl: formBuilder.control('') };
            const spy = jest.spyOn(component, 'clearField').mockImplementation();
            component.onAutocompleteBlur(field, {}, 'string');
            expect(spy).toHaveBeenCalled();
        });
        it('should call isBackOfficeExistent', () => {
            component.backOfficeId = 1;
            expect(component.isBackOfficeExistent()).toBe(true);
        });
    });
});
