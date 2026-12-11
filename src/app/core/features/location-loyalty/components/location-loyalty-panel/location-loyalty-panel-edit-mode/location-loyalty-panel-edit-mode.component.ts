import { Component, DestroyRef, inject, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ILoyalty, ILoyaltyRightPanelResponse } from 'app/core/features/location-loyalty/models/loyalty-right-panel-response.model';
import { ILookup } from 'app/shared/models/lookup.model';
import { LocationLoyaltyPanelService } from '../../../services/location-loyalty-panel.service';
import { MatCheckbox } from '@angular/material/checkbox';
import { LocationLoyaltyDataService } from '../../../services/location-loyalty-data.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ScrollPanelModule } from 'primeng/scrollpanel';
import { MatFormField, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatAutocompleteTrigger, MatAutocomplete } from '@angular/material/autocomplete';
import { MatOption } from '@angular/material/core';
import { MatTooltip } from '@angular/material/tooltip';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatDatepickerInput, MatDatepickerToggle, MatDatepicker } from '@angular/material/datepicker';
import { NgClass } from '@angular/common';
import { NgSelectComponent, NgHeaderTemplateDirective, NgOptionTemplateDirective, NgMultiLabelTemplateDirective } from '@ng-select/ng-select';
import { MatRadioGroup, MatRadioButton } from '@angular/material/radio';
import { LoyaltyNoParticipationPipe } from 'app/core/features/location-loyalty/pipes/loyalty-no-participation.pipe';
import { LookupSelectedPipe } from 'app/core/features/location-loyalty/pipes/lookup-selected.pipe';
import { AllLookupsSelectedPipe } from 'app/core/features/location-loyalty/pipes/all-lookups-selected.pipe';
import { loyaltyUrlValidator } from 'app/core/features/location-loyalty/validators/loyalty-url.validator';

@Component({
    selector: 'app-location-loyalty-panel-edit-mode',
    templateUrl: './location-loyalty-panel-edit-mode.component.html',
    styleUrls: ['./../../../location-loyalty.scss'],
    standalone: true,
    imports: [ScrollPanelModule, FormsModule, ReactiveFormsModule, MatFormField, MatInput, MatAutocompleteTrigger, MatAutocomplete, MatOption, MatTooltip, MatIconButton, MatSuffix, MatIcon, MatDatepickerInput, MatDatepickerToggle, MatDatepicker, NgClass, NgSelectComponent, NgHeaderTemplateDirective, MatCheckbox, NgOptionTemplateDirective, NgMultiLabelTemplateDirective, MatRadioGroup, MatRadioButton, LoyaltyNoParticipationPipe, LookupSelectedPipe, AllLookupsSelectedPipe]
})
export class LocationLoyaltyPanelEditModeComponent {
   private readonly fb = inject(FormBuilder);
   private readonly locationLoyaltyPanelService = inject(LocationLoyaltyPanelService);
   private readonly locationLoyaltyDataService = inject(LocationLoyaltyDataService);

   private readonly destroyRef = inject(DestroyRef);

  rightPanelData: ILoyaltyRightPanelResponse;
  @Input() set rightPanelInfo(newValue: ILoyaltyRightPanelResponse) {
    this.rightPanelData = newValue;
    this.initForm();
    this.getDietaryTypes();
    this.getPartnerPrograms();
    this.listenToFormChanges();
  }
  loyaltyForm: FormGroup;
  dietaryTypes: ILookup[] = [];
  partnerPrograms: ILookup[] = [];
  loyaltyParticipationOptions: string[] = [];

  private initForm(): void {
    const loyaltyData = this.rightPanelData?.loyalty || <ILoyalty>{};
    this.loyaltyForm = this.fb.group({
      loyaltyParticipation: [loyaltyData.loyaltyParticipation || null],
      partnerPrograms: [loyaltyData.partnerPrograms || []],
      insertDateClubAvolta: [loyaltyData.insertDateClubAvolta ? new Date(loyaltyData.insertDateClubAvolta) : null],
      locationLongDescription: [loyaltyData.locationLongDescription || '', [Validators.maxLength(1000)]],
      locationPhone: [loyaltyData.locationPhone || ''],
      dietaryTypes: [loyaltyData.dietaryTypes],
      preOrder: [loyaltyData.preOrder || false],
      preorderUrl: [loyaltyData.preorderUrl || '', [Validators.maxLength(1000)]],
      menuUrl: [loyaltyData.menuUrl || '', [Validators.maxLength(1000)]],
      openTableId: [loyaltyData.openTableId || ''],
      googleMaps: [loyaltyData.googleMaps || '', [Validators.maxLength(1000), loyaltyUrlValidator()]],
      appleMaps: [loyaltyData.appleMaps || '', [Validators.maxLength(1000), loyaltyUrlValidator()]]
    });
    this.locationLoyaltyDataService.setLoyaltyForm(this.loyaltyForm);
  }

  getDietaryTypes(): void {
    this.locationLoyaltyPanelService.getDietaryTypes()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.dietaryTypes = data;
        }
      });
  }

  getPartnerPrograms(): void {
    this.locationLoyaltyPanelService.getPartnerPrograms()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.partnerPrograms = data;
        },
        error: () => {
          this.partnerPrograms = [];
        }
      });
  }

  getLoyaltyParticipationOptions(event: FocusEvent): void {
    const query: string = event?.target?.['value'] || '';
    const params = { query };
    this.locationLoyaltyPanelService.getLoyaltyParticipationOptions(params)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (options: string[]) => {
          this.loyaltyParticipationOptions = options;
        },
        error: () => {
          this.loyaltyParticipationOptions = [];
        }
      });
  }

  loyaltyParticipationBlur(): void {
    const currentValue = this.loyaltyForm.get('loyaltyParticipation')?.value;
    if (currentValue && !this.loyaltyParticipationOptions.includes(currentValue)) {
      this.loyaltyForm.get('loyaltyParticipation')?.setValue(null);
    }
  }

  clearLoyaltyParticipation(event: Event): void {
    event.stopPropagation();
    this.loyaltyForm.get('loyaltyParticipation')?.setValue(null);
    this.loyaltyParticipationOptions = [];
  }

  private listenToFormChanges(): void {
    this.loyaltyForm.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.loyaltyForm.markAsDirty();
      this.locationLoyaltyDataService.setLoyaltyForm(this.loyaltyForm);
    });
  }

}
