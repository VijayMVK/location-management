import { LOCATION_LOYALTY_ROUTES } from './location-loyalty-routes';

describe('LOCATION_LOYALTY_ROUTES', () => {
  it('should contain the overview route', () => {
    const overviewRoute = LOCATION_LOYALTY_ROUTES.find(r => r.path === 'overview');
    expect(overviewRoute).toBeDefined();
    expect(typeof overviewRoute?.loadComponent).toBe('function');
  });
});