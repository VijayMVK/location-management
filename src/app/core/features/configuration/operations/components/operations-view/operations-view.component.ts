import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IManagementOperation } from 'app/core/features/configuration/operations/models/operation-management.model';
import { OperationFormField } from 'app/shared/models/form-field.model';
import { OPERATIONS_FORM_FIELDS } from 'app/core/features/configuration/operations/constants/operations-form-field.constants';
import { OperationsService } from '../../services/operations.service';
import { HelperService } from 'app/core/services/helper.service';
import { _cloneDeep } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatTooltip } from '@angular/material/tooltip';
import { MatIcon } from '@angular/material/icon';
import { TitleCasePipe } from '@angular/common';
import { YesNoPipe } from 'app/shared/pipes/yes-no.pipe';

@Component({
    selector: 'jhi-operations-view',
    templateUrl: './operations-view.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [MatButton, FaIconComponent, MatTooltip, MatIcon, TitleCasePipe, YesNoPipe]
})
export class OperationsViewComponent implements OnInit {
    operationsService = inject(OperationsService);
    activatedRoute = inject(ActivatedRoute);
    helperService = inject(HelperService);
    router = inject(Router);

    private readonly destroyRef = inject(DestroyRef);
    
    fields: OperationFormField[];
    operationDescription: string;
    operationId: number;
    requestData: IManagementOperation;

    ngOnInit() {
        this.fields = _cloneDeep(OPERATIONS_FORM_FIELDS);
        this.activatedRoute.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: any) => {
            if (data.id) {
                this.operationId = data.id;
                this.getOperationDetails();
            }
        });
    }

    getOperationDetails(): void {
        this.operationsService
            .getOperationDetails(this.operationId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.mapOperationToForm(resp);
                this.operationDescription = `View Operation: ${this.requestData.name}`;
            });
    }

    private mapOperationToForm(resp: IManagementOperation) {
        this.requestData = {
            ...resp,
            country: resp.country ? { ...resp.country, label: this.helperService.setLabelOnEntity(resp.country, ['code', 'name']) } : null,
            transitLocations: this.helperService.addLabelAndSortByCode(resp.transitLocations, ['code', 'name']),
            includedInPax: resp.includedInPax ?? null
        };
    }

    navigateBack(): void {
        this.router.navigate(['/configuration/operations']);
    }
}















