import { AfterViewInit, ChangeDetectorRef, Component, DestroyRef, EventEmitter, HostListener, inject, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NgForm, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { PAX_DATA_TYPE_OPTIONS } from 'app/shared/constants/pax-data-type-options.constants';
import { PAX_GRANULARITY_OPTIONS, MAX_MONTHS_RANGE } from 'app/shared/constants/pax-granularity-options.constants';
import { IPaxOverviewSelection } from 'app/shared/models/pax-overview-selection.model';
import { IPaxPeriod } from 'app/shared/models/pax-period.model';
import { PaxPermissionsService } from 'app/core/features/pax/services/pax-permissions.service';
import { FILE_STATUS } from 'app/shared/constants/upload-file-status.constants';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { ICompany } from 'app/shared/models/company.model';
import { IRegion } from 'app/shared/models/region.model'
import { ICountry } from 'app/shared/models/country.model';
import { Calendar, CalendarModule } from 'primeng/calendar';
import { PaxOverviewParamsService } from '../../../../../services/pax-overview-params.service';
import { PaxOverviewService } from '../../../../../services/pax-overview.service';
import { HelperService } from 'app/core/services/helper.service';
import { IPaxData, IPaxTemplateParameter } from 'app/shared/models/pax-configuration-selection.model';
import * as fileSaver from 'file-saver';
import { _isEqual } from 'app/shared/services/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PAX_CAROUSEL_ITEMS } from 'app/shared/constants/pax-carousel-items.constants';
import { MatRadioGroup, MatRadioButton } from '@angular/material/radio';
import { NgSelectComponent, NgHeaderTemplateDirective, NgOptionTemplateDirective, NgMultiLabelTemplateDirective } from '@ng-select/ng-select';
import { MatCheckbox } from '@angular/material/checkbox';
import { PrimeTemplate } from 'primeng/api';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { MatTooltip } from '@angular/material/tooltip';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { MatButton } from '@angular/material/button';
import { PaxWeekNumberFormatPipe } from 'app/shared/pipes/pax-week-format.pipe';
import { PaxLowerYearPipe } from 'app/shared/pipes/pax-lower-year.pipe';
import { PaxCheckPipe } from 'app/shared/pipes/pax-check.pipe';
import { PaxCheckMonthPipe } from 'app/shared/pipes/pax-check-month.pipe';
import { PaxSameWeekNumberPipe } from 'app/shared/pipes/pax-same-week-number.pipe';
import { catchError, concatMap, filter, switchMap, take, tap, throwError, timer } from 'rxjs';

@Component({
    selector: 'jhi-pax-data-upload-validation',
    templateUrl: './pax-data-upload-validation.component.html',
    styleUrls: ['../../../../../pax-management.scss'],
    standalone: true,
    imports: [FormsModule, ReactiveFormsModule, MatRadioGroup, MatRadioButton, NgSelectComponent, NgHeaderTemplateDirective, MatCheckbox, NgOptionTemplateDirective, NgMultiLabelTemplateDirective, CalendarModule, PrimeTemplate, NgClass, NgTemplateOutlet, MatTooltip, FaIconComponent, MatButton, PaxWeekNumberFormatPipe, PaxLowerYearPipe, PaxCheckPipe, PaxCheckMonthPipe, PaxSameWeekNumberPipe]
})
export class PaxDataUploadValidationComponent implements OnInit, AfterViewInit {
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    paxOverviewParamsService = inject(PaxOverviewParamsService);
    paxPermissionsService = inject(PaxPermissionsService);
    private readonly paxOverviewService = inject(PaxOverviewService);
    private readonly helperService = inject(HelperService);
    private readonly cdr = inject(ChangeDetectorRef);

    @ViewChild('fileInput', { static: true }) fileInput;
    @ViewChild('massUpdateForm', { static: true }) massUpdateForm: NgForm;
    @ViewChild('fromCalendar') fromCalendar: Calendar;
    @ViewChild('toCalendar') toCalendar: Calendar;

    private readonly destroyRef = inject(DestroyRef);
    
    @HostListener('window:visibilitychange')
    handleVisibilityChange() {
        if (document.visibilityState === 'hidden') {
            const fromCalendarInput = this.fromCalendar?.inputfieldViewChild?.nativeElement as HTMLInputElement;
            const toCalendarInput = this.toCalendar?.inputfieldViewChild?.nativeElement as HTMLInputElement;
            if (fromCalendarInput) {
                fromCalendarInput.blur();
            }
            if (toCalendarInput) {
                toCalendarInput.blur();
            }
        }
    }
    @Input() showUpload: boolean;
    @Input() formGroup: FormGroup;
    @Input() public data: { configuration: IPaxOverviewSelection; paxDataType: IPaxData; dataGranularity: IPaxData };
    @Output() formUpdated: EventEmitter<FormGroup> = new EventEmitter();
    @Output() fileUpdated: EventEmitter<boolean> = new EventEmitter();

    granularityOptions = PAX_GRANULARITY_OPTIONS;
    FILE_STATUS = FILE_STATUS;
    subregions: IRegion[];
    countries: ICountry[];
    companies: ICompany[];
    paxDataType: IPaxData;
    paxDataTypeOptions = PAX_DATA_TYPE_OPTIONS;
    dateValidation = {
        minStartDate: null,
        maxStartDate: null,
        minEndDate: null,
        maxEndDate: null,
    };

    doneParsing: boolean;
    fileStatus: string;
    fileSummary: any;
    fileId: number;
    atLeastOneSuccessfulFile: boolean;
    allSubregionsAreSelected: boolean;
    allCountriesAreSelected: boolean;
    allCompaniesAreSelected: boolean;
    minimumPaxDate: Date;
    configuration: IPaxOverviewSelection;
    threeMonthsAgo: Date;
    threeMonthsInFuture: Date;
    isContributor: boolean;

    ngOnInit() {
        this.assignvalues();
        this.preselectSubregion();
        this.setMinimumPaxDate();
        this.computeCalendarMinMaxDates();
        this.determineRole();
        this.listenToFormChange();
        this.updateStartDateLimits();
        this.updateEndDateLimits();
        this.checkIfAllSubregionsSelected();
        this.checkIfAllCountriesSelected();
        this.checkIfAllCompaniesSelected();
        this.listenToSelectControlDependencies();
        if (!this.showUpload) {
            this.updateSelectControlsDisabledState();
        }
    }

    private assignvalues(): void {
        this.configuration = this.data.configuration;
        this.subregions = this.data.configuration.subregions;
        this.countries = this.data.configuration.countries;
        this.companies = this.data.configuration.companies;
        this.paxDataType = this.data.paxDataType;
        if (this.showUpload) {
            this.formGroup.disable({ emitEvent: false });
        } else {
            this.formGroup.enable({ emitEvent: false });
            this.updateSelectControlsDisabledState();
        }
    }

    private listenToSelectControlDependencies(): void {
        this.paxFormControl.selectedSubregions.valueChanges
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => this.updateSelectControlsDisabledState());

        this.paxFormControl.selectedCountries.valueChanges
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => this.updateSelectControlsDisabledState());
    }

    private updateSelectControlsDisabledState(): void {
        if (!this.formGroup || this.showUpload) {
            return;
        }

        const subregionsCtrl = this.paxFormControl.selectedSubregions;
        const countriesCtrl = this.paxFormControl.selectedCountries;
        const companiesCtrl = this.paxFormControl.selectedCompanies;

        if (this.hasOnlyOneSubregion()) {
            subregionsCtrl.disable({ emitEvent: false });
        } else {
            subregionsCtrl.enable({ emitEvent: false });
        }

        const hasSubregions = !!subregionsCtrl.value?.length;
        if (!hasSubregions) {
            countriesCtrl.disable({ emitEvent: false });
            companiesCtrl.disable({ emitEvent: false });
            return;
        }

        countriesCtrl.enable({ emitEvent: false });

        if (countriesCtrl.value?.length) {
            companiesCtrl.enable({ emitEvent: false });
        } else {
            companiesCtrl.disable({ emitEvent: false });
        }
    }

    private listenToFormChange(): void {
        this.formGroup.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
            this.formUpdated.emit(this.formGroup);
        });
        this.formGroup?.get('startDate')?.valueChanges?.pipe(takeUntilDestroyed(this.destroyRef))?.subscribe(() => {
            this.updateEndDateLimits();
        });

        this.formGroup?.get('endDate')?.valueChanges?.pipe(takeUntilDestroyed(this.destroyRef))?.subscribe(() => {
            this.updateStartDateLimits();
        });
    }

    get paxFormControl() {
        return this.formGroup.controls;
    }

    ngAfterViewInit() {
        const fromCalendarInput = this.fromCalendar?.inputfieldViewChild?.nativeElement as HTMLInputElement;
        const toCalendarInput = this.toCalendar?.inputfieldViewChild?.nativeElement as HTMLInputElement;
        fromCalendarInput.addEventListener('focus', (event: FocusEvent) => {
            if (document?.visibilityState === 'visible') {
                event.preventDefault();
                fromCalendarInput.blur();
            }
        });
        toCalendarInput.addEventListener('focus', (event: FocusEvent) => {
            if (document?.visibilityState === 'visible') {
                event.preventDefault();
                toCalendarInput.blur();
            }
        });
    }

    private preselectSubregion(): void {
        if (this.hasOnlyOneSubregion()) {
            this.paxFormControl.selectedSubregions.setValue(this.subregions);
            this.preselectCountries();
            this.updateSelectControlsDisabledState();
        }
    }

    private preselectCountries(): void {
        if (this.hasOnlyOneCountry()) {
            this.paxFormControl.selectedCountries.setValue(this.countries);
            this.preselectCompanies();
            this.updateSelectControlsDisabledState();
        }
    }

    private preselectCompanies(): void {
        if (this.hasOnlyOneCompany()) {
            this.paxFormControl.selectedCompanies.setValue(this.companies);
            this.updateSelectControlsDisabledState();
        }
    }

    setMinimumPaxDate(): void {
        this.minimumPaxDate = this.paxOverviewParamsService.minimumPaxDate;
    }

    computeCalendarMinMaxDates(): void {
        this.compute3MonthsAgoDate();
        this.compute3MonthsInFutureDate();
    }

    private compute3MonthsInFutureDate(): void {
        this.threeMonthsInFuture = new Date();
        this.threeMonthsInFuture.setMonth(this.threeMonthsInFuture.getMonth() + 3);
        this.threeMonthsInFuture.setHours(0, 0, 0, 0);
    }

    private compute3MonthsAgoDate(): void {
        this.threeMonthsAgo = new Date();
        this.threeMonthsAgo.setDate(1);
        this.threeMonthsAgo.setMonth(this.threeMonthsAgo.getMonth() - 3);
        this.threeMonthsAgo.setHours(0, 0, 0, 0);
    }

    determineRole(): void {
        const mostPermissiveRole = this.paxPermissionsService.getMostPermissiveRoleAvailable();
        this.isContributor = [USER_ROLE_TYPES.PAX_CONTRIBUTOR].includes(mostPermissiveRole.value);
    }

    getParams(): IPaxTemplateParameter {
        const period: IPaxPeriod = { startDate: this.paxFormControl.startDate.value, endDate: this.paxFormControl.endDate.value };
        const granularity: IPaxData = this.paxFormControl.granularity.value;
        return {
            subregionIds: this.paxFormControl.selectedSubregions.value.map(subregion => subregion.id),
            countryIds: this.paxFormControl.selectedCountries.value.map(country => country.id),
            companyIds: this.paxFormControl.selectedCompanies.value.map(comp => comp.id),
            period: this.paxOverviewParamsService.getPeriodParam(period, granularity),
            isTerminalShop: this.paxOverviewParamsService.getIsPaxByTerminalParam(this.paxDataType),
            isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(granularity)
        };
    }

    onDateSelection(): void {
        this.helperService.detectChanges(this.cdr);
    }

    hasOnlyOneSubregion(): boolean {
        return this.subregions?.length === 1;
    }

    hasOnlyOneCountry(): boolean {
        return this.countries?.length === 1;
    }

    hasOnlyOneCompany(): boolean {
        return this.companies?.length === 1;
    }

    onSubregionChange(): void {
        this.allSubregionsAreSelected = _isEqual(this.paxFormControl.selectedSubregions.value, this.subregions);
    }

    onCountryChange(): void {
        this.allCountriesAreSelected = _isEqual(this.paxFormControl.selectedCountries.value, this.countries);
    }

    onCompanyChange(): void {
        this.allCompaniesAreSelected = _isEqual(this.paxFormControl.selectedCompanies.value, this.companies);
    }

    clearSelectedCountries(): void {
        this.paxFormControl.selectedCountries.setValue([]);
        this.clearSelectedCompanies();
        this.updateSelectControlsDisabledState();
    }

    clearSelectedCompanies(): void {
        this.allCompaniesAreSelected = false;
        this.paxFormControl.selectedCompanies.setValue([]);
        this.updateSelectControlsDisabledState();
    }

    updateCountriesPossibleOptions(): void {
        const selectedSubregionIds = new Set(
            this.paxFormControl.selectedSubregions.value.map(subregion => subregion.id)
        );
        this.countries = this.configuration.countries.filter((country: ICountry) =>
            country.subregionIds.some(subregionId => selectedSubregionIds.has(subregionId))
        );
    }

    updateCompaniesPossibleOptions(): void {
        const selectedCountriesIds = new Set(
            this.paxFormControl.selectedCountries.value.map(country => country.id)
        );

        const selectedSubregionIds = new Set(
            this.paxFormControl.selectedSubregions.value.map(subregion => subregion.id)
        );
        this.companies = this.configuration.companies.filter(
            company =>
                selectedCountriesIds.has(company.countryId) &&
                selectedSubregionIds.has(company.subregionId)
        );
    }

    selectDeselectAllSubregions(): void {
        if (this.allSubregionsAreSelected) {
            this.allSubregionsAreSelected = false;
            this.clearSelectedCountries();
            this.paxFormControl.selectedSubregions.setValue([]);
        } else {
            this.allSubregionsAreSelected = true;
            this.paxFormControl.selectedSubregions.setValue(this.subregions);
        }
    }

    selectDeselectAllCountries(): void {
        if (this.allCountriesAreSelected) {
            this.allCountriesAreSelected = false;
            this.clearSelectedCompanies();
            this.paxFormControl.selectedCountries.setValue([]);
        } else {
            this.allCountriesAreSelected = true;
            this.paxFormControl.selectedCountries.setValue(this.countries);
        }
    }

    selectDeselectAllCompanies(): void {
        if (this.allCompaniesAreSelected) {
            this.allCompaniesAreSelected = false;
            this.paxFormControl.selectedCompanies.setValue([]);
        } else {
            this.allCompaniesAreSelected = true;
            this.paxFormControl.selectedCompanies.setValue(this.companies);
        }
    }

    checkIfAllSubregionsSelected(): void {
        this.allCountriesAreSelected = false;
        this.allCompaniesAreSelected = false;

        this.allSubregionsAreSelected = this.subregions?.length === this.paxFormControl?.selectedSubregions?.value?.length;
    }

    checkIfAllCountriesSelected(): void {
        this.allCompaniesAreSelected = false;

        this.allCountriesAreSelected = this.countries?.length === this.paxFormControl?.selectedCountries?.value?.length;
    }

    checkIfAllCompaniesSelected(): void {
        this.allCompaniesAreSelected = this.companies?.length === this.paxFormControl?.selectedCompanies?.value?.length;
    }

    compareObjects(o1: any, o2: any): boolean {
        if (typeof o1 === 'string' && typeof o2 === 'string') {
            return o1 === o2;
        } else if (o1?.id && o2?.id) {
            return o1.id === o2.id;
        } else if (o1?.code && o2?.code) {
            return o1.code === o2.code;
        } else {
            return o1 && o2;
        }
    }

    private addMonths(date: Date): Date {
        const d = new Date(date);
        d.setMonth(d.getMonth() + MAX_MONTHS_RANGE);
        d.setHours(0, 0, 0, 0);
        return d;
    }

    private subtractMonths(date: Date): Date {
        const d = new Date(date);
        d.setMonth(d.getMonth() - MAX_MONTHS_RANGE);
        d.setHours(0, 0, 0, 0);
        return d;
    }

    updateStartDateLimits(): void {
        const endDate = this.paxFormControl?.endDate?.value;
        if (this.isContributor) {
            this.dateValidation.minStartDate = this.threeMonthsAgo;
            const dates = [this.threeMonthsInFuture];
            if (endDate) {
                dates.push(endDate);
            }
            this.dateValidation.maxStartDate = new Date(
                Math.min(...dates.map(d => d.getTime()))
            );
        } else {
            this.dateValidation.minStartDate = endDate ? this.subtractMonths(endDate) : this.minimumPaxDate;
            this.dateValidation.maxStartDate = endDate || null;
        }
    }

    updateEndDateLimits(): void {
        const startDate = this.paxFormControl?.startDate?.value;
        if (this.isContributor) {
            const dates = [this.threeMonthsAgo];
            if (startDate) {
                dates.push(startDate);
            }
            this.dateValidation.minEndDate = new Date(
                Math.max(...dates.map(d => d.getTime()))
            );
            this.dateValidation.maxEndDate = this.threeMonthsInFuture;
        } else {
            this.dateValidation.minEndDate = startDate || null;
            this.dateValidation.maxEndDate = startDate ? this.addMonths(startDate) : null;
        }
    }

    isLowestYear(calendar: Calendar): boolean {
        return this.paxOverviewParamsService.isLowestYear(calendar);
    }

    getWeekNumberFormat(date: Date): string {
        return this.paxOverviewParamsService.getWeekNumberFormat(date);
    }

    hasTheSameWeekNumber(calendarDate: any, periodDate: Date): boolean {
        return this.paxOverviewParamsService.hasTheSameWeekNumber(calendarDate, periodDate);
    }

    downloadTemplate(): void {
        const params = this.getParams();

        this.parsingInProgressService.openParsingInProgressDialog(PAX_CAROUSEL_ITEMS);

        this.paxOverviewService.downloadTemplate(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            const blob = new Blob([resp.body], { type: 'octet/stream' });
            const filename = resp.headers.get('filename');
            const downloadFile = fileSaver.saveAs(blob, filename);
            window.open(downloadFile, '_self');
            this.parsingInProgressService.closeParsingInProgressDialog();
        });
    }

    private resetParsingState(fileId: number): void {
        this.fileId = fileId;
        this.doneParsing = false;
        this.fileSummary = null;
    }

    private closeParsingDialogOnError<T>() {
        return catchError((err) => {
            this.parsingInProgressService.closeParsingInProgressDialog();
            return throwError(() => err);
        });
    }

    private pollFileStatus$(fileId: number) {
        return timer(0, 1000).pipe(
            switchMap(() => this.paxOverviewService.getFileStatus(fileId).pipe(this.closeParsingDialogOnError())),
            filter((res: any) => res?.uploadFile?.fileStatus?.name !== 'New'),
            take(1)
        );
    }

    uploadTemplate(event: Event, fileInput: HTMLInputElement): void {
        const inputElement = event.target as HTMLInputElement;
        const file = inputElement?.files?.length ? inputElement.files[0] : null;

        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                const params = this.getParams();
                const body = {
                    content: reader.result.toString().split(',')[1],
                    contentType: file?.type,
                    fileName: file?.name
                };

                this.paxOverviewService
                    .uploadTemplate(params, body)
                    .pipe(
                        concatMap(resp => {
                            this.resetParsingState(resp.body);
                            this.parsingInProgressService.openParsingInProgressDialog(PAX_CAROUSEL_ITEMS);
                            return this.paxOverviewService.processUploadedFile(this.fileId).pipe(this.closeParsingDialogOnError());
                        }),
                        concatMap(() => this.pollFileStatus$(this.fileId)),
                        tap((res) => {
                            this.fileSummary = res ?? null;
                        }),
                        takeUntilDestroyed(this.destroyRef)
                    )
                    .subscribe({
                        next: (res) => {
                            if (!res?.uploadFile) {
                                this.fileSummary = null;
                                this.doneParsing = true;
                                this.parsingInProgressService.closeParsingInProgressDialog();
                                return;
                            }

                            this.parsingInProgressService.closeParsingInProgressDialog();
                            this.doneParsing = true;
                            this.fileStatus = res.uploadFile.fileStatus.name;

                            if ([FILE_STATUS.SUCCESS, FILE_STATUS.PARTIAL].includes(this.fileStatus)) {
                                this.atLeastOneSuccessfulFile = true;
                                this.fileUpdated.emit(this.atLeastOneSuccessfulFile);
                            }
                        },
                        error: () => {
                            this.doneParsing = true;
                            this.fileSummary = null;
                            this.fileStatus = FILE_STATUS.ERROR;
                            this.parsingInProgressService.closeParsingInProgressDialog();
                        }
                    });

                fileInput.value = fileInput?.value ? '' : fileInput?.value;
            };
        }
    }

    processUploadedFile(): void {
        this.paxOverviewService
            .processUploadedFile(this.fileId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: () => {
                    this.getUploadedFileStatus();
                },
                error: () => {
                    this.doneParsing = true;
                    this.fileSummary = null;
                    this.fileStatus = FILE_STATUS.FAILED;
                    this.parsingInProgressService.closeParsingInProgressDialog();
                }
            });
    }

    downloadErrorsFile(): void {
        this.paxOverviewService.downloadErrorsFile(this.fileId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            const blob = new Blob([resp.body], { type: 'octet/stream' });
            const filename = resp.headers.get('filename');
            const downloadFile = fileSaver.saveAs(blob, filename);
            window.open(downloadFile, '_self');
        });
    }

    getUploadedFileStatus(): void {
        this.pollFileStatus$(this.fileId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (res) => {
                    if (res?.uploadFile) {
                        this.fileSummary = res;
                        this.parsingInProgressService.closeParsingInProgressDialog();
                        this.doneParsing = true;
                        this.fileStatus = this.fileSummary.uploadFile.fileStatus.name;
                        if ([FILE_STATUS.SUCCESS, FILE_STATUS.PARTIAL].includes(this.fileStatus)) {
                            this.atLeastOneSuccessfulFile = true;
                            this.fileUpdated.emit(this.atLeastOneSuccessfulFile);
                        }
                    } else {
                        this.fileSummary = null;
                        this.parsingInProgressService.closeParsingInProgressDialog();
                    }
                },
                error: () => {
                    this.doneParsing = true;
                    this.fileSummary = null;
                    this.fileStatus = FILE_STATUS.ERROR;
                    this.parsingInProgressService.closeParsingInProgressDialog();
                }
            });
    }
}
