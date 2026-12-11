import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import { BackOfficeFormField } from 'app/shared/models/form-field.model';
import {BACK_OFFICE_FORM_FIELDS} from 'app/core/features/configuration/back-office/constants/back-office-form-fields.constants';
import {BackOfficeService} from '../../services/back-office.service';
import { IManagementBackOffice, IBackOffice } from 'app/shared/models/back-office.model';
import { HelperService } from 'app/core/services/helper.service';
import { _cloneDeep } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatTooltip } from '@angular/material/tooltip';
import { MatIcon } from '@angular/material/icon';

@Component({
    selector: 'jhi-back-office-view',
    templateUrl: './back-office-view.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [MatButton, FaIconComponent, MatTooltip, MatIcon]
})
export class BackOfficeViewComponent implements OnInit {
    backOfficeService = inject(BackOfficeService);
    helperService = inject(HelperService);
    activatedRoute = inject(ActivatedRoute);
    router = inject(Router);

    private readonly destroyRef = inject(DestroyRef);
    
    fields: BackOfficeFormField[];
    requestData: IManagementBackOffice;
    backOfficeDescription: string;
    backOfficeId: number;

    ngOnInit() {
        this.fields = _cloneDeep(BACK_OFFICE_FORM_FIELDS);
        this.activatedRoute.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: any) => {
            if (data.id) {
                this.backOfficeId = data.id;
                this.getBackOfficeDetails();
            }
        });
    }

    getBackOfficeDetails(): void {
        this.backOfficeService
            .getBackOfficeDetails(this.backOfficeId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.requestData = this.setLabelOnAllFields(resp.body);
                this.backOfficeDescription = `View BackOffice: ${this.requestData.name}`;
            });
    }

    private setLabelOnAllFields(requestData: IBackOffice): IBackOffice {
        return {
            ...requestData,
            country: { ...requestData.country, label: this.helperService.setLabelOnEntity(requestData.country, ['codeIso', 'name']) },
            company: { ...requestData.company, label: this.helperService.setLabelOnEntity(requestData.company, ['code', 'name']) },
            branch: { ...requestData.branch, label: this.helperService.setLabelOnEntity(requestData.branch, ['code', 'name']) },
            backOffice: { ...requestData.backOffice, label: this.helperService.setLabelOnEntity(requestData, ['code', 'name']) }
        };
    }

    navigateBack(): void {
        this.router.navigate(['/configuration/back-office']);
    }
}















