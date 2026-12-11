import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter, map, Subscription, switchMap } from 'rxjs';
import { NgbPopoverModule } from '@ng-bootstrap/ng-bootstrap';

@Component({
    selector: 'app-contact-support',
    standalone: true,
    imports: [NgbPopoverModule],
    templateUrl: './contact-support.component.html',
    styleUrl: './contact-support.component.scss'
})
export class ContactSupportComponent implements OnInit, OnDestroy {
    private readonly router = inject(Router);
    private readonly route = inject(ActivatedRoute);

    currentMenuItem: string;
    private routerSubscription$: Subscription;

    ngOnInit(): void {
        this.updateCurrentMenuItem();
    }

    updateCurrentMenuItem(): void {
        this.routerSubscription$ = this.router.events
            .pipe(
                filter(routeEvent => routeEvent instanceof NavigationEnd),
                map(() => this.route),
                map(activatedRoute => activatedRoute.firstChild),
                switchMap(firstChild => firstChild?.data)
            )
            .subscribe(response => {
                this.currentMenuItem = response.menuItem;
            });
    }

    openMail(): void {
        this.setSubjectAndTo(this.currentMenuItem || '');
    }

    setSubjectAndTo(locationArea: string): void {
        globalThis.location.href = `mailto:shopmanagement@dufry.com?subject=${locationArea} issue: `;
    }

    ngOnDestroy(): void {
        this.routerSubscription$?.unsubscribe();
    }
}
