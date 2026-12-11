import { ComponentFixture, TestBed } from "@angular/core/testing";
import { OperationsViewComponent } from "./operations-view.component";
import { ActivatedRoute, Router, RouterModule } from "@angular/router";
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from "rxjs";
import { OperationsService } from "../../services/operations.service";
import { IManagementOperation } from "app/core/features/configuration/operations/models/operation-management.model";
import { provideHttpClient } from "@angular/common/http";
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';

describe('Transit Location View Component', () => {
    let fixture: ComponentFixture<OperationsViewComponent>;
    let component: OperationsViewComponent;
    let operationsService: OperationsService;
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
            provideHttpClient(), provideHttpClientTesting(), OperationsService]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faArrowLeft);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(OperationsViewComponent);
        component = fixture.componentInstance;

        operationsService = TestBed.inject(OperationsService);
        router = TestBed.inject(Router);

        fixture.detectChanges();
    });

    it('should create component', () => {
        expect(component).toBeTruthy();
    });

    it('should clone the fields onInit', () => {
        component.ngOnInit();

        expect(component.fields).toBeDefined();
        expect(component.fields).toHaveLength(5);
    });

    it('should setRequestData on Init', () => {
        const operation: IManagementOperation = {
            id: 1,
            name: 'name',
            country: { code: 'code', name: 'desc' },
            transitLocations: []
        };
        jest.spyOn(operationsService, 'getOperationDetails').mockReturnValue(of(operation));

        component.ngOnInit();

        expect(component.operationDescription).toEqual(`View Operation: ${operation.name}`);
        expect(component.requestData.includedInPax).toBeNull();
    });

    it('should preserve Included in PAX No selection from the API', () => {
        const operation: IManagementOperation = {
            id: 1,
            name: 'name',
            country: { code: 'code', name: 'desc' },
            transitLocations: [],
            includedInPax: null
        };
        jest.spyOn(operationsService, 'getOperationDetails').mockReturnValue(of(operation));

        component.ngOnInit();

        expect(component.requestData.includedInPax).toBeNull();
    });

    it('should preserve Included in PAX Yes from the API', () => {
        const operation: IManagementOperation = {
            id: 1,
            name: 'name',
            country: { code: 'code', name: 'desc' },
            transitLocations: [],
            includedInPax: true
        };
        jest.spyOn(operationsService, 'getOperationDetails').mockReturnValue(of(operation));

        component.ngOnInit();

        expect(component.requestData.includedInPax).toBe(true);
    });

    it('should navigate back', () => {
        const navigateSpy: jest.SpyInstance = jest.spyOn(router, 'navigate');

        component.navigateBack();

        expect(navigateSpy).toHaveBeenCalledWith(['/configuration/operations']);
    });
});














