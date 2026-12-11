import { Component, DestroyRef, inject } from '@angular/core';
import { NgbPopoverModule } from '@ng-bootstrap/ng-bootstrap';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { UserGuideService } from '../services/user-guide.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpResponse } from '@angular/common/http';
import * as fileSaver from 'file-saver';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-user-guide',
  standalone: true,
  imports: [NgbPopoverModule, MatProgressSpinnerModule, ToastModule],
  providers: [MessageService],
  templateUrl: './user-guide.component.html',
  styleUrl: './user-guide.component.scss'
})
export class UserGuideComponent {
  messageService = inject(MessageService);
  userGuideService = inject(UserGuideService);
  destroyRef = inject(DestroyRef);

  loading: boolean;

  downloadUserGuide(): void {
    this.loading = true;
    this.userGuideService.downloadUserGuide().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (resp: HttpResponse<Blob>) => {
        this.savePDF(resp);
        this.loading = false;
      },
      error: () => {
        this.onError();
        this.loading = false;
      }
    });
  }

  savePDF(resp: HttpResponse<Blob>): void {
    const filename = resp.headers.get('filename');
    fileSaver.saveAs(resp.body, filename);
  }

  onError(): void {
    this.messageService.add({ severity: 'error', summary: 'Error', life: 5000, detail: 'Download could not be performed. Try again later.' });
  }
}
