import { ComponentFixture, TestBed } from "@angular/core/testing";
import { ActivatedRoute, Router, RouterModule } from "@angular/router";
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from "rxjs";
import { BackOfficeViewComponent } from "./back-office-view.component";
import { BackOfficeService } from "../../services/back-office.service";
import { IManagementBackOffice } from "app/shared/models/back-office.model";
import { HttpResponse, provideHttpClient } from '@angular/common/http';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';

describe('Back Office View Component', () => {
    let fixture: ComponentFixture<BackOfficeViewComponent>;
    let component: BackOfficeViewComponent;
    let backOfficeService: BackOfficeService;
    let router: Router;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [RouterModule.forRoot([]), FontAwesomeModule],
            providers: [{
                provide: ActivatedRoute,
                useValue: {
                    params: of({ id: 1 })
                }
            },
            provideHttpClient(), provideHttpClientTesting(), BackOfficeService]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faArrowLeft);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(BackOfficeViewComponent);
        component = fixture.componentInstance;

        backOfficeService = TestBed.inject(BackOfficeService);
        router = TestBed.inject(Router);

        fixture.detectChanges();
    });

    it('should create component', () => {
        expect(component).toBeTruthy();
    });

    it('should clone the fields onInit', () => {
        component.ngOnInit();

        expect(component.fields).toBeDefined();
        expect(component.fields.length).toEqual(4);
    });

    it('should setRequestData on Init', () => {
        const backOffice: IManagementBackOffice = {
            id: 1,
            name: 'name',
            country: {},
            company: {},
            branch: {},
            backOffice: {}
        };
        jest.spyOn(backOfficeService, 'getBackOfficeDetails').mockReturnValue(of(new HttpResponse({ body: backOffice })));

        component.ngOnInit();

        expect(component.backOfficeDescription).toEqual(`View BackOffice: ${backOffice.name}`);
    });


    it('should navigate back', () => {
        const navigateSpy: jest.SpyInstance = jest.spyOn(router, 'navigate');

        component.navigateBack();

        expect(navigateSpy).toHaveBeenCalledWith(['/configuration/back-office']);
    });
});














