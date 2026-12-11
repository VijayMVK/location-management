import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { PaxManagementComponent } from './pax-management.component';
import { PaxPageSelectedPipe } from 'app/shared/pipes/pax-page-selected.pipe';

describe('PaxManagementComponent', () => {
    let component: PaxManagementComponent;
    let fixture: ComponentFixture<PaxManagementComponent>;
    let routerMock: any;
    let activatedRouteMock: any;

    beforeEach(() => {
        routerMock = {
            navigate: jest.fn(),
            url: ''
        };

        activatedRouteMock = {};

        TestBed.configureTestingModule({
            imports: [PaxManagementComponent, PaxPageSelectedPipe],
            providers: [
                { provide: Router, useValue: routerMock },
                { provide: ActivatedRoute, useValue: activatedRouteMock }
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(PaxManagementComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        it('should route to default page if no specific route is accessed', () => {
            jest.spyOn(component, 'attemptsToAccessPaxSpecificPage').mockReturnValue(false);
            jest.spyOn(component, 'routeToPaxPage');
            component.ngOnInit();
            expect(component.routeToPaxPage).toHaveBeenCalled();
        });

        it('should set isOverviewPageSelected if overview page is selected', () => {
            routerMock.url = '/overview';
            jest.spyOn(component, 'attemptsToAccessPaxSpecificPage').mockReturnValue(true);

            component.ngOnInit();

            expect(component.isOverviewPageSelected).toBe(true);
        });
    });

    describe('attemptsToAccessPaxSpecificPage', () => {
        it('should return true if accessing a specific submodule route', () => {
            routerMock.url = `/pax/overview`;
            const result = component.attemptsToAccessPaxSpecificPage();

            expect(result).toBe(true);
        });

        it('should return false if not accessing a specific submodule route', () => {
            routerMock.url = '/some-other-route';
            const result = component.attemptsToAccessPaxSpecificPage();

            expect(result).toBe(false);
        });
    });

    describe('routeToPaxPage', () => {
        it('should navigate to the specified paxPage and set isOverviewPageSelected', () => {
            const paxPage = 'overview';

            component.routeToPaxPage(paxPage);

            expect(routerMock.navigate).toHaveBeenCalledWith([paxPage], { relativeTo: activatedRouteMock });
            expect(component.isOverviewPageSelected).toBe(true);
        });

        it('should set isOverviewPageSelected to false if not navigating to overview', () => {
            const paxPage = 'details';

            component.routeToPaxPage(paxPage);

            expect(component.isOverviewPageSelected).toBe(false);
        });
    });
});
