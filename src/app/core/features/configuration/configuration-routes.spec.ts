import { GenericDataService } from 'app/shared/services/generic-data-service';
import { SelectionService } from 'app/shared/services/selection.service';
import { BackOfficeDataService } from './back-office/services/back-office-data.service';
import { BackOfficeService } from './back-office/services/back-office.service';
import { BranchDataService } from './branch/services/branch-data.service';
import { BranchLockService } from './branch/services/branch-lock.service';
import { BranchService } from './branch/services/branch.service';
import { CitiesDataService } from './cities/services/cities-data.service';
import { CitiesLockService } from './cities/services/cities-lock.service';
import { CitiesService } from './cities/services/cities.service';
import { CONFIGURATION_ROUTES } from './configuration-routes';
import { CountriesDataService } from './countries/services/countries-data.service';
import { LocationBrandDataService } from './location-brands/services/location-brand-data.service';
import { LocationBrandService } from './location-brands/services/location-brand.service';
import { OperationsDataService } from './operations/services/operations-data.service';
import { OperationsService } from './operations/services/operations.service';
import { TransitLocationsDataService } from './transit-locations/services/transit-locations-data.service';
import { TransitLocationsFormService } from './transit-locations/services/transit-locations-form.service';
import { TransitLocationsService } from './transit-locations/services/transit-locations.service';
import { UserGuideDataService } from './user-guide/services/user-guide-data.service';
import { UserGuideMainPageService } from './user-guide/services/user-guide-main-page.service';

describe('CONFIGURATION_ROUTES', () => {
    const getRoute = (path: string) => {
        const route = CONFIGURATION_ROUTES.find(item => item.path === path);
        expect(route).toBeDefined();
        return route;
    };

    it('should define all expected configuration child routes', () => {
        expect(CONFIGURATION_ROUTES).toHaveLength(10);
        expect(getRoute('branch')).toBeDefined();
        expect(getRoute('back-office')).toBeDefined();
        expect(getRoute('cities')).toBeDefined();
        expect(getRoute('countries')).toBeDefined();
        expect(getRoute('operations')).toBeDefined();
        expect(getRoute('transit-locations')).toBeDefined();
        expect(getRoute('location-brands')).toBeDefined();
        expect(getRoute('feature-flags')).toBeDefined();
        expect(getRoute('site-creation-admin')).toBeDefined();
        expect(getRoute('user-guides')).toBeDefined();
    });

    it('should keep route providers as before for main configuration paths', () => {
        expect(getRoute('branch')?.providers).toEqual([BranchLockService, BranchDataService, BranchService]);
        expect(getRoute('back-office')?.providers).toEqual([BackOfficeDataService, BackOfficeService]);
        expect(getRoute('cities')?.providers).toEqual([CitiesLockService, SelectionService, CitiesDataService, CitiesService]);
        expect(getRoute('countries')?.providers).toEqual([SelectionService, CountriesDataService]);
        expect(getRoute('operations')?.providers).toEqual([
            SelectionService,
            OperationsDataService,
            { provide: GenericDataService, useExisting: OperationsDataService },
            OperationsService
        ]);
        expect(getRoute('transit-locations')?.providers).toEqual([
            SelectionService,
            TransitLocationsDataService,
            { provide: GenericDataService, useExisting: TransitLocationsDataService },
            TransitLocationsService,
            TransitLocationsFormService
        ]);
        expect(getRoute('location-brands')?.providers).toEqual([
            SelectionService,
            LocationBrandDataService,
            { provide: GenericDataService, useExisting: LocationBrandDataService },
            LocationBrandService
        ]);
        expect(getRoute('feature-flags')?.providers).toBeUndefined();
        expect(getRoute('site-creation-admin')?.providers).toBeUndefined();
        expect(getRoute('user-guides')?.providers).toEqual([UserGuideMainPageService, UserGuideDataService]);
    });

    it('should expose loadChildren for every configuration child route', () => {
        CONFIGURATION_ROUTES.forEach(route => {
            expect(typeof route.loadChildren).toBe('function');
        });
    });

    it('should lazy load branch routes', async () => {
        const loadedRoutes = await (getRoute('branch') as any).loadChildren();
        expect(Array.isArray(loadedRoutes)).toBe(true);
        expect((loadedRoutes as any[]).length).toBeGreaterThan(0);
    });

    it('should lazy load back-office routes', async () => {
        const loadedRoutes = await (getRoute('back-office') as any).loadChildren();
        expect(Array.isArray(loadedRoutes)).toBe(true);
        expect((loadedRoutes as any[]).length).toBeGreaterThan(0);
    });

    it('should lazy load cities routes', async () => {
        const loadedRoutes = await (getRoute('cities') as any).loadChildren();
        expect(Array.isArray(loadedRoutes)).toBe(true);
        expect((loadedRoutes as any[]).length).toBeGreaterThan(0);
    });

    it('should lazy load countries routes', async () => {
        const loadedRoutes = await (getRoute('countries') as any).loadChildren();
        expect(Array.isArray(loadedRoutes)).toBe(true);
        expect((loadedRoutes as any[]).length).toBeGreaterThan(0);
    });

    it('should lazy load operations routes', async () => {
        const loadedRoutes = await (getRoute('operations') as any).loadChildren();
        expect(Array.isArray(loadedRoutes)).toBe(true);
        expect((loadedRoutes as any[]).length).toBeGreaterThan(0);
    });

    it('should lazy load transit-locations routes', async () => {
        const loadedRoutes = await (getRoute('transit-locations') as any).loadChildren();
        expect(Array.isArray(loadedRoutes)).toBe(true);
        expect((loadedRoutes as any[]).length).toBeGreaterThan(0);
    });

    it('should lazy load location-brands routes', async () => {
        const loadedRoutes = await (getRoute('location-brands') as any).loadChildren();
        expect(Array.isArray(loadedRoutes)).toBe(true);
        expect((loadedRoutes as any[]).length).toBeGreaterThan(0);
    });

    it('should lazy load feature-flags routes', async () => {
        const loadedRoutes = await (getRoute('feature-flags') as any).loadChildren();
        expect(Array.isArray(loadedRoutes)).toBe(true);
        expect((loadedRoutes as any[]).length).toBeGreaterThan(0);
    });

    it('should lazy load site-creation-admin routes', async () => {
        const loadedRoutes = await (getRoute('site-creation-admin') as any).loadChildren();
        expect(Array.isArray(loadedRoutes)).toBe(true);
        expect((loadedRoutes as any[]).map(route => route.path)).toEqual(['', ':id']);
    });

    it('should lazy load user-guides routes', async () => {
        const loadedRoutes = await (getRoute('user-guides') as any).loadChildren();
        expect(Array.isArray(loadedRoutes)).toBe(true);
        expect((loadedRoutes as any[]).length).toBeGreaterThan(0);
    });
});
