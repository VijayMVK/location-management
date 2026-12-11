import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TemplateRef, ViewContainerRef } from '@angular/core';
import { LocationHiddenForRolesDirective } from './location-hidden-for-roles.directive';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';

describe('LocationHiddenForRolesDirective', () => {
    let directive: LocationHiddenForRolesDirective;
    let locationPermissionService: { getMostPermissiveRoleAvailable: jest.Mock };
    let viewContainerRef: ViewContainerRef;

    beforeEach(async () => {
        locationPermissionService = {
            getMostPermissiveRoleAvailable: jest.fn()
        };

        await TestBed.configureTestingModule({
            imports: [LocationHiddenForRolesDirective],
            providers: [
                LocationHiddenForRolesDirective,
                provideHttpClient(),
                provideHttpClientTesting(),
                { provide: ViewContainerRef, useValue: { clear: jest.fn(), createEmbeddedView: jest.fn() } },
                TemplateRef,
                { provide: LocationManagementPermissionsService, useValue: locationPermissionService }
            ]
        }).compileComponents();

        directive = TestBed.inject(LocationHiddenForRolesDirective);
        viewContainerRef = TestBed.inject(ViewContainerRef);
    });

    it('should create an instance', () => {
        expect(directive).toBeTruthy();
    });

    it('should clear the element if hidden for role', () => {
        directive.appLocationHiddenForRoles = [USER_ROLE_TYPES.LOCATION_SIZE_MANAGER];
        locationPermissionService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_SIZE_MANAGER,
            label: 'Location Size Manager'
        });

        const clearSpy: jest.SpyInstance = jest.spyOn(viewContainerRef, 'clear');

        directive.ngOnInit();

        expect(clearSpy).toHaveBeenCalled();
    });

    it('should display the element if not hidden for role', () => {
        directive.appLocationHiddenForRoles = [USER_ROLE_TYPES.LOCATION_SIZE_MANAGER];
        locationPermissionService.getMostPermissiveRoleAvailable.mockReturnValue({
            value: USER_ROLE_TYPES.LOCATION_MANAGER,
            label: 'Location Manager'
        });

        const createEmbeddedViewSpy: jest.SpyInstance = jest.spyOn(viewContainerRef, 'createEmbeddedView');

        directive.ngOnInit();

        expect(createEmbeddedViewSpy).toHaveBeenCalled();
    });
});

