import { Component, inject } from '@angular/core';
import { slideInAnimation } from 'app/shared/constants/router-transitions.constants';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Title } from '@angular/platform-browser';
import { PageRibbonComponent } from './core/components/page-ribbon/page-ribbon.component';
import { HeaderComponent } from './core/components/header/header.component';
import { MenuComponent } from './core/components/menu/menu.component';
import { AppFooterComponent } from './core/components/app-footer/app-footer.component';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss',
    animations: [slideInAnimation],
    standalone: true,
    imports: [PageRibbonComponent, HeaderComponent, MenuComponent, RouterOutlet, AppFooterComponent]
})
export class AppComponent {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly title = inject(Title);

  hideHeaderAndMenu;
  private readonly baseTitle = 'Avolta Location Management Portal';

  constructor() {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.hideHeaderAndMenu =
          this.activatedRoute.snapshot.firstChild?.data?.hideHeaderAndMenu;
        this.updateBrowserTitle();
      });
  }

  private updateBrowserTitle(): void {
    const route = this.router.routerState.root;
    const currentRoute = this.getDeepestChild(route);
    const pageTitle = currentRoute.snapshot.data.pageTitle;
    this.title.setTitle(pageTitle || this.baseTitle);
  }

  private getDeepestChild(route: ActivatedRoute):ActivatedRoute {
    while (route.firstChild) {
      route = route.firstChild;
    }
    return route;
  }
}
