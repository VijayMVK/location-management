import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ContactSupportComponent } from './contact-support.component';
import { provideRouter, Router, NavigationEnd, ActivatedRoute, Data } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Subject } from 'rxjs';
import { LOCATION_MANAGEMENT_MENU_TITLES } from 'app/shared/constants/menu-options.constants';

describe('ContactSupportComponent', () => {
    let component: ContactSupportComponent;
    let fixture: ComponentFixture<ContactSupportComponent>;
    let navigationSubject: Subject<NavigationEnd>;
    let routerEvents$: Subject<NavigationEnd>;
    let routeData$: Subject<Data>;

    beforeEach(async () => {
        routerEvents$ = new Subject<NavigationEnd>();
        routeData$ = new Subject<Data>();
        navigationSubject = new Subject<NavigationEnd>();

        await TestBed.configureTestingModule({
            imports: [ContactSupportComponent],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                provideRouter([]),
                {
                    provide: ActivatedRoute,
                    useValue: {
                        firstChild: {
                            data: routeData$
                        }
                    }
                }
            ]
        }).compileComponents();

        const router = TestBed.inject(Router);
        jest.spyOn(router, 'events', 'get').mockReturnValue(routerEvents$.asObservable());
        fixture = TestBed.createComponent(ContactSupportComponent);
        component = fixture.componentInstance;
        TestBed.inject(Router);
        TestBed.inject(ActivatedRoute);
        fixture.detectChanges();
    });

    afterEach(() => {
        navigationSubject.complete();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('openMail', () => {
        it('should call setSubjectAndTo with currentMenuItem value', () => {
            const setSubjectSpy = jest.spyOn(component, 'setSubjectAndTo');
            component.currentMenuItem = LOCATION_MANAGEMENT_MENU_TITLES.COMPANY_MANAGEMENT;

            component.openMail();

            expect(setSubjectSpy).toHaveBeenCalledWith(LOCATION_MANAGEMENT_MENU_TITLES.COMPANY_MANAGEMENT);
        });

        it('should call setSubjectAndTo with empty string when currentMenuItem is undefined', () => {
            const setSubjectSpy = jest.spyOn(component, 'setSubjectAndTo');
            component.currentMenuItem = undefined;

            component.openMail();

            expect(setSubjectSpy).toHaveBeenCalledWith('');
        });

        it('should call setSubjectAndTo with empty string when currentMenuItem is empty string', () => {
            const setSubjectSpy = jest.spyOn(component, 'setSubjectAndTo');
            component.currentMenuItem = '';

            component.openMail();

            expect(setSubjectSpy).toHaveBeenCalledWith('');
        });

        it('should call setSubjectAndTo with location management menu title', () => {
            const setSubjectSpy = jest.spyOn(component, 'setSubjectAndTo');
            component.currentMenuItem = LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT;

            component.openMail();

            expect(setSubjectSpy).toHaveBeenCalledWith(LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT);
        });

        it('should call setSubjectAndTo with any menu title value', () => {
            const setSubjectSpy = jest.spyOn(component, 'setSubjectAndTo');
            component.currentMenuItem = LOCATION_MANAGEMENT_MENU_TITLES.CONFIGURATION;

            component.openMail();

            expect(setSubjectSpy).toHaveBeenCalledWith(LOCATION_MANAGEMENT_MENU_TITLES.CONFIGURATION);
        });
    });

    describe('updateCurrentMenuItem', () => {
        it('should update currentMenuItem from activated route data on NavigationEnd', () => {
            const mockMenuItem = LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT;

            component.updateCurrentMenuItem();

            routerEvents$.next(new NavigationEnd(1, '/test', '/test'));
            routeData$.next({ menuItem: mockMenuItem });

            expect(component.currentMenuItem).toBe(mockMenuItem);
        });

        it('should not throw if route data emits without menuItem', () => {
            component.updateCurrentMenuItem();

            routerEvents$.next(new NavigationEnd(1, '/', '/'));
            routeData$.next({});

            expect(component.currentMenuItem).toBeUndefined();
        });
    });

    describe('setSubjectAndTo', () => {
        let originalLocation: Location;
        let mockLocation: Location;

        beforeEach(() => {
            originalLocation = globalThis.location;
            mockLocation = { href: '' } as Location;
            Object.defineProperty(globalThis, 'location', {
                value: mockLocation,
                writable: true,
                configurable: true
            });
        });

        afterEach(() => {
            Object.defineProperty(globalThis, 'location', {
                value: originalLocation,
                writable: true,
                configurable: true
            });
        });

        it('should set globalThis location href with correct mailto link', () => {
            component.setSubjectAndTo('Test Location');

            expect(globalThis.location.href).toBe('mailto:shopmanagement@dufry.com?subject=Test Location issue: ');
        });

        it('should set globalThis location href with empty location area', () => {
            component.setSubjectAndTo('');

            expect(globalThis.location.href).toBe('mailto:shopmanagement@dufry.com?subject= issue: ');
        });
    });

    describe('ngOnDestroy', () => {
        it('should unsubscribe from router subscription when subscription exists', () => {
            const mockSubscription = {
                unsubscribe: jest.fn()
            } as any;
            component['routerSubscription$'] = mockSubscription;

            component.ngOnDestroy();

            expect(mockSubscription.unsubscribe).toHaveBeenCalled();
        });

        it('should not throw error when subscription is undefined', () => {
            component['routerSubscription$'] = undefined;

            expect(() => component.ngOnDestroy()).not.toThrow();
        });
    });
});
