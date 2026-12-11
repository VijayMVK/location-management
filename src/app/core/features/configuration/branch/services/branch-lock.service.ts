import { DestroyRef, Injectable, Injector, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { IBranch } from 'app/shared/models/branch.model';
import { BranchAddEditDialogComponent } from 'app/core/features/configuration/branch/components/branch-add-edit-dialog/branch-add-edit-dialog.component';
import { IActivateLockParams, IDeactivateLockParams } from 'app/shared/models/activate-lock-params.model';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { LockService } from 'app/shared/services/lock.service';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { blurActiveElement } from 'app/shared/utils/focus.util';


@Injectable()
export class BranchLockService {
  private readonly lockUtilsService = inject(LockUtilsService);
  private readonly lockService = inject(LockService);
  private readonly dialog = inject(MatDialog);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  private readonly dialogWidth = '600px';

  openAddEditDialog(branch?: IBranch): void {
    if (branch) {
      this.activateLock(branch);
    } else {
      this.openDialog(branch);
    }
  }

  private activateLock(branch: IBranch) {
    const params: IActivateLockParams = { resourceId: branch.id, resourceType: RESOURCE_TYPE.BRANCH };

    this.lockService.activateLock(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.lockUtilsService.listenToLockExtension(branch.id, RESOURCE_TYPE.BRANCH);
        this.openDialog(branch);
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
    const params: IDeactivateLockParams = { resourceType: RESOURCE_TYPE.BRANCH };
    this.lockService.deactivateLock(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }


  private openDialog(branch: IBranch): void {
    blurActiveElement();
    this.dialog.open(BranchAddEditDialogComponent, {
      data: { branch },
      width: this.dialogWidth,
      autoFocus: false,
      restoreFocus: false,
      injector: this.injector
    }).afterClosed().subscribe(() => {
      this.deactivateLock();
    });;
  }
}
