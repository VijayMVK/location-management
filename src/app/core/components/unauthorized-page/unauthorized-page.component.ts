import { Component } from '@angular/core';
import { environment } from 'src/environments/environment';
import { MatButton } from '@angular/material/button';

@Component({
    selector: 'app-unauthorized-page',
    templateUrl: './unauthorized-page.component.html',
    styleUrl: './unauthorized-page.component.scss',
    standalone: true,
    imports: [MatButton],
})
export class UnauthorizedPageComponent {
  redirectToLogin(): void {
    globalThis.location.href = environment.MDLoginURL;
  }
}
