import {Component, DestroyRef, EventEmitter, inject, Input, Output, ViewChild} from '@angular/core';
import {ILocationDetails} from 'app/shared/models/location-details.model';
import {LocationLayoutEditViewService} from '../location-layout-edit-view.service';
import {ILayoutVersion} from 'app/core/features/location-layout/models/layouts-versions.model';
import {AlertService} from 'app/core/services/alert.service';
import {BYTES, MEGA_BYTES} from 'app/core/features/location-layout/constants/file-size.constants';
import {CAD_OPTIONS, LAYOUT_STATUS_OPTIONS} from 'app/core/features/location-layout/constants/location-layout-details.constants';
import {
  LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP
} from 'app/shared/constants/location-management-messages.constants';
import {LocationLayoutEditViewDataService} from '../location-layout-edit-view-data.service';
import { NgForm, FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatFormField, MatSuffix } from '@angular/material/form-field';
import { MatSelect } from '@angular/material/select';
import { MatOption } from '@angular/material/core';
import { MatIconButton, MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { FileSizeConversionPipe } from 'app/core/features/location-layout/pipes/file-size-conversion.pipe';
import { IsLayoutDetailsValidPipe } from 'app/core/features/location-layout/pipes/is-layout-details-valid.pipe';
import { IsLayoutDetailsClearVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-details-clear-visible.pipe';
import { IsLayoutDetailsFieldDisabledPipe } from 'app/core/features/location-layout/pipes/is-layout-details-field-disabled.pipe';
import { IsLayoutSaveVisiblePipe } from 'app/core/features/location-layout/pipes/is-layout-save-visible.pipe';

@Component({
    selector: 'jhi-location-layout-details',
    templateUrl: './location-layout-details.component.html',
    styleUrls: ['../../../location-layout.scss'],
    standalone: true,
    imports: [FormsModule, MatFormField, MatSelect, MatOption, MatIconButton, MatSuffix, MatIcon, MatInput, MatButton, FaIconComponent, FileSizeConversionPipe, IsLayoutDetailsValidPipe, IsLayoutDetailsFieldDisabledPipe, IsLayoutDetailsClearVisiblePipe, IsLayoutSaveVisiblePipe]
})
export class LocationLayoutDetailsComponent {
    private readonly alertService = inject(AlertService);
    locationLayoutEditViewDataService = inject(LocationLayoutEditViewDataService);
    private readonly locationLayoutEditViewService = inject(LocationLayoutEditViewService);
    @Input() layoutDetails: ILayoutVersion;
    @Input() locationDetails: ILocationDetails;
    @Input() isPageInEditMode: boolean;
    @Output() layoutDetailsSaved: EventEmitter<ILayoutVersion> = new EventEmitter();
    @Output() layoutDetailsClosed: EventEmitter<void> = new EventEmitter();
    @ViewChild('layoutDetailForm') layoutDetailForm: NgForm;

    BYTES = BYTES;
    MEGA_BYTES = MEGA_BYTES;

    layoutStatusOptions = LAYOUT_STATUS_OPTIONS;
    cadOptions = CAD_OPTIONS;
    LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP = LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP;
    private readonly destroyRef = inject(DestroyRef);

    updateLocationLayout(): void {
        this.locationLayoutEditViewService.updateLocationLayout(this.layoutDetails)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: (resp) => {
                this.layoutDetails = resp.body;
                this.layoutDetailsSaved.next(this.layoutDetails);
                this.locationLayoutEditViewDataService.setVersionsTreeRefresh();
                this.onSuccess();
            },
            error: (err) => {
                if (err?.error?.message) {
                    this.onError(err.error.message);
                }
            }
        });
    }

    onSuccess() {
        this.alertService.success(`The layout has been successfully updated!`, null, null);
    }

    onError(message?: string) {
        const errorMessage = message || `The layout could not be updated!`;
        this.alertService.error(errorMessage, null, null);
    }

    closeLayoutDetails(): void {
        this.layoutDetailsClosed.next();
    }

}
