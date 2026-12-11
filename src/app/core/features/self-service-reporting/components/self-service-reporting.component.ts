import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { SelfServiceReportingService } from 'app/core/services/';
import { NgClass } from '@angular/common';
import { MatIcon } from '@angular/material/icon';

@Component({
    selector: 'jhi-self-service-reporting',
    templateUrl: './self-service-reporting.component.html',
    styleUrls: ['../self-service-reporting.scss'],
    standalone: true,
    imports: [NgClass, MatIcon, RouterOutlet]
})
export class SelfServiceReportingComponent implements OnInit {
    private readonly route = inject(ActivatedRoute);
    router = inject(Router);
    selfService = inject(SelfServiceReportingService);

    // Hello
    defaultSsrPage = 'reporting';

    ngOnInit() {
        if (!this.attemptsToAccessSelfServiceSpecificPage()) {
            this.routeToDefault();
        }
    }

    attemptsToAccessSelfServiceSpecificPage(): boolean {
        const specificRoutes = ['/self-service/reporting', '/self-service/downloadable-reports'];
        return specificRoutes.includes(this.router.url);
    }

    routeToDefault(): void {
        this.router.navigate([this.defaultSsrPage], { relativeTo: this.route });
    }

    routeToReporting(): void {
        this.router.navigate(['reporting'], { relativeTo: this.route });
    }

    routeToDownloadableReports(): void {
        this.router.navigate(['downloadable-reports'], { relativeTo: this.route });
    }
}
