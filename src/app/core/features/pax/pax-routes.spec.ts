import { PAX_ROUTES } from './pax-routes';
import { EmptyPaxPageGuard } from './guards/empty-pax-page.guard';

describe('PAX_ROUTES', () => {
    const mockPaxManagementComponent = {};
    const mockPaxOverviewComponent = {};
    const mockPaxConfigurationComponent = {};

    beforeAll(() => {
        jest.mock('./components/pax-management.component', () => ({
            PaxManagementComponent: mockPaxManagementComponent,
        }));

        jest.mock('./components/pax-overview/pax-overview.component', () => ({
            PaxOverviewComponent: mockPaxOverviewComponent,
        }));

        jest.mock('./components/pax-configuration/pax-configuration.component', () => ({
            PaxConfigurationComponent: mockPaxConfigurationComponent,
        }));
    });

    it('should define root route correctly', () => {
        expect(PAX_ROUTES).toHaveLength(1);

        const root = PAX_ROUTES[0];

        expect(root.path).toBe('');
        expect(typeof root.loadComponent).toBe('function');
        expect(root.children).toHaveLength(3);
    });

    it('should load PaxManagementComponent', async () => {
        const component = await (PAX_ROUTES[0] as any)?.loadComponent();
        expect(component).toBe(mockPaxManagementComponent);
    });

    it('should configure overview route correctly', async () => {
        const overview = PAX_ROUTES[0].children?.find(
            r => r.path === 'overview'
        );

        expect(overview?.canDeactivate).toEqual([EmptyPaxPageGuard]);

        const component = await (overview as any)?.loadComponent();
        expect(component).toBe(mockPaxOverviewComponent);
    });

    it('should configure configuration route correctly', async () => {
        const configuration = PAX_ROUTES[0].children?.find(
            r => r.path === 'configuration'
        );

        expect(configuration?.canDeactivate).toEqual([EmptyPaxPageGuard]);

        const component = await (configuration as any)?.loadComponent();
        expect(component).toBe(mockPaxConfigurationComponent);
    });

    it('should redirect empty child path to overview', () => {
        const redirect = PAX_ROUTES[0].children?.find(
            r => r.path === ''
        );

        expect(redirect?.redirectTo).toBe('overview');
        expect(redirect?.pathMatch).toBe('full');
    });
});