import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { COMPANY_MANAGEMENT_ADD_EDIT_ROLES, COMPANY_MANAGEMENT_ROLES } from 'app/shared/constants/user-types.constants';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { lockEntityGuard } from 'app/shared/guards/lock-entity.guard';
import { unlockEntityGuard } from 'app/shared/guards/unlock-entity.guard';
import { CompanyManagementAddEditComponent } from './components/company-management-add-edit/company-management-add-edit.component';
import { CompanyManagementOverviewComponent } from './components/company-management-overview/company-management-overview.component';
import { CompanyManagementViewComponent } from './components/company-management-view/company-management-view.component';
import { CompanyViewPageGuard } from './guards/company-view-page.guard';
import { COMPANY_MANAGEMENT_ROUTES } from './company-management-routes';

describe('COMPANY_MANAGEMENT_ROUTES', () => {
    const getRoute = (path: string) => {
        const route = COMPANY_MANAGEMENT_ROUTES.find(item => item.path === path);
        expect(route).toBeDefined();
        return route!;
    };

    it('should define all expected route paths', () => {
        expect(COMPANY_MANAGEMENT_ROUTES).toHaveLength(4);
        expect(getRoute('overview')).toBeDefined();
        expect(getRoute('new')).toBeDefined();
        expect(getRoute('edit/:id')).toBeDefined();
        expect(getRoute('view/:id')).toBeDefined();
    });

    it('should define overview route metadata and guard', () => {
        const overviewRoute = getRoute('overview');

        expect(overviewRoute.canActivate).toEqual([UserRouteAccessService]);
        expect(overviewRoute.data).toEqual({
            authorities: COMPANY_MANAGEMENT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.COMPANY_MANAGEMENT,
            menuItem: 'company-management',
            animation: 'Overview'
        });
    });

    it('should define new route metadata and guards', () => {
        const newRoute = getRoute('new');

        expect(newRoute.canActivate).toEqual([UserRouteAccessService]);
        expect(newRoute.canDeactivate).toEqual([unlockEntityGuard]);
        expect(newRoute.data).toEqual({
            authorities: COMPANY_MANAGEMENT_ADD_EDIT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.COMPANY_MANAGEMENT,
            menuItem: 'company-management',
            animation: 'NewPage',
            resourceType: RESOURCE_TYPE.COMPANY
        });
    });

    it('should define edit route metadata and guards', () => {
        const editRoute = getRoute('edit/:id');

        expect(editRoute.canActivate).toEqual([UserRouteAccessService, lockEntityGuard]);
        expect(editRoute.canDeactivate).toEqual([unlockEntityGuard]);
        expect(editRoute.data).toEqual({
            authorities: COMPANY_MANAGEMENT_ADD_EDIT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.COMPANY_MANAGEMENT,
            menuItem: 'company-management-add-edit',
            resourceType: RESOURCE_TYPE.COMPANY
        });
    });

    it('should define view route metadata and guards', () => {
        const viewRoute = getRoute('view/:id');

        expect(viewRoute.canActivate).toEqual([UserRouteAccessService, CompanyViewPageGuard]);
        expect(viewRoute.data).toEqual({
            authorities: COMPANY_MANAGEMENT_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.COMPANY_MANAGEMENT,
            menuItem: 'company-management-view'
        });
    });

    it('should lazy load CompanyManagementOverviewComponent', async () => {
        const overviewRoute = getRoute('overview');
        const loadedComponent = await overviewRoute.loadComponent!();

        expect(loadedComponent).toBe(CompanyManagementOverviewComponent);
    });

    it('should lazy load CompanyManagementAddEditComponent for new route', async () => {
        const newRoute = getRoute('new');
        const loadedComponent = await newRoute.loadComponent!();

        expect(loadedComponent).toBe(CompanyManagementAddEditComponent);
    });

    it('should lazy load CompanyManagementAddEditComponent for edit route', async () => {
        const editRoute = getRoute('edit/:id');
        const loadedComponent = await editRoute.loadComponent!();

        expect(loadedComponent).toBe(CompanyManagementAddEditComponent);
    });

    it('should lazy load CompanyManagementViewComponent', async () => {
        const viewRoute = getRoute('view/:id');
        const loadedComponent = await viewRoute.loadComponent!();

        expect(loadedComponent).toBe(CompanyManagementViewComponent);
    });
});
