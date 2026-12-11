import { Component, DestroyRef, ElementRef, inject, ViewChild } from '@angular/core';
import { UserGuideMainPageService } from 'app/core/features/configuration/user-guide/services/user-guide-main-page.service';
import { UserGuideDataService } from 'app/core/features/configuration/user-guide/services/user-guide-data.service';
import { ParsingInProgressService } from 'app/shared/components/parsing-in-progress-dialog/parsing-in-progress.service';
import { AlertService } from 'app/core/services/alert.service';
import { CONFIGURATION_CAROUSEL_ITEMS } from 'app/core/features/configuration/shared/constants/configuration-carousel-items.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-upload-user-guide',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  templateUrl: './upload-user-guide.component.html',
  styleUrl: './upload-user-guide.component.scss'
})
export class UploadUserGuideComponent {
  @ViewChild('fileInput') fileInput: ElementRef<HTMLInputElement>;

  private readonly userGuideMainPageService: UserGuideMainPageService = inject(UserGuideMainPageService);
  private readonly userGuideDataService: UserGuideDataService = inject(UserGuideDataService);
  private readonly parsingInProgressService: ParsingInProgressService = inject(ParsingInProgressService);
  private readonly alertService: AlertService = inject(AlertService);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  dragActive: boolean;

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.dragActive = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.dragActive = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.dragActive = false;
    const file: File = event.dataTransfer?.files[0];
    this.uploadFile(file);
  }

  onFileSelected(event: Event) {
    const element = event.target as HTMLInputElement;
    const file: File = element?.files[0];
    this.uploadFile(file);
  }

  private uploadFile(file: File): void {
    const formData = new FormData();
    formData.append('file', file);

    this.parsingInProgressService.openParsingInProgressDialog(CONFIGURATION_CAROUSEL_ITEMS);
    this.userGuideMainPageService.uploadUserGuide(formData)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.parsingInProgressService.closeParsingInProgressDialog();
          this.onSuccess();
        },
        error: () => {
          this.parsingInProgressService.closeParsingInProgressDialog();
          this.onError();
        }
      });
    this.fileInput.nativeElement.value = '';
  }

  private onSuccess(): void {
    const successMessage = 'Upload successful.';
    this.alertService.success(successMessage, null, null);
    this.userGuideDataService.refreshTable();
  }

  private onError(): void {
    const errorMessage = 'The upload could not be performed. Please try again later.';
    this.alertService.error(errorMessage, null, null);
  }
}
