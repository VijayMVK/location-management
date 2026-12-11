import { TestBed } from '@angular/core/testing';

import { BranchLockService } from './branch-lock.service';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { IBranch } from 'app/shared/models/branch.model';
import { LockService } from 'app/shared/services/lock.service';
import { of, throwError } from 'rxjs';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';

describe('BranchLockService', () => {
  let service: BranchLockService;
  let lockService: LockService;
  let lockUtilsService: LockUtilsService;
  const branch: IBranch = { id: 1 };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [BranchLockService, provideHttpClient(), provideHttpClientTesting(), LockService, LockUtilsService]
    });
    service = TestBed.inject(BranchLockService);
    lockService = TestBed.inject(LockService);
    lockUtilsService = TestBed.inject(LockUtilsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should open dialog when activate lock successful', () => {
    const activateLockSpy: jest.SpyInstance = jest.spyOn(lockService, 'activateLock').mockReturnValue(of(null));

    service.openAddEditDialog(branch);

    expect(activateLockSpy).toHaveBeenCalled();
  });

  it('should open lock message dialog when activate lock fails', () => {
    const displayLockMessageSpy: jest.SpyInstance = jest.spyOn(lockUtilsService, 'displayLockMessage');
    jest.spyOn(lockService, 'activateLock').mockReturnValue(throwError(() => new HttpErrorResponse({ status: 400 })));

    service.openAddEditDialog(branch);

    expect(displayLockMessageSpy).toHaveBeenCalled();
  });
});
