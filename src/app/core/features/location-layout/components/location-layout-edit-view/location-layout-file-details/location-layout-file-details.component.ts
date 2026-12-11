import {Component, DestroyRef, EventEmitter, inject, Input, Output, ViewChild} from '@angular/core';
import {ILayoutFile} from 'app/core/features/location-layout/models/layouts-files.model';
import {BYTES, MEGA_BYTES} from 'app/core/features/location-layout/constants/file-size.constants';
import {AlertService} from 'app/core/services/alert.service';
import {LocationLayoutEditViewService} from '../location-layout-edit-view.service';
import {LocationLayoutEditViewDataService} from '../location-layout-edit-view-data.service';
import { NgForm, FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatTooltip } from '@angular/material/tooltip';
import { MatFormField } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { NgClass, DatePipe } from '@angular/common';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { FileSizeConversionPipe } from 'app/core/features/location-layout/pipes/file-size-conversion.pipe';

@Component({
    selector: 'jhi-location-layout-file-details',
    templateUrl: './location-layout-file-details.component.html',
    styleUrls: ['../../../location-layout.scss'],
    standalone: true,
    imports: [MatTooltip, FormsModule, MatFormField, MatInput, NgClass, MatButton, FaIconComponent, DatePipe, FileSizeConversionPipe]
})
export class LocationLayoutFileDetailsComponent {
    private readonly alertService = inject(AlertService);
    private readonly locationLayoutEditViewService = inject(LocationLayoutEditViewService);
    private readonly locationLayoutEditViewDataService = inject(LocationLayoutEditViewDataService);

    @Input() fileDetails: ILayoutFile;
    @Output() closed: EventEmitter<boolean> = new EventEmitter();
    @ViewChild('layoutFileForm') layoutFileForm: NgForm;

    BYTES = BYTES;
    MEGA_BYTES = MEGA_BYTES;

    private readonly destroyRef = inject(DestroyRef);

    close() {
        this.closed.emit(true);
    }

    save(): void {
        const body = {
            ...this.fileDetails,
            description: this.fileDetails.fileDescription
        };

        this.locationLayoutEditViewService.updateFile(body)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: (resp) => {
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
        this.alertService.success(`The file has been successfully updated!`, null, null);
    }

    onError(errorMessage?: string) {
        const message = errorMessage || `The file could not be updated!`;
        this.alertService.error(message, null, null);
    }
}
