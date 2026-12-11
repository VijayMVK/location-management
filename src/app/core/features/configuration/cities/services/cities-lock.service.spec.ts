import { TestBed } from '@angular/core/testing';

import { CitiesLockService } from './cities-lock.service';
import { CitiesDataService } from './cities-data.service';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ICity } from 'app/shared/models/city.model';
import { LockUtilsService } from 'app/shared/services/lock-utils.service';
import { LockService } from 'app/shared/services/lock.service';
import { of, throwError } from 'rxjs';
import * as focusUtil from 'app/shared/utils/focus.util';
import { MatDialog } from '@angular/material/dialog';

describe('CitiesLockService', () => {
  let service: CitiesLockService;
  let lockService: LockService;
  let lockUtilsService: LockUtilsService;
  const city: ICity = { id: 1 };

  beforeEach(() => {
    jest.spyOn(focusUtil, 'blurActiveElement').mockImplementation(() => undefined);
    TestBed.configureTestingModule({
      providers: [
        CitiesLockService,
        CitiesDataService,
        provideHttpClient(),
        provideHttpClientTesting(),
        LockService,
        LockUtilsService,
        {
          provide: MatDialog,
          useValue: {
            open: jest.fn().mockReturnValue({ afterClosed: () => of(null) })
          }
        }
      ]
    });
    service = TestBed.inject(CitiesLockService);
    lockService = TestBed.inject(LockService);
    lockUtilsService = TestBed.inject(LockUtilsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should open dialog when activate lock successful', () => {
    const activateLockSpy: jest.SpyInstance = jest.spyOn(lockService, 'activateLock').mockReturnValue(of(null));

    service.openAddEditDialog(city);

    expect(activateLockSpy).toHaveBeenCalled();
    expect(focusUtil.blurActiveElement).toHaveBeenCalled();
  });

  it('should blur active element before opening add dialog', () => {
    service.openAddEditDialog();

    expect(focusUtil.blurActiveElement).toHaveBeenCalled();
  });

  it('should open lock message dialog when activate lock fails', () => {
    const displayLockMessageSpy: jest.SpyInstance = jest.spyOn(lockUtilsService, 'displayLockMessage');
    jest.spyOn(lockService, 'activateLock').mockReturnValue(throwError(() => new HttpErrorResponse({ status: 400 })));

    service.openAddEditDialog(city);

    expect(displayLockMessageSpy).toHaveBeenCalled();
  });
});
