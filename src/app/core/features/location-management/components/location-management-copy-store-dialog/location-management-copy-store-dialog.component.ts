import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { LocationManagementCopyStoreService } from 'app/core/features/location-management/services/location-management-copy-store.service';
import { ICopyType } from 'app/shared/models/copy-type.model';
import { AccordionModule } from 'primeng/accordion';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router } from '@angular/router';
import { ICopyStoreDialogData } from 'app/shared/models/copy-store-dialog-data.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-location-management-copy-store-dialog',
  standalone: true,
  imports: [MatButtonModule, FontAwesomeModule, MatDialogModule, AccordionModule, MatProgressSpinnerModule],
  providers: [LocationManagementCopyStoreService],
  templateUrl: './location-management-copy-store-dialog.component.html',
  styleUrl: './location-management-copy-store-dialog.component.scss'
})
export class LocationManagementCopyStoreDialogComponent implements OnInit {
  private readonly locationManagementCopyStoreService: LocationManagementCopyStoreService = inject(LocationManagementCopyStoreService);
  private readonly router: Router = inject(Router);
  private readonly data: ICopyStoreDialogData = inject(MAT_DIALOG_DATA);
  private readonly dialogRef: MatDialogRef<LocationManagementCopyStoreDialogComponent> = inject(MatDialogRef);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  copyTypes: ICopyType[];

  ngOnInit(): void {
    this.getCopyTypes();
  }

  private getCopyTypes(): void {
    this.locationManagementCopyStoreService.getCopyTypes().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: resp => {
        this.copyTypes = resp;
      }
    });
  }

  onSelect(copyType: ICopyType): void {
    this.navigate(copyType).then(() => this.closeDialog());
  }

  private closeDialog(): void {
    this.dialogRef.close();
  }

  private navigate(copyType: ICopyType): Promise<boolean> {
    const routeState = {
      copyTypeId: copyType.id,
      locationId: this.data.locationId
    };
    return this.router.navigate(['/locations/new'], { state: routeState });
  }
}
