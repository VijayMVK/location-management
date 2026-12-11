import { Directive, Input, OnInit, inject, ViewContainerRef, TemplateRef } from '@angular/core';
import { LocationSizePermissionsService } from '../';

@Directive({
    selector: '[appSizeHiddenForRoles]',
    standalone: true
})
export class SizeHiddenForRolesDirective implements OnInit {
    @Input() appSizeHiddenForRoles: string[];

    sizePermissionService: LocationSizePermissionsService = inject(LocationSizePermissionsService);
    viewContainer: ViewContainerRef = inject(ViewContainerRef);
    templateRef: TemplateRef<any> = inject(TemplateRef);

    ngOnInit(): void {
        this.hideForRoles();
    }

    private hideForRoles(): void {
        const mostPermissiveRole = this.sizePermissionService.getMostPermissiveRoleAvailable();
        if (this.appSizeHiddenForRoles.includes(mostPermissiveRole?.value)) {
            this.viewContainer.clear();
        } else {
            this.viewContainer.createEmbeddedView(this.templateRef);
        }
    }
}
