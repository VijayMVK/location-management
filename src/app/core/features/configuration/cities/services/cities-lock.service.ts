import { DestroyRef, Injectable, Injector, inject } from '@angular/core';
import { CitiesDataService } from './cities-data.service';
import { ICity } from 'app/shared/models/city.model';
import { CitiesAddEditDialogComponent } from '../components/cities-add-edit-dialog/cities-add-edit-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { IActivateLockParams, IDeactivateLockParams } from 'app/shared/models/activate-lock-params.model';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { LockService } from 'app/shared/services/lock.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { blurActiveElement } from 'app/shared/utils/focus.util';

@Injectable()
export class CitiesLockService {
  private readonly citiesDataService = inject(CitiesDataService);
  private readonly lockUtilsService = inject(LockUtilsService);
  private readonly lockService = inject(LockService);
  private readonly dialog = inject(MatDialog);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);


  private readonly dialogWidth = '600px';

  openAddEditDialog(city?: ICity): void {
    if (city) {
      this.activateLock(city);
    } else {
      this.openDialog(city);
    }
  }

  private activateLock(city: ICity) {
    const params: IActivateLockParams = { resourceId: city.id, resourceType: RESOURCE_TYPE.CITY };

    this.lockService.activateLock(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.lockUtilsService.listenToLockExtension(city.id, RESOURCE_TYPE.CITY);
        this.openDialog(city);
      },
      error: (err: HttpErrorResponse) => {
        if (err?.status === 400) {
          const errorMessage = err?.error?.message;
          this.lockUtilsService.displayLockMessage(errorMessage);
        }
      }
    });
  }

  private deactivateLock(): void {
    const params: IDeactivateLockParams = { resourceType: RESOURCE_TYPE.CITY };
    this.lockService.deactivateLock(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  private openDialog(city: ICity) {
    blurActiveElement();
    this.dialog.open(CitiesAddEditDialogComponent, {
      data: { city },
      width: this.dialogWidth,
      autoFocus: false,
      restoreFocus: false,
      injector: this.injector
    }).afterClosed().subscribe(resp => {
      if (resp) {
        this.citiesDataService.setGridRefresh(true);
      }
      this.deactivateLock();
    });
  }
}
