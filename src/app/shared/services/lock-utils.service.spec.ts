import { TestBed } from '@angular/core/testing';
import { RouterStateSnapshot } from '@angular/router';

import { LockUtilsService } from './lock-utils.service';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { MatDialog } from '@angular/material/dialog';
import { PLATFORM_ID } from '@angular/core';
import { LockService } from './lock.service';
import { of, throwError } from 'rxjs';
import * as focusUtil from 'app/shared/utils/focus.util';

describe('LockUtilsService', () => {
  let service: LockUtilsService;
  let originalSessionStorage: Storage;
  let originalLocalStorage: Storage;
  let originalWindow: typeof globalThis;
  const mockTabId = 'test-tab-id';

  beforeEach(() => {
    originalSessionStorage = globalThis.sessionStorage;
    originalLocalStorage = globalThis.localStorage;
    originalWindow = globalThis;

    const sessionStorageData: Record<string, string> = {};
    const sessionStorageMock = {
      getItem: jest.fn().mockImplementation((key: string) => sessionStorageData[key] || null),
      setItem: jest.fn().mockImplementation((key: string, value: string) => {
        sessionStorageData[key] = value;
      }),
      removeItem: jest.fn().mockImplementation((key: string) => {
        delete sessionStorageData[key];
      }),
      clear: jest.fn().mockImplementation(() => {
        for(const key of Object.keys(sessionStorageData)) {
          delete sessionStorageData[key];
        }
      })
    };
    Object.defineProperty(globalThis, 'sessionStorage', {
      value: sessionStorageMock,
      writable: true
    });

    const localStorageData: Record<string, string> = {};
    const localStorageMock = {
      getItem: jest.fn().mockImplementation((key: string) => localStorageData[key] || null),
      setItem: jest.fn().mockImplementation((key: string, value: string) => {
        localStorageData[key] = value;
      }),
      removeItem: jest.fn().mockImplementation((key: string) => {
        delete localStorageData[key];
      }),
      clear: jest.fn().mockImplementation(() => {
        for(const key of Object.keys(localStorageData)) {
          delete localStorageData[key];
        }
      })
    };
    Object.defineProperty(globalThis, 'localStorage', {
      value: localStorageMock,
      writable: true
    });

    Object.defineProperty(globalThis, 'crypto', {
      value: {
        randomUUID: jest.fn().mockReturnValue(mockTabId)
      },
      writable: true
    });

    globalThis.addEventListener = jest.fn();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        MatDialog,
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    });
    service = TestBed.inject(LockUtilsService);
  });

  afterEach(() => {
    Object.defineProperty(globalThis, 'sessionStorage', {
      value: originalSessionStorage,
      writable: true
    });
    Object.defineProperty(globalThis, 'localStorage', {
      value: originalLocalStorage,
      writable: true
    });
    globalThis.addEventListener = originalWindow.addEventListener;
    jest.clearAllMocks();
    if ((globalThis.sessionStorage as any).clear) {
      (globalThis.sessionStorage as any).clear();
    }
    if ((globalThis.localStorage as any).clear) {
      (globalThis.localStorage as any).clear();
    }
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set up beforeunload listener on initialization', () => {
    expect(globalThis.addEventListener).toHaveBeenCalledWith('beforeunload', expect.any(Function));
  });

  describe('isPageRefresh', () => {
    it('should return true when nextState is null', () => {
      const result = service.isPageRefresh(null);
      expect(result).toBe(true);
    });

    it('should return true when nextState is undefined', () => {
      const result = service.isPageRefresh(undefined);
      expect(result).toBe(true);
    });

    it('should return true when sessionStorage flag is set', () => {
      (globalThis.sessionStorage.getItem as jest.Mock).mockReturnValue('true');
      const fakeNextState = {} as RouterStateSnapshot;

      const result = service.isPageRefresh(fakeNextState);

      expect(result).toBe(true);
      expect(globalThis.sessionStorage.getItem).toHaveBeenCalledWith('isPageRefreshing');
    });

    it('should return false when nextState exists and sessionStorage flag is not set', () => {
      (globalThis.sessionStorage.getItem as jest.Mock).mockReturnValue(null);
      const fakeNextState = {} as RouterStateSnapshot;

      const result = service.isPageRefresh(fakeNextState);

      expect(result).toBe(false);
      expect(globalThis.sessionStorage.getItem).toHaveBeenCalledWith('isPageRefreshing');
    });

    it('should return false when sessionStorage flag is set to false', () => {
      (globalThis.sessionStorage.getItem as jest.Mock).mockReturnValue('false');
      const fakeNextState = {} as RouterStateSnapshot;

      const result = service.isPageRefresh(fakeNextState);

      expect(result).toBe(false);
    });

    it('should return false when platform is not browser (SSR)', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          MatDialog,
          { provide: PLATFORM_ID, useValue: 'server' }
        ]
      });
      const serverService = TestBed.inject(LockUtilsService);
      const fakeNextState = {} as RouterStateSnapshot;

      const result = serverService.isPageRefresh(fakeNextState);

      expect(result).toBe(false);
    });
  });

    describe('isPageRefreshInProgress', () => {
    it('should return true when sessionStorage flag is set', () => {
      (globalThis.sessionStorage.getItem as jest.Mock).mockReturnValue('true');

      const result = service.isPageRefreshInProgress();

      expect(result).toBe(true);
      expect(globalThis.sessionStorage.getItem).toHaveBeenCalledWith('isPageRefreshing');
    });

    it('should return false when sessionStorage flag is not set', () => {
      (globalThis.sessionStorage.getItem as jest.Mock).mockReturnValue(null);

      const result = service.isPageRefreshInProgress();

      expect(result).toBe(false);
      expect(globalThis.sessionStorage.getItem).toHaveBeenCalledWith('isPageRefreshing');
    });

    it('should return false when sessionStorage flag is set to false', () => {
      (globalThis.sessionStorage.getItem as jest.Mock).mockReturnValue('false');

      const result = service.isPageRefreshInProgress();

      expect(result).toBe(false);
    });

    it('should return false when platform is not browser (SSR)', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          MatDialog,
          { provide: PLATFORM_ID, useValue: 'server' }
        ]
      });
      const serverService = TestBed.inject(LockUtilsService);

      const result = serverService.isPageRefreshInProgress();

      expect(result).toBe(false);
    });
  });

  describe('clearRefreshFlag', () => {
    it('should remove refresh flag from sessionStorage', () => {
      service.clearRefreshFlag();

      expect(globalThis.sessionStorage.removeItem).toHaveBeenCalledWith('isPageRefreshing');
    });

    it('should not throw error if sessionStorage is not available', () => {
      Object.defineProperty(globalThis, 'sessionStorage', {
        value: undefined,
        writable: true
      });

      expect(() => service.clearRefreshFlag()).not.toThrow();
    });

    it('should not call removeItem when platform is not browser (SSR)', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          MatDialog,
          { provide: PLATFORM_ID, useValue: 'server' }
        ]
      });
      const serverService = TestBed.inject(LockUtilsService);
      const removeItemSpy = jest.spyOn(globalThis.sessionStorage, 'removeItem');

      serverService.clearRefreshFlag();

      expect(removeItemSpy).not.toHaveBeenCalled();
    });
  });

  describe('setupRefreshDetection', () => {
    it('should set refresh flag in sessionStorage when beforeunload event fires', () => {
      const addEventListenerCall = (globalThis.addEventListener as jest.Mock).mock.calls.find(
        call => call[0] === 'beforeunload'
      );
      expect(addEventListenerCall).toBeDefined();

      const beforeunloadHandler = addEventListenerCall[1];
      beforeunloadHandler();

      expect(globalThis.sessionStorage.setItem).toHaveBeenCalledWith('isPageRefreshing', 'true');
    });
  });

  describe('displayLockMessage', () => {
    it('should open lock dialog with message', () => {
      const blurSpy = jest.spyOn(focusUtil, 'blurActiveElement').mockImplementation(() => undefined);
      const dialogOpenSpy = jest.spyOn(TestBed.inject(MatDialog), 'open');
      service.displayLockMessage('Test message');
      expect(blurSpy).toHaveBeenCalled();
      expect(dialogOpenSpy).toHaveBeenCalledWith(
        expect.any(Function),
        expect.objectContaining({
          data: { message: 'Test message' },
          width: '500px',
          autoFocus: false,
          restoreFocus: false
        })
      );
    });
  });

  describe('listenToLockExtension', () => {
    it('should set up timer to extend lock', (done) => {
      const lockService = TestBed.inject(LockService);
      const activateLockSpy = jest.spyOn(lockService, 'activateLock').mockReturnValue(of(1));
      
      service.listenToLockExtension(1, 'COMPANY' as any);
      
      setTimeout(() => {
        expect(activateLockSpy).toHaveBeenCalledWith({ resourceId: 1, resourceType: 'COMPANY' });
        done();
      }, 100);
    });
  });

  describe('lock ownership tracking', () => {
    beforeEach(() => {});
    
    it('should not register lock owner when platform is not browser', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          MatDialog,
          { provide: PLATFORM_ID, useValue: 'server' }
        ]
      });
      const serverService = TestBed.inject(LockUtilsService);
      serverService.registerLockOwner(1, 'COMPANY' as any);
      expect(globalThis.localStorage.setItem).not.toHaveBeenCalled();
    });
    
    it('should register lock owner with tab id and instance id', () => {
      service.registerLockOwner(1, 'COMPANY' as any);
      expect(globalThis.sessionStorage.setItem).toHaveBeenCalledWith('lockTabId', mockTabId);
      expect(globalThis.sessionStorage.setItem).toHaveBeenCalledWith(
        'currentTabLock',
        expect.stringContaining('"tabId":"test-tab-id"')
      );
      const activeLocksCall = (globalThis.localStorage.setItem as jest.Mock).mock.calls.find(
        call => call[0] === 'activeLocks'
      );
      expect(activeLocksCall).toBeDefined();
      const activeLocks = JSON.parse(activeLocksCall[1]);
      expect(activeLocks['1_COMPANY']).toBeDefined();
      expect(activeLocks['1_COMPANY'].resourceId).toBe(1);
      expect(activeLocks['1_COMPANY'].resourceType).toBe('COMPANY');
      expect(Array.isArray(activeLocks['1_COMPANY'].tabIds)).toBe(true);
      expect(activeLocks['1_COMPANY'].tabIds.length).toBe(1);
      const ownerCall = (globalThis.localStorage.setItem as jest.Mock).mock.calls.find(
        call => call[0] === 'activeLockOwner'
      );
      expect(ownerCall).toBeDefined();
      const owner = JSON.parse(ownerCall[1]);
      expect(owner.tabId).toBe(mockTabId);
      expect(owner.resourceId).toBe(1);
      expect(owner.resourceType).toBe('COMPANY');
    });

    it('should confirm ownership for same tab/resource', () => {
      service.registerLockOwner(2, 'COMPANY' as any);
      const result = service.isCurrentTabLockOwner(2, 'COMPANY' as any);
      expect(result).toBe(true);
    });

    it('should return false when not current tab lock owner', () => {
      service.registerLockOwner(2, 'COMPANY' as any);
      const result = service.isCurrentTabLockOwner(999, 'COMPANY' as any);
      expect(result).toBe(false);
    });

    it('should return false when isCurrentTabLockOwner called on server', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          MatDialog,
          { provide: PLATFORM_ID, useValue: 'server' }
        ]
      });
      const serverService = TestBed.inject(LockUtilsService);
      const result = serverService.isCurrentTabLockOwner(2, 'COMPANY' as any);
      expect(result).toBe(false);
    });

    it('should clear lock owner when current tab owns it and return true if last tab', () => {
      service.registerLockOwner(3, 'COMPANY' as any);
      const wasLastTab = service.clearLockOwner(3, 'COMPANY' as any);

      expect(wasLastTab).toBe(true);
      const activeLocksCalls = (globalThis.localStorage.setItem as jest.Mock).mock.calls.filter(
        call => call[0] === 'activeLocks'
      );
      const lastActiveLocksCall = activeLocksCalls.at(-1);
      expect(lastActiveLocksCall).toBeDefined();
      const activeLocks = JSON.parse(lastActiveLocksCall[1]);
      expect(activeLocks['3_COMPANY']).toBeUndefined();
    });

    it('should return false when clearing lock that does not exist', () => {
      const wasLastTab = service.clearLockOwner(999, 'COMPANY' as any);
      expect(wasLastTab).toBe(false);
    });

    it('should return false when clearing lock on server', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          MatDialog,
          { provide: PLATFORM_ID, useValue: 'server' }
        ]
      });
      const serverService = TestBed.inject(LockUtilsService);
      const wasLastTab = serverService.clearLockOwner(1, 'COMPANY' as any);
      expect(wasLastTab).toBe(false);
    });

    it('should clear lock owner but not remove LOCK_OWNER_KEY when owner does not match', () => {
      service.registerLockOwner(7, 'COMPANY' as any);
      globalThis.localStorage.setItem('activeLockOwner', JSON.stringify({
        tabId: mockTabId,
        resourceId: 999,
        resourceType: 'LOCATION'
      }));
      
      const registerCall = (globalThis.localStorage.setItem as jest.Mock).mock.calls.find(
        call => call[0] === 'activeLocks'
      );
      const registeredLocks = JSON.parse(registerCall[1]);
      const instanceId = registeredLocks['7_COMPANY'].tabIds[0];
      jest.spyOn(service as any, 'getOrCreateTabInstanceId').mockReturnValue(instanceId);
      
      const wasLastTab = service.clearLockOwner(7, 'COMPANY' as any);
      expect(wasLastTab).toBe(true);
      expect(globalThis.localStorage.removeItem).not.toHaveBeenCalledWith('activeLockOwner');
    });

    it('should not clear sessionStorage when currentTabLock does not match', () => {
      service.registerLockOwner(8, 'COMPANY' as any);
      globalThis.sessionStorage.setItem('currentTabLock', JSON.stringify({
        tabId: mockTabId,
        resourceId: 999,
        resourceType: 'LOCATION'
      }));
      
      const registerCall = (globalThis.localStorage.setItem as jest.Mock).mock.calls.find(
        call => call[0] === 'activeLocks'
      );
      const registeredLocks = JSON.parse(registerCall[1]);
      const instanceId = registeredLocks['8_COMPANY'].tabIds[0];
      jest.spyOn(service as any, 'getOrCreateTabInstanceId').mockReturnValue(instanceId);
      
      service.clearLockOwner(8, 'COMPANY' as any);
      const removeCalls = (globalThis.sessionStorage.removeItem as jest.Mock).mock.calls;
      const currentTabLockRemoved = removeCalls.some(call => call[0] === 'currentTabLock');
      expect(currentTabLockRemoved).toBe(false);
    });

    it('should detect active lock', () => {
      service.registerLockOwner(4, 'COMPANY' as any);
      expect(service.hasActiveLock()).toBe(true);
    });

    it('should return false when no active locks', () => {
      expect(service.hasActiveLock()).toBe(false);
    });

    it('should return false when hasActiveLock called on server', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          MatDialog,
          { provide: PLATFORM_ID, useValue: 'server' }
        ]
      });
      const serverService = TestBed.inject(LockUtilsService);
      expect(serverService.hasActiveLock()).toBe(false);
    });

    it('should detect active lock owned by another tab', () => {
      service.registerLockOwner(5, 'COMPANY' as any);
      const activeLocksCall = (globalThis.localStorage.setItem as jest.Mock).mock.calls.find(
        call => call[0] === 'activeLocks'
      );
      const activeLocks = JSON.parse(activeLocksCall[1]);
      activeLocks['5_COMPANY'].tabIds.push('different-instance-id');
      (globalThis.localStorage.getItem as jest.Mock).mockImplementation((key: string) => {
        if (key === 'activeLocks') {
          return JSON.stringify(activeLocks);
        }
        if (key === 'lockTabId') {
          return mockTabId;
        }
        return null;
      });
      expect(service.hasActiveLockOwnedByOtherTab()).toBe(true);
    });

    it('should handle multiple tabs with same lock', () => {
      service.registerLockOwner(6, 'COMPANY' as any);
      const activeLocksCall = (globalThis.localStorage.setItem as jest.Mock).mock.calls.find(
        call => call[0] === 'activeLocks'
      );
      const activeLocks = JSON.parse(activeLocksCall[1]);
      const firstInstanceId = activeLocks['6_COMPANY'].tabIds[0];
      activeLocks['6_COMPANY'].tabIds.push('second-instance-id');
      (globalThis.localStorage.getItem as jest.Mock).mockReturnValue(JSON.stringify(activeLocks));
      jest.spyOn(service as any, 'getOrCreateTabInstanceId').mockReturnValue(firstInstanceId);
      const wasLastTab = service.clearLockOwner(6, 'COMPANY' as any);
      expect(wasLastTab).toBe(false);
    });

    it('should return false when hasActiveLockOwnedByOtherTab called on server', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          MatDialog,
          { provide: PLATFORM_ID, useValue: 'server' }
        ]
      });
      const serverService = TestBed.inject(LockUtilsService);
      expect(serverService.hasActiveLockOwnedByOtherTab()).toBe(false);
    });

    it('should not add duplicate instance ID when registering same lock twice', () => {
      service.registerLockOwner(10, 'COMPANY' as any);
      const firstCall = (globalThis.localStorage.setItem as jest.Mock).mock.calls.find(
        call => call[0] === 'activeLocks'
      );
      const firstLocks = JSON.parse(firstCall[1]);
      const instanceId = firstLocks['10_COMPANY'].tabIds[0];
      
      service.registerLockOwner(10, 'COMPANY' as any);
      const secondCall = (globalThis.localStorage.setItem as jest.Mock).mock.calls.find(
        call => call[0] === 'activeLocks' && call !== firstCall
      );
      const secondLocks = JSON.parse(secondCall[1]);
      expect(secondLocks['10_COMPANY'].tabIds.length).toBe(1);
      expect(secondLocks['10_COMPANY'].tabIds[0]).toBe(instanceId);
    });
  });

  describe('generateUniqueTabId', () => {
    it('should use crypto.randomUUID when available', () => {
      const tabId = (service as any).generateUniqueTabId();
      expect(tabId).toBe(mockTabId);
    });

    it('should use crypto.getRandomValues when randomUUID not available', () => {
      Object.defineProperty(globalThis, 'crypto', {
        value: {
          getRandomValues: jest.fn().mockImplementation((buf: Uint8Array) => {
            for (let i = 0; i < buf.length; i++) {
              buf[i] = i;
            }
            return buf;
          })
        },
        writable: true
      });
      const tabId = (service as any).generateUniqueTabId();
      expect(tabId).toBeDefined();
      expect(tabId.length).toBeGreaterThan(0);
    });

    it('should use fallback when crypto APIs not available', () => {
      Object.defineProperty(globalThis, 'crypto', {
        value: {},
        writable: true
      });
      Object.defineProperty(globalThis, 'performance', {
        value: { now: jest.fn().mockReturnValue(123.456) },
        writable: true
      });
      const tabId = (service as any).generateUniqueTabId();
      expect(tabId).toBeDefined();
      expect(tabId.length).toBeGreaterThan(0);
    });

    it('should use fallback without performance.now', () => {
      Object.defineProperty(globalThis, 'crypto', {
        value: {},
        writable: true
      });
      Object.defineProperty(globalThis, 'performance', {
        value: {},
        writable: true
      });
      const tabId = (service as any).generateUniqueTabId();
      expect(tabId).toBeDefined();
      expect(tabId.length).toBeGreaterThan(0);
    });
  });

  describe('getOrCreateTabInstanceId', () => {
    it('should return existing instance ID if already created', () => {
      const firstId = (service as any).getOrCreateTabInstanceId();
      const secondId = (service as any).getOrCreateTabInstanceId();
      expect(firstId).toBe(secondId);
    });

    it('should return empty string when platform is not browser', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          MatDialog,
          { provide: PLATFORM_ID, useValue: 'server' }
        ]
      });
      const serverService = TestBed.inject(LockUtilsService);
      const instanceId = (serverService as any).getOrCreateTabInstanceId();
      expect(instanceId).toBe('');
    });

    it('should use performance.now when available', () => {
      Object.defineProperty(globalThis, 'performance', {
        value: { now: jest.fn().mockReturnValue(123.456) },
        writable: true
      });
      const instanceId = (service as any).getOrCreateTabInstanceId();
      expect(instanceId).toContain('test-tab-id');
      expect(instanceId).toContain('_');
    });

    it('should use fallback when performance.now not available', () => {
      Object.defineProperty(globalThis, 'performance', {
        value: {},
        writable: true
      });
      const instanceId = (service as any).getOrCreateTabInstanceId();
      expect(instanceId).toContain('test-tab-id');
      expect(instanceId).toContain('_0');
    });
  });

  describe('getOrCreateTabId', () => {
    it('should return existing tabId from sessionStorage', () => {
      globalThis.sessionStorage.setItem('lockTabId', 'existing-tab-id');
      const tabId = (service as any).getOrCreateTabId();
      expect(tabId).toBe('existing-tab-id');
    });

    it('should create new tabId when not in sessionStorage', () => {
      const tabId = (service as any).getOrCreateTabId();
      expect(tabId).toBe(mockTabId);
      expect(globalThis.sessionStorage.setItem).toHaveBeenCalledWith('lockTabId', mockTabId);
    });

    it('should return empty string when platform is not browser', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          MatDialog,
          { provide: PLATFORM_ID, useValue: 'server' }
        ]
      });
      const serverService = TestBed.inject(LockUtilsService);
      const tabId = (serverService as any).getOrCreateTabId();
      expect(tabId).toBe('');
    });
  });

  describe('getActiveLocks', () => {
    it('should return empty object when no active locks', () => {
      const locks = (service as any).getActiveLocks();
      expect(locks).toEqual({});
    });

    it('should return parsed active locks from localStorage', () => {
      const testLocks = { '1_COMPANY': { resourceId: 1, resourceType: 'COMPANY', tabIds: ['id1'] } };
      globalThis.localStorage.setItem('activeLocks', JSON.stringify(testLocks));
      const locks = (service as any).getActiveLocks();
      expect(locks).toEqual(testLocks);
    });

    it('should return empty object when JSON parse fails', () => {
      globalThis.localStorage.setItem('activeLocks', 'invalid-json');
      const locks = (service as any).getActiveLocks();
      expect(locks).toEqual({});
    });

    it('should return empty object when platform is not browser', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          MatDialog,
          { provide: PLATFORM_ID, useValue: 'server' }
        ]
      });
      const serverService = TestBed.inject(LockUtilsService);
      const locks = (serverService as any).getActiveLocks();
      expect(locks).toEqual({});
    });
  });

  describe('getStoredLockOwner', () => {
    it('should return null when no lock owner', () => {
      const owner = (service as any).getStoredLockOwner();
      expect(owner).toBeNull();
    });

    it('should return parsed lock owner from localStorage', () => {
      const testOwner = { tabId: 'tab1', resourceId: 1, resourceType: 'COMPANY' };
      globalThis.localStorage.setItem('activeLockOwner', JSON.stringify(testOwner));
      const owner = (service as any).getStoredLockOwner();
      expect(owner).toEqual(testOwner);
    });

    it('should return null when JSON parse fails', () => {
      globalThis.localStorage.setItem('activeLockOwner', 'invalid-json');
      const owner = (service as any).getStoredLockOwner();
      expect(owner).toBeNull();
    });

    it('should return null when platform is not browser', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          MatDialog,
          { provide: PLATFORM_ID, useValue: 'server' }
        ]
      });
      const serverService = TestBed.inject(LockUtilsService);
      const owner = (serverService as any).getStoredLockOwner();
      expect(owner).toBeNull();
    });
  });

  describe('getCurrentTabLock', () => {
    it('should return null when no current tab lock', () => {
      const lock = (service as any).getCurrentTabLock();
      expect(lock).toBeNull();
    });

    it('should return parsed current tab lock from sessionStorage', () => {
      const testLock = { tabId: 'tab1', instanceId: 'inst1', resourceId: 1, resourceType: 'COMPANY' };
      globalThis.sessionStorage.setItem('currentTabLock', JSON.stringify(testLock));
      const lock = (service as any).getCurrentTabLock();
      expect(lock).toEqual(testLock);
    });

    it('should return null when JSON parse fails', () => {
      globalThis.sessionStorage.setItem('currentTabLock', 'invalid-json');
      const lock = (service as any).getCurrentTabLock();
      expect(lock).toBeNull();
    });

    it('should return null when platform is not browser', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          MatDialog,
          { provide: PLATFORM_ID, useValue: 'server' }
        ]
      });
      const serverService = TestBed.inject(LockUtilsService);
      const lock = (serverService as any).getCurrentTabLock();
      expect(lock).toBeNull();
    });
  });

  describe('clearLockOnTabClose', () => {
    it('should clear lock when tab closes and it is the last tab', () => {
      service.registerLockOwner(11, 'COMPANY' as any);
      const registerCall = (globalThis.localStorage.setItem as jest.Mock).mock.calls.find(
        call => call[0] === 'activeLocks'
      );
      const registeredLocks = JSON.parse(registerCall[1]);
      const instanceId = registeredLocks['11_COMPANY'].tabIds[0];
      
      jest.spyOn(service as any, 'getOrCreateTabId').mockReturnValue(mockTabId);
      jest.spyOn(service as any, 'getOrCreateTabInstanceId').mockReturnValue(instanceId);
      
      const lockService = TestBed.inject(LockService);
      const deactivateSpy = jest.spyOn(lockService, 'deactivateLock').mockReturnValue(of(void 0));
      
      (service as any).clearLockOnTabClose();
      
      const activeLocksCalls = (globalThis.localStorage.setItem as jest.Mock).mock.calls.filter(
        call => call[0] === 'activeLocks'
      );
      activeLocksCalls.at(-1);
      expect(deactivateSpy).toHaveBeenCalled();
    });

    it('should not clear lock when not in browser', () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          MatDialog,
          { provide: PLATFORM_ID, useValue: 'server' }
        ]
      });
      const serverService = TestBed.inject(LockUtilsService);
      (serverService as any).clearLockOnTabClose();
      expect(globalThis.localStorage.setItem).not.toHaveBeenCalled();
    });

    it('should not clear lock when no current tab lock', () => {
      (service as any).clearLockOnTabClose();
      expect(globalThis.localStorage.setItem).not.toHaveBeenCalled();
    });

    it('should not clear lock when tabId does not match', () => {
      globalThis.sessionStorage.setItem('currentTabLock', JSON.stringify({
        tabId: 'different-tab-id',
        instanceId: 'inst1',
        resourceId: 12,
        resourceType: 'COMPANY'
      }));
      jest.spyOn(service as any, 'getOrCreateTabId').mockReturnValue(mockTabId);
      (service as any).clearLockOnTabClose();
      expect(globalThis.localStorage.setItem).not.toHaveBeenCalled();
    });

    it('should handle case when lockInfo does not exist', () => {
      globalThis.sessionStorage.setItem('currentTabLock', JSON.stringify({
        tabId: mockTabId,
        instanceId: 'inst1',
        resourceId: 13,
        resourceType: 'COMPANY'
      }));
      jest.spyOn(service as any, 'getOrCreateTabId').mockReturnValue(mockTabId);
      (service as any).clearLockOnTabClose();
      expect(globalThis.sessionStorage.removeItem).toHaveBeenCalledWith('currentTabLock');
    });

    it('should not deactivate lock when other tabs still have it', () => {
      service.registerLockOwner(14, 'COMPANY' as any);
      const registerCall = (globalThis.localStorage.setItem as jest.Mock).mock.calls.find(
        call => call[0] === 'activeLocks'
      );
      const registeredLocks = JSON.parse(registerCall[1]);
      const instanceId = registeredLocks['14_COMPANY'].tabIds[0];
      
      registeredLocks['14_COMPANY'].tabIds.push('other-instance-id');
      globalThis.localStorage.setItem('activeLocks', JSON.stringify(registeredLocks));
      
      jest.spyOn(service as any, 'getOrCreateTabId').mockReturnValue(mockTabId);
      jest.spyOn(service as any, 'getOrCreateTabInstanceId').mockReturnValue(instanceId);
      
      const lockService = TestBed.inject(LockService);
      const deactivateSpy = jest.spyOn(lockService, 'deactivateLock').mockReturnValue(of(void 0));
      
      (service as any).clearLockOnTabClose();
      
      expect(deactivateSpy).not.toHaveBeenCalled();
    });

    it('should handle deactivateLock error gracefully', () => {
      service.registerLockOwner(15, 'COMPANY' as any);
      const registerCall = (globalThis.localStorage.setItem as jest.Mock).mock.calls.find(
        call => call[0] === 'activeLocks'
      );
      const registeredLocks = JSON.parse(registerCall[1]);
      const instanceId = registeredLocks['15_COMPANY'].tabIds[0];
      
      jest.spyOn(service as any, 'getOrCreateTabId').mockReturnValue(mockTabId);
      jest.spyOn(service as any, 'getOrCreateTabInstanceId').mockReturnValue(instanceId);
      
      const lockService = TestBed.inject(LockService);
      jest.spyOn(lockService, 'deactivateLock').mockReturnValue(throwError(() => new Error('Test error')));
      
      expect(() => (service as any).clearLockOnTabClose()).not.toThrow();
    });

    it('should use instanceId from currentTabLock when available', () => {
      service.registerLockOwner(16, 'COMPANY' as any);
      const registerCall = (globalThis.localStorage.setItem as jest.Mock).mock.calls.find(
        call => call[0] === 'activeLocks'
      );
      const registeredLocks = JSON.parse(registerCall[1]);
      const instanceId = registeredLocks['16_COMPANY'].tabIds[0];
      
      globalThis.sessionStorage.setItem('currentTabLock', JSON.stringify({
        tabId: mockTabId,
        instanceId: instanceId,
        resourceId: 16,
        resourceType: 'COMPANY'
      }));
      
      jest.spyOn(service as any, 'getOrCreateTabId').mockReturnValue(mockTabId);
      
      const lockService = TestBed.inject(LockService);
      jest.spyOn(lockService, 'deactivateLock').mockReturnValue(of(void 0));
      
      (service as any).clearLockOnTabClose();
      
      expect(lockService.deactivateLock).toHaveBeenCalled();
    });
  });

  describe('setupRefreshDetection', () => {
    it('should not add listener twice', () => {
      const addEventListenerSpy = jest.spyOn(globalThis, 'addEventListener');
      addEventListenerSpy.mockClear();
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          MatDialog,
          { provide: PLATFORM_ID, useValue: 'browser' }
        ]
      });
      TestBed.inject(LockUtilsService);
      
      const beforeunloadCalls = addEventListenerSpy.mock.calls.filter(
        call => call[0] === 'beforeunload'
      );
      expect(beforeunloadCalls.length).toBeLessThanOrEqual(1);
    });

    it('should not setup when platform is not browser', () => {
      const addEventListenerSpy = jest.spyOn(globalThis, 'addEventListener');
      addEventListenerSpy.mockClear();
      
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          provideHttpClient(),
          provideHttpClientTesting(),
          MatDialog,
          { provide: PLATFORM_ID, useValue: 'server' }
        ]
      });
      TestBed.inject(LockUtilsService);
      
      const beforeunloadCalls = addEventListenerSpy.mock.calls.filter(
        call => call[0] === 'beforeunload'
      );
      expect(beforeunloadCalls.length).toBe(0);
    });
  });
});
