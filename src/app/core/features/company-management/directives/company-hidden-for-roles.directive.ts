import { Directive, Input, OnInit, inject, ViewContainerRef, TemplateRef } from '@angular/core';
import { CompanyManagementPermissionsService } from '../services/company-management-permissions.service';

@Directive({
    selector: '[appCompanyHiddenForRoles]',
    standalone: true
})
export class CompanyHiddenForRolesDirective implements OnInit {
    @Input() appCompanyHiddenForRoles: string[];

    companyPermissionService: CompanyManagementPermissionsService = inject(CompanyManagementPermissionsService);
    viewContainer: ViewContainerRef = inject(ViewContainerRef);
    templateRef: TemplateRef<any> = inject(TemplateRef);

    ngOnInit(): void {
        this.hideForRoles();
    }

    private hideForRoles(): void {
        const mostPermissiveRole = this.companyPermissionService.getMostPermissiveRoleAvailable();
        if (this.appCompanyHiddenForRoles.includes(mostPermissiveRole?.value)) {
            this.viewContainer.clear();
        } else {
            this.viewContainer.createEmbeddedView(this.templateRef);
        }
    }
}
