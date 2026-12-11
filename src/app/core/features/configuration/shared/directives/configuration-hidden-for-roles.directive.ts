import { Directive, Input, OnInit, TemplateRef, ViewContainerRef, inject } from '@angular/core';
import { ConfigurationPermissionsService } from 'app/core/features/configuration/shared/services/configuration-permissions.service';

@Directive({
  selector: '[appConfigurationHiddenForRoles]',
  standalone: true
})
export class ConfigurationHiddenForRolesDirective implements OnInit {
  @Input() appConfigurationHiddenForRoles: string[];

  configurationPermissionService: ConfigurationPermissionsService = inject(ConfigurationPermissionsService);
  viewContainer: ViewContainerRef = inject(ViewContainerRef);
  templateRef: TemplateRef<any> = inject(TemplateRef);

  ngOnInit(): void {
    this.hideForRoles();
  }

  private hideForRoles(): void {
    if (this.configurationPermissionService.isHiddenForMostPermissiveRole(this.appConfigurationHiddenForRoles)) {
      this.viewContainer.clear();
    } else {
      this.viewContainer.createEmbeddedView(this.templateRef);
    }
  }
}
