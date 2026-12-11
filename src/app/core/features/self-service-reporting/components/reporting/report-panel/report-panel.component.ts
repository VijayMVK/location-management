import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, EventEmitter, inject, Input, Output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { Router } from '@angular/router';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { SelfServiceReportingService } from 'app/core/services';
import { AlertService } from 'app/core/services/alert.service';
import { IReportingRow } from 'app/core/features/self-service-reporting/models/reporting-table-row.model';
import { delay, Subject, tap } from 'rxjs';
import {
    REPORT_DOWNLOAD_ERROR_MESSAGE,
    REPORT_DOWNLOAD_SUCCESS_MESSAGE
} from 'src/app/shared/constants/location-management-messages.constants';
import { IReportConfiguration } from 'src/app/core/features/self-service-reporting/models/report-configuration.model';
import { JhiAlertComponent } from '../../../../../components/alert/alert.component';
import { ReportingService } from '../../../services/reporting.service';
import { ReportConfigurationComponent } from './report-configuration/report-configuration.component';
import { ALERT_TIMEOUT } from 'app/core/components/alert/alert-config';

@Component({
    selector: 'jhi-report-panel',
    templateUrl: './report-panel.component.html',
    styleUrls: ['../../../self-service-reporting.scss'],
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [JhiAlertComponent, MatIcon, NgClass, ReportConfigurationComponent, MatButton, FaIconComponent]
})

export class ReportPanelComponent {
    @Input() panelData: IReportingRow;
    @Output() closed = new EventEmitter<boolean>();
    
    isFormValid = signal<boolean>(false);
    disableDownload = signal<boolean>(false);
    private reportConfiguration: IReportConfiguration = <IReportConfiguration>{};
    
    private readonly jhiAlertService = inject(AlertService);
    private readonly router = inject(Router);
    private readonly reportingService = inject(ReportingService);
    private readonly selfServiceReportingService = inject(SelfServiceReportingService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly changeDetectorRef = inject(ChangeDetectorRef);

    private readonly redirectToDownloadableReports$ = new Subject<void>();

    constructor() {
        this.redirectToDownloadableReports$
            .pipe(
                tap(() => {
                    this.jhiAlertService.success(REPORT_DOWNLOAD_SUCCESS_MESSAGE, null, null, 'report-download-success');
                    this.changeDetectorRef.markForCheck();
                }),
                delay(ALERT_TIMEOUT),
                takeUntilDestroyed(),
            )
            .subscribe(() => this.router.navigate(['/self-service/downloadable-reports']));
    }

    updateConfiguration($event: { configuration: IReportConfiguration; isValid: boolean }): void {
        if ($event) {
            this.reportConfiguration = $event.configuration;
            this.isFormValid.set($event.isValid);
        } else {
            this.reportConfiguration = null;
            this.isFormValid.set(false);
        }
    }

    download() {
        this.disableDownload.set(true);
        const request = this.reportingService.reportingConfiguration(
            this.reportConfiguration,
            this.panelData.reportType
        );

        request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: (res) => {
                if (res?.status === 200) {
                    this.selfServiceReportingService.markHasPendingReports();
                    this.redirectToDownloadableReports$.next();
                } else {
                    this.onError(REPORT_DOWNLOAD_ERROR_MESSAGE);
                }
            },
            error: (error) => this.onError(error.message)
        });
    }

    close() {
        this.closed.emit(true);
    }

    protected onError(errorMessage: string) {
        this.disableDownload.set(false);
        this.jhiAlertService.error(errorMessage, null, null);
        this.changeDetectorRef.markForCheck();
    }
}
