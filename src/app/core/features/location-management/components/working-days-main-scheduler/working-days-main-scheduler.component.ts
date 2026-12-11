import { Component, DestroyRef, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { ALL_OPEN_DAYS } from 'app/shared/constants/location-management-form-fields.constants';
import { MatTooltipModule } from '@angular/material/tooltip';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { merge } from 'rxjs';
import { IMainPickers } from 'app/shared/models/main-pickers.model';
import { MatIconModule } from '@angular/material/icon';
import { WorkingDaysService } from 'app/core/features/location-management/services/working-days.service';

@Component({
  selector: 'app-working-days-main-scheduler',
  standalone: true,
  imports: [ReactiveFormsModule, MatSlideToggleModule, NgxMaterialTimepickerModule, MatTooltipModule, MatIconModule],
  templateUrl: './working-days-main-scheduler.component.html',
  styleUrl: './working-days-main-scheduler.component.scss'
})
export class WorkingDaysMainSchedulerComponent implements OnInit {
  @Input() set workingDaysNotApplicable(workingDaysNotApplicableValue: boolean) {
    queueMicrotask(() => {
      this.setMainTogglerByWorkingDays(workingDaysNotApplicableValue);
      this.setNextDayByWorkingDays(workingDaysNotApplicableValue);
    });
  }
  @Output() pickersChanged: EventEmitter<IMainPickers> = new EventEmitter();
  @Output() mainTogglerChanged: EventEmitter<boolean> = new EventEmitter();

  togglerTooltip = 'Apply same working hours to all open days';
  mainSchedulerFormGroup: FormGroup;

  workingDaysService = inject(WorkingDaysService);
  destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.initializeMainSchedulerForm();
    this.listenToFormFieldChanges();
  }

  private initializeMainSchedulerForm(): void {
    this.mainSchedulerFormGroup = new FormGroup({
      open: new FormControl(ALL_OPEN_DAYS.open),
      openingHour: new FormControl(ALL_OPEN_DAYS.openingHour),
      closingHour: new FormControl(ALL_OPEN_DAYS.closingHour),
      nextDay: new FormControl(ALL_OPEN_DAYS.nextDay)
    });
  }

  private listenToFormFieldChanges(): void {
    this.listenToToggleChanges();
    this.listenToPickerChanges();
  }

  private listenToToggleChanges(): void {
    this.mainSchedulerFormGroup.get('open').valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(value => {
      this.mainTogglerChanged.next(value);
    });
  }

  private listenToPickerChanges(): void {
    const openingHour = this.mainSchedulerFormGroup.get('openingHour')?.valueChanges;
    const closingHour = this.mainSchedulerFormGroup.get('closingHour')?.valueChanges;

    merge(openingHour, closingHour).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      const mainScheduler: IMainPickers = {
        openingHour: this.mainSchedulerFormGroup.get('openingHour')?.value,
        closingHour: this.mainSchedulerFormGroup.get('closingHour')?.value
      };

      if(mainScheduler?.openingHour && mainScheduler?.closingHour) {
        this.pickersChanged.next(mainScheduler);
        this.setNextDayByPickers();
      }
    });
  }

  private setNextDayByPickers(): void {
    const openingHourCtrl = this.mainSchedulerFormGroup.get('openingHour') as FormControl;
    const closingHourCtrl = this.mainSchedulerFormGroup.get('closingHour') as FormControl;
    const nextDayCtrl = this.mainSchedulerFormGroup.get('nextDay') as FormControl;

    this.workingDaysService.setNextDayByPickers(openingHourCtrl, closingHourCtrl, nextDayCtrl);
  }

  private setMainTogglerByWorkingDays(workingDaysNotApplicable: boolean): void {
    const mainTogglerCtrl = this.mainSchedulerFormGroup?.get('open');

    if (workingDaysNotApplicable) {
      mainTogglerCtrl?.setValue(false);
      mainTogglerCtrl?.disable();
    } else {
      mainTogglerCtrl?.enable();
    }
  }

  private setNextDayByWorkingDays(workingDaysNotApplicable: boolean) {
    const nextDayCtrl = this.mainSchedulerFormGroup?.get('nextDay');

    if (workingDaysNotApplicable) {
      nextDayCtrl?.setValue(false);
    }
  }
}
