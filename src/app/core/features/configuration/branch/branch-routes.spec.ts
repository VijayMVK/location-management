import { UserRouteAccessService } from 'app/core/services/user-route-access-service';
import { LOCATION_MANAGEMENT_PAGE_TITLE } from 'app/shared/constants/location-page-title.constants';
import { CONFIGURATION_ROLES } from 'app/shared/constants/user-types.constants';
import { BranchConfigurationComponent } from './components/branch-configuration.component';
import { BRANCH_ROUTES } from './branch-routes';

describe('BRANCH_ROUTES', () => {
    it('should define branch root route metadata and guard', () => {
        expect(BRANCH_ROUTES).toHaveLength(1);
        expect(BRANCH_ROUTES[0].path).toBe('');
        expect(BRANCH_ROUTES[0].canActivate).toEqual([UserRouteAccessService]);
        expect(BRANCH_ROUTES[0].data).toEqual({
            authorities: CONFIGURATION_ROLES,
            pageTitle: LOCATION_MANAGEMENT_PAGE_TITLE.CONFIGURATION
        });
    });

    it('should lazy load BranchConfigurationComponent', async () => {
        const loadedComponent = await (BRANCH_ROUTES[0] as any).loadComponent();
        expect(loadedComponent).toBe(BranchConfigurationComponent);
    });
});
