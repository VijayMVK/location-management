import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { CountriesViewComponent } from './countries-view.component';
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { IManagementCountry } from 'app/shared/models/country.model';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { COUNTRIES_FORM_FIELDS } from 'app/core/features/configuration/countries/constants/countries-form-fields.constants';
import { CountriesService } from '../../services/countries.service';

describe('CountriesViewComponent', () => {
    let component: CountriesViewComponent;
    let fixture: ComponentFixture<CountriesViewComponent>;
    let router: Router;
    let countriesService: CountriesService;

    const mockActivatedRoute = {
        params: of({ id: 123 }),
    };

    const mockRouter = {
        navigate: jest.fn(),
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [CountriesViewComponent],
            
            providers: [
                CountriesService,
                provideHttpClient(), provideHttpClientTesting(),
                { provide: ActivatedRoute, useValue: mockActivatedRoute },
                { provide: Router, useValue: mockRouter },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(CountriesViewComponent);
        component = fixture.componentInstance;
        countriesService = TestBed.inject(CountriesService);
        router = TestBed.inject(Router);
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should set countryId and call getCountryDetails if id is present in route', () => {
        const spy = jest.spyOn(component, 'getCountryDetails').mockImplementation(() => {});
        component.ngOnInit();
        expect(component.countryId).toBe(123);
        expect(spy).toHaveBeenCalled();
    });

    it('should call countriesService.getCountryDetails and set requestData and description', () => {
        const mockResponse = new HttpResponse<IManagementCountry>({
            body: {
                name: 'ABC',
                codeIso: 'AB',
            },
            status: 200,
            statusText: 'OK',
        });

        jest.spyOn(countriesService, 'getCountryDetails').mockReturnValue(of(mockResponse));

        component.countryId = 123;
        component.getCountryDetails();

        expect(countriesService.getCountryDetails).toHaveBeenCalledWith(123);
        expect(component.requestData).toEqual(mockResponse.body);
        expect(component.countryDescription).toBe('View Country: ABC');
    });

    it('should navigate back on navigateBack()', () => {
        component.navigateBack();
        expect(router.navigate).toHaveBeenCalledWith(['/configuration/countries']);
    });

    it('should deep copy COUNTRIES_FORM_FIELDS into fields on ngOnInit', () => {
        component.ngOnInit();

        expect(component.fields).toEqual(COUNTRIES_FORM_FIELDS);
        expect(component.fields).not.toBe(COUNTRIES_FORM_FIELDS);
    });
});















