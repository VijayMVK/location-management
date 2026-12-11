import { Directive, Input, OnInit, TemplateRef, ViewContainerRef, inject } from '@angular/core';
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';

@Directive({
    selector: '[appLocationHiddenForRoles]',
    standalone: true
})
export class LocationHiddenForRolesDirective implements OnInit {
    @Input() appLocationHiddenForRoles: string[] = [];

    locationPermissionService: LocationManagementPermissionsService = inject(LocationManagementPermissionsService);
    viewContainer: ViewContainerRef = inject(ViewContainerRef);
    templateRef: TemplateRef<any> = inject(TemplateRef);

    ngOnInit(): void {
        this.hideForRoles();
    }

    private hideForRoles(): void {
        const mostPermissiveRole = this.locationPermissionService.getMostPermissiveRoleAvailable();
        const mostPermissiveRoleValue = mostPermissiveRole?.value;

        if (mostPermissiveRoleValue && this.appLocationHiddenForRoles.includes(mostPermissiveRoleValue)) {
            this.viewContainer.clear();
        } else {
            this.viewContainer.createEmbeddedView(this.templateRef);
        }
    }
}

