import { PaxConfigurationComponent } from 'app/core/features/pax/components/pax-configuration/pax-configuration.component';
import { PaxOverviewComponent } from 'app/core/features/pax/components/pax-overview/pax-overview.component';
import { EmptyPaxPageGuard } from './empty-pax-page.guard';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { TestBed } from '@angular/core/testing';

describe('EmptyPaxPageGuard', () => {
    let guard: EmptyPaxPageGuard;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [EmptyPaxPageGuard]
        }).compileComponents();

        guard = TestBed.inject(EmptyPaxPageGuard);
    });

    const dummyRoute = {} as ActivatedRouteSnapshot;
    const dummyState = {} as RouterStateSnapshot;

    it('should return false when nextState.url is /pax', () => {
        const nextState = { url: '/pax' } as RouterStateSnapshot;
        const component = {} as PaxOverviewComponent;

        const result = guard.canDeactivate(component, dummyRoute, dummyState, nextState);
        expect(result).toBe(false);
    });

    it('should return true when nextState.url is not /location-management/pax', () => {
        const nextState = { url: '/some-other-url' } as RouterStateSnapshot;
        const component = {} as PaxConfigurationComponent;

        const result = guard.canDeactivate(component, dummyRoute, dummyState, nextState);
        expect(result).toBe(true);
    });

    it('should return true when nextState is undefined', () => {
        const component = {} as PaxOverviewComponent;
        const result = guard.canDeactivate(component, dummyRoute, dummyState);
        expect(result).toBe(true);
    });
});
