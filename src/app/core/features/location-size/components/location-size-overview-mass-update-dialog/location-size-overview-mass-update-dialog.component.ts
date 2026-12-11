import { DatePipe, NgClass } from '@angular/common';
import { AfterContentChecked, ChangeDetectorRef, Component, DestroyRef, inject, Input, OnInit, ViewChild } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

import { CdkScrollable } from '@angular/cdk/scrolling';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatAutocomplete, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { MatButton, MatIconButton } from '@angular/material/button';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE, MatOption } from '@angular/material/core';
import { MatDatepicker, MatDatepickerInput, MatDatepickerToggle } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialog, MatDialogActions, MatDialogContent, MatDialogRef, MatDialogTitle } from '@angular/material/dialog';
import { MatError, MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatTooltip } from '@angular/material/tooltip';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { DayjsDateAdapter, MAT_DAYJS_DATE_ADAPTER_OPTIONS } from 'app/core/components/dayjs-date-adapter/dayjs-date-adapter';
import { LocationManagementTrackByService } from 'app/core/features/location-management/services/location-management-track-by.service';
import { LocationSizeDataMappingService } from 'app/core/features/location-size/services/location-size-data-mapping.service';
import { LocationSizeOverviewDataService } from 'app/core/features/location-size/services/location-size-overview-data.service';
import { LocationSizeOverviewMassUpdateDialogService } from 'app/core/features/location-size/services/location-size-overview-mass-update-dialog.service';
import { AlertService } from 'app/core/services/alert.service';
import { HelperService } from 'app/core/services/helper.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { MONTH_YEAR_FORMAT } from 'app/shared/constants/datepicker-formats.constants';
import { LOCATION_SIZE_CAROUSEL_ITEMS } from 'app/shared/constants/location-size-carousel-items.constants';
import { DROPDOWN_LIST_SIZE } from 'app/shared/constants/pagination.constants';
import { FILE_STATUS } from 'app/shared/constants/upload-file-status.constants';
import { PreventUnwantedKeysDirective } from 'app/shared/directives/prevent-unwanted-keys.directive';
import { CompanySummary } from 'app/shared/models/company.model';
import { IRegion } from 'app/shared/models/region.model';
import { moment } from 'app/shared/services/moment-util';
import * as fileSaver from 'file-saver';
import { getFirstDayOfMonth } from 'ngx-bootstrap/chronos';
import { JhiAlertComponent } from '../../../../components/alert/alert.component';
import { PartialSubmittedSectionComponent } from './partial-submitted-section/partial-submitted-section.component';


@Component({
    selector: 'jhi-location-size-overview-mass-update-dialog',
    templateUrl: './location-size-overview-mass-update-dialog.component.html',
    styleUrls: ['./../../location-size.scss'],
    providers: [
        {
            provide: DateAdapter,
            useClass: DayjsDateAdapter,
            deps: [MAT_DATE_LOCALE, MAT_DAYJS_DATE_ADAPTER_OPTIONS]
        },
        { provide: MAT_DATE_FORMATS, useValue: MONTH_YEAR_FORMAT }
    ],
    standalone: true,
    imports: [MatDialogTitle, CdkScrollable, MatDialogContent, JhiAlertComponent, FormsModule, MatFormField, MatLabel, MatInput, MatAutocompleteTrigger, MatAutocomplete, MatOption, MatError, MatIconButton, MatSuffix, MatIcon, MatTooltip, MatDatepickerInput, MatDatepickerToggle, MatDatepicker, PartialSubmittedSectionComponent, MatDialogActions, MatButton, FaIconComponent, NgClass]
})
export class LocationSizeOverviewMassUpdateDialogComponent implements OnInit, AfterContentChecked {
    private readonly locationSizeOverviewMassUpdateDialogService = inject(LocationSizeOverviewMassUpdateDialogService);
    locationSizeOverviewDataService = inject(LocationSizeOverviewDataService);
    locationManagementTrackByService = inject(LocationManagementTrackByService);
    private readonly dialogRef = inject<MatDialogRef<LocationSizeOverviewMassUpdateDialogComponent>>(MatDialogRef);
    data = inject(MAT_DIALOG_DATA);
    private readonly parsingInProgressService = inject(ParsingInProgressService);
    private readonly locationSizeDataMappingService = inject(LocationSizeDataMappingService);
    private readonly alertService = inject(AlertService);
    private readonly helperService = inject(HelperService);
    private readonly cdr = inject(ChangeDetectorRef);
    private readonly datePipe = inject(DatePipe);
    dialog = inject(MatDialog);

    @ViewChild('massUpdateForm', {static: true}) massUpdateForm: NgForm;
    @ViewChild('fileInput') fileInput: Input;

    private readonly destroyRef = inject(DestroyRef);

    FILE_STATUS = FILE_STATUS;
    LOCATION_SIZE_CAROUSEL_ITEMS = LOCATION_SIZE_CAROUSEL_ITEMS;

    subregions: IRegion[] = [];
    visibleSubregions: IRegion[] = [];
    companies: CompanySummary[];
    visibleCompanies: CompanySummary[];
    selectedSubregion: IRegion;
    selectedCompany: CompanySummary;
    selectedPeriod: Date;
    currentPeriod: Date;
    oneYearInAdvance: Date;
    fileId: number;
    doneParsing: boolean;
    fileStatus: string;
    fileSummary: any;
    atLeastOneSuccessfulFile: boolean;
    unitOfMeasure: string;

    ngOnInit() {
        const today = new Date();
        this.currentPeriod = getFirstDayOfMonth(new Date());
        this.oneYearInAdvance = getFirstDayOfMonth(new Date(today.getFullYear() + 1, today.getMonth() + 1));
        this.getSubregions();
        this.unitOfMeasure = this.data.unitOfMeasure;
    }

    ngAfterContentChecked(): void {
        this.helperService.detectChanges(this.cdr);
    }

    getSubregions(): void {
        this.locationSizeOverviewMassUpdateDialogService.getSubregions().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.subregions = this.helperService.addLabelToElements(resp.body, ['code', 'name'], 'shortName');
            if (this.hasOnlyOneSubregion()) {
                this.selectedSubregion = this.subregions[0];
                this.getCompaniesBySubregion();
            }
        });
    }

    getCompaniesBySubregion(): void {
        const params = {
            subregionId: this.selectedSubregion.id
        };
        this.selectedCompany = null;
        this.locationSizeOverviewMassUpdateDialogService.getCompanies(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.companies = this.helperService.addLabelAndSortByCode(resp, ['code', 'name']);
            if (this.hasOnlyOneCompany()) {
                this.selectedCompany = this.companies[0];
            }
        });
    }

    hasOnlyOneSubregion(): boolean {
        return !!this.subregions && this.subregions.length === 1;
    }

    hasOnlyOneCompany(): boolean {
        return !!this.companies && this.companies.length === 1;
    }

    updateModel(eventValue: Date, datepicker: MatDatepicker<Date>) {
        this.selectedPeriod = eventValue;
        datepicker.close();
    }

    isFormValid(): boolean {
        return this.massUpdateForm.valid;
    }

    downloadTemplate(): void {
        const params = {
            effectiveDate: this.getEffectiveDate(),
            subregionId: this.selectedSubregion.id,
            companyId: this.selectedCompany.id,
            uom: this.unitOfMeasure
        };

        this.parsingInProgressService.openParsingInProgressDialog(LOCATION_SIZE_CAROUSEL_ITEMS);
        this.locationSizeOverviewMassUpdateDialogService.downloadTemplate(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(
            {
                next: (resp) => {
                    const blob = new Blob([resp.body], { type: 'octet/stream' });
                    const filename = resp.headers.get('filename');
                    fileSaver.saveAs(blob, filename);
                    this.parsingInProgressService.closeParsingInProgressDialog();
                },
                error: () => {
                    this.onError();
                    this.parsingInProgressService.closeParsingInProgressDialog();
                }
            }
        );
    }

    onError() {
        this.alertService.error('Failed to download template.');
    }

    uploadTemplate(event: any): void {
        const file = event.target.files[0];

        const reader = new FileReader();
        reader.readAsDataURL(file);

        reader.onload = () => {
            const params = {
                subregionId: this.selectedSubregion.id,
                companyId: this.selectedCompany.id,
                effectiveDate: this.getEffectiveDate(),
                uom: this.unitOfMeasure
            };

            const body = {
                content: typeof reader?.result === 'string' ? reader.result.toString().split(',')[1] : '',
                contentType: file.type,
                fileName: file.name
            };

            this.locationSizeOverviewMassUpdateDialogService.uploadTemplate(params, body).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
                this.fileId = resp.body;
                this.doneParsing = false;
                this.fileSummary = null;
                this.processUploadedFile();
                this.parsingInProgressService.openParsingInProgressDialog(LOCATION_SIZE_CAROUSEL_ITEMS);
            });
        };
    }

    private getEffectiveDate() {
        return this.datePipe.transform(this.locationSizeDataMappingService.getLastDayOfCurrentMonth(moment(this.selectedPeriod).toDate()), 'dd/MM/yyyy');
    }

    processUploadedFile(): void {
        this.locationSizeOverviewMassUpdateDialogService.processUploadedFile(this.fileId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
            this.getUploadedFileStatus();
        });
    }

    getUploadedFileStatus(): void {
        this.locationSizeOverviewMassUpdateDialogService.getFileStatus(this.fileId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe((res: any) => {
            if (res.uploadFile) {
                this.fileSummary = res;
                if (this.fileSummary.uploadFile.fileStatus.name === 'New') {
                    setTimeout(() => {
                        this.getUploadedFileStatus();
                    }, 10000);
                } else {
                    this.doneParsing = true;
                    this.parsingInProgressService.closeParsingInProgressDialog();
                    this.fileStatus = this.fileSummary.uploadFile.fileStatus.name;
                    this.fileInput['nativeElement'].value = null;
                    if ([FILE_STATUS.SUCCESS, FILE_STATUS.PARTIAL].includes(this.fileStatus)) {
                        this.atLeastOneSuccessfulFile = true;
                    }
                }
            } else {
                this.fileSummary = null;
                this.parsingInProgressService.closeParsingInProgressDialog();
            }
        });
    }

    refreshTableRows(): void {
        this.locationSizeOverviewDataService.setTableRowsRefresh();
    }

    refreshKpis(): void {
        this.locationSizeOverviewDataService.setKpisRefresh();
    }

    onCompaniesSearch(event: any): void {
        const unwantedKeysDirective = new PreventUnwantedKeysDirective();
        if (!!event.key && unwantedKeysDirective.unwantedKeys.includes(event.key.toLowerCase())) {
            return;
        }

        const autocompleteListSize = DROPDOWN_LIST_SIZE;
        const query = event.target.value;

        this.visibleCompanies = this.companies
            ?.filter(option => option.label.toLowerCase().includes(query.toLowerCase()))
            ?.slice(0, autocompleteListSize);
    }

    onSubregionsSearch(event: any): void {
        const unwantedKeysDirective = new PreventUnwantedKeysDirective();
        if (!!event.key && unwantedKeysDirective.unwantedKeys.includes(event.key.toLowerCase())) {
            return;
        }

        const autocompleteListSize = DROPDOWN_LIST_SIZE;
        const query = event.target.value;

        this.visibleSubregions = this.subregions
            ?.filter(option => option.label.toLowerCase().includes(query.toLowerCase()))
            ?.slice(0, autocompleteListSize);
    }

    onCompaniesBlur(): void {
        if (typeof this.selectedCompany === 'string') {
            delete this.selectedCompany;
        }
    }

    onSubregionsBlur(): void {
        if (typeof this.selectedSubregion === 'string') {
            delete this.selectedSubregion;
        }
    }

    searchDisplayFn(option: any): string | undefined {
        return option ? (option['label'] ?? option['description']) ?? option['name'] : undefined;
    }

    close(): void {
        if (this.atLeastOneSuccessfulFile) {
            this.refreshTableRows();
            this.refreshKpis();
        }
        this.dialogRef.close();
    }
}
