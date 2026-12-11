import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';


import { ITransitLocation } from 'app/core/features/configuration/shared/models/transit-location.model';
import { TRANSIT_LOCATIONS_FORM_FIELDS } from 'app/core/features/configuration/transit-locations/constants/transit-locations-form-field.constants';
import { TransitLocationsFormService } from '../../services/transit-locations-form.service';
import { TransitLocationsService } from '../../services/transit-locations.service';
import { TransitLocationFormField } from 'app/shared/models/form-field.model';
import { HelperService } from 'app/core/services/helper.service';
import { _cloneDeep } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatTooltip } from '@angular/material/tooltip';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { NgClass, TitleCasePipe } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import { ShowFieldForDescriptionEditPipe } from 'app/core/features/configuration/transit-locations/pipes/show-field-for-description-edit.pipe';

@Component({
    selector: 'jhi-transit-locations-view',
    templateUrl: './transit-locations-view.component.html',
    styleUrls: ['../../../configuration-management.scss'],
    standalone: true,
    imports: [MatTooltip, MatButton, FaIconComponent, NgClass, MatIcon, TitleCasePipe, ShowFieldForDescriptionEditPipe]
})
export class TransitLocationsViewComponent implements OnInit {
    transitLocationsFormService = inject(TransitLocationsFormService);
    transitLocationsService = inject(TransitLocationsService);
    activatedRoute = inject(ActivatedRoute);
    helperService = inject(HelperService);
    router = inject(Router);

    private readonly destroyRef = inject(DestroyRef);

    fields: TransitLocationFormField[];
    transitLocationDescription: string;
    transitLocationId: number;
    requestData: ITransitLocation;

    ngOnInit() {
        this.fields = _cloneDeep(TRANSIT_LOCATIONS_FORM_FIELDS);
        this.activatedRoute.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data: any) => {
            if (data.id) {
                this.transitLocationId = data.id;
                this.getTransitLocationDetails();
            }
        });
    }

    getTransitLocationDetails(): void {
        this.transitLocationsService.getTransitLocationDetails(this.transitLocationId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.requestData = this.transitLocationsFormService.mapTransitLocationToForm(resp);
            this.transitLocationsFormService.updateName(this.requestData);
            this.transitLocationDescription = `View Transit Location: ${this.requestData.description}`;
        });
    }

    navigateBack(): void {
        this.router.navigate(['/configuration/transit-locations']);
    }
}















