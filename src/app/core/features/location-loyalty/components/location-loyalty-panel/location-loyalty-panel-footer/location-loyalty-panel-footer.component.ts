import { Component, EventEmitter, Input, Output, OnInit, inject, DestroyRef } from '@angular/core';
import { ILoyalty, ILoyaltyRightPanelResponse } from 'app/core/features/location-loyalty/models/loyalty-right-panel-response.model';
import { FormGroup } from '@angular/forms';
import { LocationLoyaltyDataService } from '../../../services/location-loyalty-data.service';
import { AlertService } from 'app/core/services/alert.service';
import { LocationLoyaltyPanelService } from '../../../services/location-loyalty-panel.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LoyaltyNoParticipationPipe } from 'app/core/features/location-loyalty/pipes/loyalty-no-participation.pipe';
import { LocationLoyaltyLockService } from 'app/core/features/location-loyalty/services/location-loyalty-lock.service';
import { NgClass } from '@angular/common';
import { MatButton } from '@angular/material/button';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';

@Component({
  selector: 'jhi-location-loyalty-panel-footer',
  templateUrl: './location-loyalty-panel-footer.component.html',
  styleUrls: ['./../../../location-loyalty.scss'],
  providers: [LoyaltyNoParticipationPipe],
  standalone: true,
  imports: [NgClass, MatButton, FaIconComponent]
})
export class LocationLoyaltyPanelFooterComponent implements OnInit {
  private readonly alertService = inject(AlertService);
  private readonly locationLoyaltyDataService = inject(LocationLoyaltyDataService);
  private readonly locationLoyaltyPanelService = inject(LocationLoyaltyPanelService);
  private readonly loyaltyNoParticipationPipe = inject(LoyaltyNoParticipationPipe);
  private readonly locationLoyaltyLockService = inject(LocationLoyaltyLockService);

  private readonly destroyRef = inject(DestroyRef);

  @Input() rightPanelData: ILoyaltyRightPanelResponse;
  @Input() isView: boolean;
  @Output() saveSuccess = new EventEmitter<void>();

  loyaltyForm: FormGroup;

  ngOnInit(): void {
    this.listenToFormChanges();
  }

  private listenToFormChanges(): void {
    this.locationLoyaltyDataService.getLoyaltyForm().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
      this.loyaltyForm = resp;
    });
  }

  save(): void {
    if (this.loyaltyForm?.valid) {
      this.saveLoyaltyProperties();
    }
  }

  saveLoyaltyProperties(): void {
    this.locationLoyaltyPanelService.saveLoyalty(this.mapLocationLoyaltyOnSave())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.onSuccess();
        },
        error: (error) => {
          this.onError(error?.error?.message);
        },
      });
  }

  mapLocationLoyaltyOnSave(): ILoyalty {
    const data: ILoyalty = this.loyaltyForm.getRawValue();
    const loyaltyData = this.rightPanelData?.loyalty || <ILoyalty>{};
    const selectedDate = this.toValidDate(this.loyaltyForm?.value?.insertDateClubAvolta);
    const formattedDate = selectedDate ? `${selectedDate.getFullYear()}-${(selectedDate.getMonth() + 1).toString().padStart(2, '0')}-${selectedDate.getDate().toString().padStart(2, '0')}` : '';
    data.id = loyaltyData.id;
    data.locationId = this.rightPanelData?.location?.locationId;
    data.insertDateClubAvolta = this.loyaltyNoParticipationPipe.transform(data.loyaltyParticipation) ? null : formattedDate;
    data.preorderUrl = data.preOrder ? data.preorderUrl : null;
    return data;
  }

  private toValidDate(value: Date | string | null | undefined): Date | null {
    if (!value) {
      return null;
    }

    const parsedDate = value instanceof Date ? value : new Date(value);
    return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
  }

  private onSuccess(): void {
    this.saveSuccess.emit();
    this.locationLoyaltyDataService.setTableRowsRefresh('refreshFromToggle');
    this.alertService.success('Location digital properties updated successfully!');
    this.close();
  }

  private onError(message: string): void {
    const errorMessage = 'The location digital properties could not be saved.';
    this.alertService.error(message || errorMessage, null, null);
  }

  close() {
    this.locationLoyaltyLockService.unlockRightPanel();
  }
}
