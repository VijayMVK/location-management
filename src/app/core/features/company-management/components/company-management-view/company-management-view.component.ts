import { Component, DestroyRef, HostListener, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CompanyFormSection } from 'app/shared/models/form-section.model';
import { CompanyAddEditFormField } from 'app/shared/models/form-field.model';
import { CompanyManagementAddEditService } from '../../services/company-management-add-edit.service';
import {
    CompanyManagementHistoryDialogService
} from '../../services/company-management-history-dialog.service';
import { ICompanyDetails } from 'app/core/features/company-management/models/company-details.model';
import { CompanyFormService } from 'app/core/features/company-management/services/company-form.service';
import { CompanyManagementPermissionsService } from 'app/core/features/company-management/services/company-management-permissions.service';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { StickyHeaderService } from 'app/shared/services/sticky-header.service';
import { HelperService } from 'app/core/services/helper.service';
import { COMPANY_CANNOT_EDIT } from 'app/shared/constants/company-management-general.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgClass, DatePipe } from '@angular/common';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatTooltip } from '@angular/material/tooltip';
import { CompanyManagementStatusComponent } from '../company-management-status/company-management-status.component';
import { MatAccordion, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle } from '@angular/material/expansion';
import { MatIcon } from '@angular/material/icon';
import { YesNoPipe } from '../../../../../shared/pipes/yes-no.pipe';
import { DisableCompanyEditPipe } from 'app/core/features/company-management/pipes/company-management-edit-disable.pipe';
import { HistoryClassPipe } from 'app/core/features/company-management/pipes/history-class.pipe';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { CompanyHiddenForRolesDirective } from '../../directives/company-hidden-for-roles.directive';

@Component({
    selector: 'jhi-company-management-view',
    templateUrl: './company-management-view.component.html',
    styleUrls: ['../../company-management.scss'],
    standalone: true,
    imports:
        [NgClass,
            MatButton,
            RouterLink,
            FaIconComponent,
            MatTooltip,
            CompanyManagementStatusComponent,
            MatAccordion,
            MatExpansionPanel,
            MatExpansionPanelHeader,
            MatExpansionPanelTitle,
            MatIcon,
            DatePipe,
            YesNoPipe,
            DisableCompanyEditPipe,
            HistoryClassPipe,
            CompanyHiddenForRolesDirective
        ]
})
export class CompanyManagementViewComponent implements OnInit {
    companyFormService = inject(CompanyFormService);
    private readonly companyManagementAddEditService = inject(CompanyManagementAddEditService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    companyManagementHistoryDialogService = inject(CompanyManagementHistoryDialogService);
    companyManagementPermissionsService = inject(CompanyManagementPermissionsService);
    private readonly activatedRoute = inject(ActivatedRoute);
    stickyHeaderService = inject(StickyHeaderService);
    helperService = inject(HelperService);
    private readonly router = inject(Router);
    dialog = inject(MatDialog);

    private readonly destroyRef = inject(DestroyRef);

    USER_ROLE_TYPES = USER_ROLE_TYPES;
    companyId: number;
    sections: CompanyFormSection[];
    fields: CompanyAddEditFormField[];
    expandedTabs: boolean[] = [];
    companyDetails: ICompanyDetails;
    headers = [{ id: 1, name: 'stickyHeader' }, { id: 2, name: 'nonStickyHeader' }];
    dialogWidth = '700px';
    COMPANY_CANNOT_EDIT = COMPANY_CANNOT_EDIT;

    @HostListener('window:scroll', ['$event'])
    onWindowScroll($event) {
        this.stickyHeaderService.switchBetweenStickyAndNonStickyHeader();
    }

    ngOnInit() {
        this.sections = this.companyFormService.getFormSections();
        this.fields = this.sections.flatMap(s => s.fields);
        this.expandedTabs = this.helperService.initializeExpandedTabs(this.sections.length);
        this.activatedRoute.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: any) => {
            if (data?.id) {
                this.companyManagementAddEditService.getCompanyDetails(data.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
                    next: (resp: ICompanyDetails) => {
                        this.companyDetails = this.mapResponseToCompanyDetailsView(resp);
                        this.companyId = this.companyDetails.id;
                    },
                    error: () => {
                        this.router.navigate(['/companies/overview']);
                    }
                });
            }
        });
    }

    mapResponseToCompanyDetailsView(resp: ICompanyDetails): ICompanyDetails {
        return {
            ...resp,
            cluster: {
                ...resp.cluster,
                label: this.helperService.setLabelOnEntity(resp.cluster, ['code', 'name'])
            },
            country: {
                ...resp.country,
                label: this.helperService.setLabelOnEntity(resp.country, ['code', 'name'])
            },
            region: {
                ...resp.region,
                label: this.helperService.setLabelOnEntity(resp.region, ['code', 'name'], 'shortName')
            },
            subregion: {
                ...resp.subregion,
                label: this.helperService.setLabelOnEntity(resp.subregion, ['code', 'name'], 'shortName')
            },
            businessUnit: {
                ...resp?.businessUnit,
                label: this.helperService.setLabelOnEntity(resp?.businessUnit, ['code', 'name'])
            },
            currency: {
                ...resp.currency,
                label: this.helperService.setLabelOnEntity(resp.currency, ['code', 'description'])
            },
            division: {
                ...resp.division,
                label: this.helperService.setLabelOnEntity(resp.division, ['code', 'name'])
            },
            reportingCurrency: {
                ...resp.reportingCurrency,
                label: this.helperService.setLabelOnEntity(resp.reportingCurrency, ['code', 'description'])
            },
            companyStatus: {
                ...resp.companyStatus,
                label: this.helperService.setLabelOnEntity(resp.companyStatus, ['code'])
            },
            reportingActiveStatus: {
                ...resp.reportingActiveStatus,
                label: this.helperService.setLabelOnEntity(resp.reportingActiveStatus, ['code'])
            },
            contactPhoneNumber: resp.contactPhoneNumber ? `${resp.contactNumberPrefix} ${resp.contactPhoneNumber}` : null
        };
    }

}
