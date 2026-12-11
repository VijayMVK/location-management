import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { NgClass } from '@angular/common';
import { PaxPageSelectedPipe } from 'app/shared/pipes/pax-page-selected.pipe';

@Component({
    selector: 'jhi-pax-overview',
    templateUrl: './pax-management.component.html',
    styleUrls: ['../pax-management.scss'],
    standalone: true,
    imports: [NgClass, RouterOutlet, PaxPageSelectedPipe]
})
export class PaxManagementComponent implements OnInit {
    private readonly route = inject(ActivatedRoute);
    router = inject(Router);

    defaultPaxPage = 'overview';
    isOverviewPageSelected: boolean;

    ngOnInit() {
        if (this.attemptsToAccessPaxSpecificPage()) {
            this.isOverviewPageSelected = this.router.url.includes(this.defaultPaxPage);
        } else {
            this.routeToPaxPage();
        }
    }

    attemptsToAccessPaxSpecificPage(): boolean {
        return ['/pax/overview', '/pax/configuration'].includes(this.router.url);
    }

    routeToPaxPage(paxPage: string = this.defaultPaxPage): void {
        this.isOverviewPageSelected = paxPage.includes(this.defaultPaxPage);
        this.router.navigate([paxPage], { relativeTo: this.route });
    }
}
