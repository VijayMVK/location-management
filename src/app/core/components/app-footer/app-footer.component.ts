import { Component, HostBinding, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { ContactSupportComponent } from 'app/core/components/contact-support/contact-support.component';
import { UserGuideComponent } from 'app/core/components/user-guide/components/user-guide.component';
import { SITE_CREATION_ROUTE } from 'app/shared/constants/tab-links.constants';
import { filter, map } from 'rxjs';

@Component({
	selector: 'app-footer',
	standalone: true,
	imports: [ContactSupportComponent, UserGuideComponent],
	templateUrl: './app-footer.component.html',
	styleUrl: './app-footer.component.scss',
})
export class AppFooterComponent {
	private readonly router = inject(Router);

	private readonly currentUrl = toSignal(
		this.router.events.pipe(
			filter((event): event is NavigationEnd => event instanceof NavigationEnd),
			map(event => event.urlAfterRedirects),
		),
		{ initialValue: this.router.url },
	);

	/** Site creation pages scroll past the viewport, so the footer flows after the content instead of being pinned. */
	@HostBinding('class.app-footer--inline')
	get isInline(): boolean {
		return this.currentUrl().includes(SITE_CREATION_ROUTE);
	}
}
