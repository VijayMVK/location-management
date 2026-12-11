import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserAuthenticatedComponent } from './user-authenticated.component';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { CompanyManagementPermissionsService } from 'app/core/features/company-management/services/company-management-permissions.service';
import { LocationLayoutPermissionsService } from 'app/core/features/location-layout/services/location-layout-permissions.service';
import { OrganicGrowthPermissionsService } from 'app/core/features/organic-growth/services/organic-growth-permissions.service';
import { provideHttpClient } from '@angular/common/http';
import { LocationLoyaltyPermissionsService } from 'app/core/features/location-loyalty/services/location-loyalty-permissions.service';
import { ConfigurationPermissionsService } from 'app/core/features/configuration/shared/services/configuration-permissions.service';
import { SelfServicePermissionsService } from 'app/core/features/self-service-reporting/services/self-service-permissions.service';
import { AccountService } from 'app/core/services/account.service';
import {
	LOCATION_LAYOUT_PERMISSION_PRIORITY,
	LOCATION_SIZE_PERMISSION_PRIORITY,
	ORGANIC_GROWTH_PERMISSION_PRIORITY,
	PAX_PERMISSION_PRIORITY,
	SITE_CREATION_PERMISSION_PRIORITY,
} from 'app/shared/constants/user-options.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';

describe('UserAuthenticatedComponent', () => {
	let component: UserAuthenticatedComponent;
	let fixture: ComponentFixture<UserAuthenticatedComponent>;
	let locationManagementPermissionsService: LocationManagementPermissionsService;
	let companyManagementPermissionsService: CompanyManagementPermissionsService;
	let locationLoyaltyPermissionsService: LocationLoyaltyPermissionsService;
	let configurationPermissionsService: ConfigurationPermissionsService;
	let accountService: AccountService;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [UserAuthenticatedComponent],
			providers: [provideHttpClient(), provideHttpClientTesting(), OrganicGrowthPermissionsService],
		}).compileComponents();

		fixture = TestBed.createComponent(UserAuthenticatedComponent);
		locationManagementPermissionsService = TestBed.inject(LocationManagementPermissionsService);
		companyManagementPermissionsService = TestBed.inject(CompanyManagementPermissionsService);
		locationLoyaltyPermissionsService = TestBed.inject(LocationLoyaltyPermissionsService);
		configurationPermissionsService = TestBed.inject(ConfigurationPermissionsService);
		accountService = TestBed.inject(AccountService);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should call getMostPermissiveRoleAvailable for locations', () => {
		const mostPermissiveRoleAvailableSpy = jest.spyOn(
			locationManagementPermissionsService,
			'getMostPermissiveRoleAvailable',
		);
		component.getLocationManagementRoleBySubModule('/locations/');
		expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();
	});

	it('should call getMostPermissiveRoleAvailable for companies', () => {
		const mostPermissiveRoleAvailableSpy = jest.spyOn(
			companyManagementPermissionsService,
			'getMostPermissiveRoleAvailable',
		);
		component.getLocationManagementRoleBySubModule('/companies/');
		expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();
	});

	it('should call getMostPermissiveRoleAvailable for loyalty', () => {
		const mostPermissiveRoleAvailableSpy = jest.spyOn(
			locationLoyaltyPermissionsService,
			'getMostPermissiveRoleAvailable',
		);
		component.getLocationManagementRoleBySubModule('/loyalty/');
		expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();
	});

	it('should return location-size role via accountService.hasRole', () => {
		jest.spyOn(accountService, 'hasRole').mockReturnValue(true);
		const selectedRole = component.getLocationManagementRoleBySubModule('/location-size/');

		expect(selectedRole).toEqual(LOCATION_SIZE_PERMISSION_PRIORITY[0]);
	});

	it('should return null for location-size when no role matches', () => {
		jest.spyOn(accountService, 'hasRole').mockReturnValue(false);
		const result = component.getLocationManagementRoleBySubModule('/location-size/');

		expect(result).toBeNull();
	});

	it('should call getMostPermissiveRoleAvailable for pax', () => {
		const hasRoleSpy = jest.spyOn(accountService, 'hasRole').mockReturnValue(true);
		const selectedRole = component.getLocationManagementRoleBySubModule('/pax/');

		expect(hasRoleSpy).toHaveBeenCalledWith(PAX_PERMISSION_PRIORITY[0].value);
		expect(selectedRole).toEqual(PAX_PERMISSION_PRIORITY[0]);
	});

	it('should call getMostPermissiveRoleAvailable for configuration', () => {
		const mostPermissiveRoleAvailableSpy = jest.spyOn(
			configurationPermissionsService,
			'getMostPermissiveRoleAvailable',
		);
		component.getLocationManagementRoleBySubModule('/configuration/');
		expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();
	});

	it('should return admin role for /user-guides route', () => {
		const result = component.getLocationManagementRoleBySubModule('/configuration/user-guides');
		expect(result).toEqual({ label: 'Administrator', value: USER_ROLE_TYPES.ROLE_ADMIN });
	});

	it('should return self-service role via accountService.hasRole', () => {
		jest.spyOn(accountService, 'hasRole').mockReturnValue(true);
		const selectedRole = component.getLocationManagementRoleBySubModule('/self-service/');

		expect(selectedRole).toEqual(expect.objectContaining({ value: expect.any(String) }));
	});

	it('should return null for self-service when no role matches', () => {
		jest.spyOn(accountService, 'hasRole').mockReturnValue(false);
		const result = component.getLocationManagementRoleBySubModule('/self-service/');

		expect(result).toBeNull();
	});

	it('should return location-layout role via accountService.hasRole', () => {
		jest.spyOn(accountService, 'hasRole').mockReturnValue(true);
		const selectedRole = component.getLocationManagementRoleBySubModule('/location-layout/');

		expect(selectedRole).toEqual(LOCATION_LAYOUT_PERMISSION_PRIORITY[0]);
	});

	it('should return null for location-layout when no role matches', () => {
		jest.spyOn(accountService, 'hasRole').mockReturnValue(false);
		const result = component.getLocationManagementRoleBySubModule('/location-layout/');

		expect(result).toBeNull();
	});

	it('should return organic-growth role via accountService.hasAuthority', () => {
		jest.spyOn(accountService, 'hasAuthority').mockReturnValue(true);
		const selectedRole = component.getLocationManagementRoleBySubModule('/organic-growth/');

		expect(selectedRole).toEqual(ORGANIC_GROWTH_PERMISSION_PRIORITY[0]);
	});

	it('should return null for organic-growth when no role matches', () => {
		jest.spyOn(accountService, 'hasAuthority').mockReturnValue(false);
		const result = component.getLocationManagementRoleBySubModule('/organic-growth/');

		expect(result).toBeNull();
	});

	it('should return site-creation role via accountService.hasAuthority', () => {
		jest.spyOn(accountService, 'hasAuthority').mockReturnValue(true);
		const selectedRole = component.getLocationManagementRoleBySubModule(
			'/locations/site-creation/overview',
		);

		expect(selectedRole).toEqual(SITE_CREATION_PERMISSION_PRIORITY[0]);
	});

	it('should return null for site-creation when no role matches', () => {
		jest.spyOn(accountService, 'hasAuthority').mockReturnValue(false);
		const result = component.getLocationManagementRoleBySubModule('/locations/site-creation/overview');

		expect(result).toBeNull();
	});

	it('should return null if route is invalid', () => {
		const result = component.getLocationManagementRoleBySubModule('/dummy/');
		expect(result).toBeNull();
	});
});
