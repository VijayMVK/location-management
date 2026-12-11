import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AccountService } from 'app/core/services/account.service';
import {
    COMPANY_MANAGEMENT_ROLES,
    CONFIGURATION_ROLES,
    LOCATION_LAYOUT_ROLES,
    LOCATION_MANAGEMENT_ROLES,
    LOCATION_SIZE_ROLES,
    LOYALTY_ROLES,
    PAX_ROLES,
    REPORT_ROLES,
    SITE_CREATION_ROLES,
} from 'app/shared/constants/user-types.constants';
import { routeByAuthorityGuard } from './route-by-authority.guard';

describe('routeByAuthorityGuard', () => {
	let mockRouter: { navigate: jest.Mock };
	let mockAccountService: { hasAnyAuthority: jest.Mock };

	beforeEach(() => {
		mockRouter = { navigate: jest.fn() };
		mockAccountService = { hasAnyAuthority: jest.fn() };

		TestBed.configureTestingModule({
			providers: [
				{ provide: Router, useValue: mockRouter },
				{ provide: AccountService, useValue: mockAccountService },
				provideHttpClient(),
				provideHttpClientTesting(),
			],
		});
	});

	const runGuard = () => TestBed.runInInjectionContext(() => routeByAuthorityGuard({} as any, {} as any));

	it('should navigate to /companies/overview when COMPANY_MANAGEMENT_ROLES authority exists', () => {
		mockAccountService.hasAnyAuthority.mockImplementation(roles => roles === COMPANY_MANAGEMENT_ROLES);
		const result = runGuard();
		expect(mockRouter.navigate).toHaveBeenCalledWith(['/companies/overview']);
		expect(result).toBe(true);
	});

	it('should navigate to /locations/overview when LOCATION_MANAGEMENT_ROLES authority exists', () => {
		mockAccountService.hasAnyAuthority.mockImplementation(roles => roles === LOCATION_MANAGEMENT_ROLES);
		runGuard();
		expect(mockRouter.navigate).toHaveBeenCalledWith(['/locations/overview']);
	});

	it('should navigate to /location-size/overview when LOCATION_SIZE_ROLES authority exists', () => {
		mockAccountService.hasAnyAuthority.mockImplementation(roles => roles === LOCATION_SIZE_ROLES);
		runGuard();
		expect(mockRouter.navigate).toHaveBeenCalledWith(['/location-size/overview']);
	});

	it('should navigate to /pax when PAX_ROLES authority exists', () => {
		mockAccountService.hasAnyAuthority.mockImplementation(roles => roles === PAX_ROLES);
		runGuard();
		expect(mockRouter.navigate).toHaveBeenCalledWith(['/pax']);
	});

	it('should navigate to /configuration/countries when CONFIGURATION_ROLES authority exists', () => {
		mockAccountService.hasAnyAuthority.mockImplementation(roles => roles === CONFIGURATION_ROLES);
		runGuard();
		expect(mockRouter.navigate).toHaveBeenCalledWith(['/configuration/countries']);
	});

	it('should navigate to /self-service/reporting when REPORT_ROLES authority exists', () => {
		mockAccountService.hasAnyAuthority.mockImplementation(roles => roles === REPORT_ROLES);
		runGuard();
		expect(mockRouter.navigate).toHaveBeenCalledWith(['/self-service/reporting']);
	});

	it('should navigate to /location-layout/overview when LOCATION_LAYOUT_ROLES authority exists', () => {
		mockAccountService.hasAnyAuthority.mockImplementation(roles => roles === LOCATION_LAYOUT_ROLES);
		runGuard();
		expect(mockRouter.navigate).toHaveBeenCalledWith(['/location-layout/overview']);
	});

	it('should navigate to /loyalty/overview when LOYALTY_ROLES authority exists', () => {
		mockAccountService.hasAnyAuthority.mockImplementation(roles => roles === LOYALTY_ROLES);
		runGuard();
		expect(mockRouter.navigate).toHaveBeenCalledWith(['/loyalty/overview']);
	});

	it('should navigate to /site-creation/overview when SITE_CREATION_ROLES authority exists', () => {
		mockAccountService.hasAnyAuthority.mockImplementation(roles => roles === SITE_CREATION_ROLES);
		runGuard();
		expect(mockRouter.navigate).toHaveBeenCalledWith(['/site-creation/overview']);
	});

	it('should navigate to /unauthorized when no matching role exists', () => {
		mockAccountService.hasAnyAuthority.mockReturnValue(false);
		runGuard();
		expect(mockRouter.navigate).toHaveBeenCalledWith(['/unauthorized']);
	});
});
