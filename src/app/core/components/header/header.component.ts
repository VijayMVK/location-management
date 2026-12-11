import { Component, DestroyRef, inject } from '@angular/core';
import { LockService } from 'app/shared/services/lock.service';
import { environment } from 'src/environments/environment';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { UserAuthenticatedComponent } from '../user-authenticated/user-authenticated.component';

@Component({
    selector: 'app-header',
    templateUrl: './header.component.html',
    styleUrl: './header.component.scss',
    standalone: true,
    imports: [UserAuthenticatedComponent]
})
export class HeaderComponent {
  private readonly lockService = inject(LockService);
  private readonly destroyRef = inject(DestroyRef);


  navigate(): void {
    this.lockService.deactivateAllLocks().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      globalThis.location.href = environment.MDLoginURL;
    });
  }

}
