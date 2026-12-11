import { DatePipe } from '@angular/common';
import { AfterViewChecked, AfterViewInit, ChangeDetectorRef, Component, DestroyRef, HostListener, inject, OnInit, ViewChild } from '@angular/core';
import { MatDatepicker } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogTitle, MatDialogContent, MatDialogClose, MatDialogActions } from '@angular/material/dialog';
import { PAX_AGGREGATION_OPTIONS } from 'app/shared/constants/pax-aggregation-options.constants';
import { IPaxConfigurationSelection } from 'app/shared/models/pax-configuration-selection.model';
import { PaxPermissionsService } from 'app/core/features/pax/services/pax-permissions.service';
import { IRuleAggregation } from 'app/shared/models/rule-aggregation.model';
import { IVersion } from 'app/shared/models/version.model';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { HelperService } from 'app/core/services/helper.service';
import { AlertService } from 'app/core/services/alert.service';
import { Calendar, CalendarModule } from 'primeng/calendar';
import { PaxConfigurationService } from '../../../../services/pax-configuration.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HISTORICAL_AGGREGATION_MESSAGE } from 'app/shared/constants/pax-configuration-save-rule-dialog.constants';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { FormsModule } from '@angular/forms';
import { MatCheckbox } from '@angular/material/checkbox';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { PaxLowerYearPipe } from 'app/shared/pipes/pax-lower-year.pipe';
@Component({
    selector: 'jhi-save-rule-dialog',
    templateUrl: './pax-configuration-save-rule-dialog.component.html',
    styleUrls: ['../../../../pax-management.scss'],
    standalone: true,
    imports: [MatDialogTitle, CdkScrollable, MatDialogContent, CalendarModule, FormsModule, MatCheckbox, FaIconComponent, MatButton, MatDialogClose, MatTooltip, MatDialogActions, PaxLowerYearPipe]
})
export class PaxConfigurationSaveRuleDialogComponent implements OnInit, AfterViewChecked, AfterViewInit {
    private readonly dialogRef = inject<MatDialogRef<PaxConfigurationSaveRuleDialogComponent>>(MatDialogRef);
    data = inject(MAT_DIALOG_DATA);
    paxPermissionService = inject(PaxPermissionsService);
    paxConfigService = inject(PaxConfigurationService);
    datePipe = inject(DatePipe);
    private readonly helperService = inject(HelperService);
    private readonly alertService = inject(AlertService);
    private readonly cdr = inject(ChangeDetectorRef);

    @ViewChild('startCalendar') startCalendar: Calendar;
    @HostListener('window:visibilitychange')
    private readonly destroyRef = inject(DestroyRef);
    
    handleVisibilityChange() {
        if (document.visibilityState === 'hidden') {
            const startCalendarInput = this.startCalendar?.inputfieldViewChild?.nativeElement as HTMLInputElement;
            if (startCalendarInput) {
                startCalendarInput.blur();
            }
        }
    }

    HISTORICAL_AGGREGATION_MESSAGE = HISTORICAL_AGGREGATION_MESSAGE;
    incrementedVersionNumber: number;
    currentVersionNumber: number;
    displayedVersionNumber: number;
    configuration: IPaxConfigurationSelection;
    startDate: Date;
    historicalAggregation: boolean;
    changedAggregations: IRuleAggregation[];
    granularity: string;
    aggregation: string;
    version: IVersion;
    previousVersion: IVersion;
    isNewRule: boolean;
    minDate: Date;
    isSaving = false;

    constructor() {
        this.changedAggregations = this.data.changedAggregations;
        this.configuration = this.data.configuration;
        this.granularity = this.data.granularity;
        this.aggregation = this.data.aggregation;
        this.version = this.data.version;
        this.previousVersion = this.data.previousVersion;
        this.isNewRule = this.data.isNewRule;
    }

    ngOnInit() {
        this.minDate = this.getMinDate();
        this.computeVersionNumber();
    }

    ngAfterViewChecked(): void {
        this.helperService.detectChanges(this.cdr);
    }

    ngAfterViewInit() {
        const startCalendarInput = this.startCalendar?.inputfieldViewChild?.nativeElement as HTMLInputElement;
        startCalendarInput.addEventListener('focus', (event: FocusEvent) => {
            if (document?.visibilityState === 'visible') {
                event.preventDefault();
                startCalendarInput.blur();
            }
        });
    }

    computeVersionNumber(): void {
        let verNumber;
        if (this.isNewRule) {
            verNumber = 0;
        } else {
            verNumber = this.version.name.split('_v').pop();
        }
        this.currentVersionNumber = Number(verNumber);
        this.incrementedVersionNumber = Number(verNumber) + 1;
    }

    updateModel(eventValue: Date, datepicker: MatDatepicker<Date>) {
        this.startDate = eventValue;
        datepicker.close();
    }

    getNewName(): string {
        if (this.isNewRule) {
            return this.createNewRuleName();
        } else {
            const lastIndex = this.version.name.lastIndexOf(this.currentVersionNumber.toString());
            const newName = this.version.name.slice(0, lastIndex).concat(this.incrementedVersionNumber.toString());
            return newName;
        }
    }

    createNewRuleName(): string {
        if (this.configuration.operation) {
            return `${this.configuration.operation.name}_v${this.incrementedVersionNumber}`;
        }
        if (this.configuration.company) {
            return `${this.configuration.company.name}_v${this.incrementedVersionNumber}`;
        }
        if (this.configuration.country) {
            return `${this.configuration.country.name}_v${this.incrementedVersionNumber}`;
        }
    }

    getMinDate(): Date {
        if (this.isNewRule) {
            return;
        }

        const mostPermissiveRoleAvailable = this.paxPermissionService.getMostPermissiveRoleAvailable();
        if (mostPermissiveRoleAvailable?.value === USER_ROLE_TYPES.PAX_SUPERVISOR) {
            if (this.previousVersion) {
                return this.getMinDateByPreviousVersion();
            } else {
                return this.getMinDateByActualVersion();
            }
        } else {
            const date = new Date(this.version.startDate);
            return new Date(date.getFullYear(), date.getMonth() + 1, 1);
        }
    }

    private getMinDateByActualVersion(): Date {
        const date = new Date(this.version.startDate);
        return date;
    }

    private getMinDateByPreviousVersion(): Date {
        const date = new Date(this.previousVersion.startDate);
        return new Date(date.getFullYear(), date.getMonth() + 1, 1);
    }

    onSelectionChange(): void {
        const mostPermissiveRoleAvailable = this.paxPermissionService.getMostPermissiveRoleAvailable();

        if (new Date(this.startDate) <= new Date(this.version.startDate)) {
            this.historicalAggregation = true;
            this.displayedVersionNumber = this.currentVersionNumber;
        } else if (mostPermissiveRoleAvailable?.value === USER_ROLE_TYPES.PAX_SUPERVISOR) {
            this.historicalAggregation = false;
            this.displayedVersionNumber = this.incrementedVersionNumber;
        } else {
            this.displayedVersionNumber = this.incrementedVersionNumber;
        }
        this.helperService.detectChanges(this.cdr);
    }

    save(): void {
        if (this.isSaving) {
            return;
        }
        this.isSaving = true;

        const paxRule = {
            ...(this.isNewRule ? {} : { oldId: this.version.id }),
            name: this.getNewName(),
            startDate: this.datePipe.transform(this.startDate, 'yyyy-MM-dd'),
            ...(this.granularity ? { dataGranularity: this.granularity } : {}),
            ...(this.aggregation ? { aggregationLevel: PAX_AGGREGATION_OPTIONS.find(option => option.value === 'STORE').value } : {}),
            ...(this.changedAggregations ? { changedAggregations: this.changedAggregations } : {}),
            subregionId: this.configuration.subregion.id,
            countryId: this.configuration.country.id,
            ...(this.configuration.company ? { companyId: this.configuration.company.id } : {}),
            ...(this.configuration.operation ? { operationId: this.configuration.operation.id } : {}),
            historicalAggregation: this.historicalAggregation
        };

        this.paxConfigService.saveVersion(paxRule).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: () => this.dialogRef.close(true),
            error: () => {
                this.alertService.error('An error occurred while saving the pax configuration version.');
                this.isSaving = false;
                this.helperService.detectChanges(this.cdr);
            }
        });
    }

    isLowestYear(calendar: Calendar): boolean {
        const minDate = this.getMinDate();
        if (minDate) {
            return !!calendar && calendar.currentYear === minDate.getFullYear();
        }
        return false;
    }
}
