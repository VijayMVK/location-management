import { provideHttpClient } from '@angular/common/http';
import { ConfigurationHiddenForRolesDirective } from './configuration-hidden-for-roles.directive';
import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TemplateRef, ViewContainerRef } from '@angular/core';
import { ConfigurationPermissionsService } from 'app/core/features/configuration/shared/services/configuration-permissions.service';

describe('ConfigurationHiddenForRolesDirective', () => {
  let directive: ConfigurationHiddenForRolesDirective;
  let configurationPermissionService: ConfigurationPermissionsService;
  let viewContainerRef: ViewContainerRef;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfigurationHiddenForRolesDirective],
      providers: [
        ConfigurationHiddenForRolesDirective,
        provideHttpClient(),
        provideHttpClientTesting(),
        {provide: ViewContainerRef, useValue: {clear: jest.fn(), createEmbeddedView: jest.fn()}},
        TemplateRef,
        ConfigurationPermissionsService]
    }).compileComponents();

    directive = TestBed.inject(ConfigurationHiddenForRolesDirective);
    configurationPermissionService = TestBed.inject(ConfigurationPermissionsService);
    viewContainerRef = TestBed.inject(ViewContainerRef);
  });

  it('should create an instance', () => {
    expect(directive).toBeTruthy();
  });

  it('should clear the element if hidden for role', () => {
      jest.spyOn(configurationPermissionService, 'isHiddenForMostPermissiveRole').mockReturnValue(true);
      const clearSpy: jest.SpyInstance = jest.spyOn(viewContainerRef, 'clear');

      directive.ngOnInit();

      expect(clearSpy).toHaveBeenCalled();
  });

    it('should display the element if not hidden for role', () => {
      jest.spyOn(configurationPermissionService, 'isHiddenForMostPermissiveRole').mockReturnValue(false);
      const createEmbeddedViewSpy: jest.SpyInstance = jest.spyOn(viewContainerRef, 'createEmbeddedView');

      directive.ngOnInit();

      expect(createEmbeddedViewSpy).toHaveBeenCalled();
  });
});
