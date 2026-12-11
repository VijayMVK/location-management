import { DestroyRef, Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterStateSnapshot } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { LockDialog } from 'app/shared/components/lock-dialog/lock-dialog.component';
import { timer, switchMap } from 'rxjs';
import { LockService } from './lock.service';
import { RESOURCE_TYPE } from 'app/shared/enums/resource-type-enum';
import { IActivateLockParams } from 'app/shared/models/activate-lock-params.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { blurActiveElement } from 'app/shared/utils/focus.util';

interface LockInfo {
  resourceId: number;
  resourceType: RESOURCE_TYPE;
  tabIds: string[];
  tabId?: string;
  instanceId?: string; 
}

@Injectable({
  providedIn: 'root'
})
export class LockUtilsService {
  private readonly dialog = inject(MatDialog);
  private readonly lockService = inject(LockService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly dialogWidth = '500px';
  private readonly REFRESH_FLAG_KEY = 'isPageRefreshing';
  private readonly TAB_ID_KEY = 'lockTabId';
  private readonly LOCK_OWNER_KEY = 'activeLockOwner';
  private readonly ACTIVE_LOCKS_KEY = 'activeLocks';
  private readonly CURRENT_TAB_LOCK_KEY = 'currentTabLock';
  private readonly platformId = inject(PLATFORM_ID);
  private refreshListenerAdded = false;
  private tabInstanceId: string | null = null;

  constructor() {
    this.setupRefreshDetection();
  }

  displayLockMessage(message: string): void {
    blurActiveElement();
    this.dialog.open(LockDialog, {
      data: {
        message
      },
      width: this.dialogWidth,
      autoFocus: false,
      restoreFocus: false
    });
  }

  listenToLockExtension(resourceId: number, resourceType: RESOURCE_TYPE): void {
    const params: IActivateLockParams = {resourceId, resourceType};
    timer(0, 29 * 60 * 1000)
      .pipe(switchMap(() => this.lockService.activateLock(params)), takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  registerLockOwner(resourceId: number, resourceType: RESOURCE_TYPE): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const currentTabId = this.getOrCreateTabId();
    const currentTabInstanceId = this.getOrCreateTabInstanceId();
    const lockKey = this.getLockKey(resourceId, resourceType);
    const activeLocks = this.getActiveLocks();
    if (!activeLocks[lockKey]) {
      activeLocks[lockKey] = {
        resourceId,
        resourceType,
        tabIds: []
      };
    }
    if (!activeLocks[lockKey].tabIds.includes(currentTabInstanceId)) {
      activeLocks[lockKey].tabIds.push(currentTabInstanceId);
    }
    localStorage.setItem(this.ACTIVE_LOCKS_KEY, JSON.stringify(activeLocks));
    const currentTabLock = {
      tabId: currentTabId,
      instanceId: currentTabInstanceId,
      resourceId,
      resourceType,
      timestamp: Date.now()
    };
    sessionStorage.setItem(this.CURRENT_TAB_LOCK_KEY, JSON.stringify(currentTabLock));

    const owner = {
      tabId: currentTabId,
      resourceId,
      resourceType,
      timestamp: Date.now()
    };
    localStorage.setItem(this.LOCK_OWNER_KEY, JSON.stringify(owner));
  }

  isCurrentTabLockOwner(resourceId: number, resourceType: RESOURCE_TYPE): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }

    const currentTabInstanceId = this.getOrCreateTabInstanceId();
    const lockKey = this.getLockKey(resourceId, resourceType);
    const activeLocks = this.getActiveLocks();
    const lockInfo = activeLocks[lockKey];
    return lockInfo?.tabIds.includes(currentTabInstanceId) ?? false;
  }

  clearLockOwner(resourceId: number, resourceType: RESOURCE_TYPE): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }
    const currentTabInstanceId = this.getOrCreateTabInstanceId();
    const lockKey = this.getLockKey(resourceId, resourceType);
    const activeLocks = this.getActiveLocks();
    const lockInfo = activeLocks[lockKey];
    if (!lockInfo) {
      return false;
    }
    const wasLastTab = lockInfo.tabIds.length === 1 && lockInfo.tabIds[0] === currentTabInstanceId;
    lockInfo.tabIds = lockInfo.tabIds.filter(instanceId => instanceId !== currentTabInstanceId);
    if (lockInfo.tabIds.length === 0) {
      delete activeLocks[lockKey];

      const owner = this.getStoredLockOwner();
      if (owner?.resourceId === resourceId &&
        owner?.resourceType === resourceType) {
        localStorage.removeItem(this.LOCK_OWNER_KEY);
      }
    }
    localStorage.setItem(this.ACTIVE_LOCKS_KEY, JSON.stringify(activeLocks));
    const currentTabLock = this.getCurrentTabLock();
    if (currentTabLock?.resourceId === resourceId &&
      currentTabLock?.resourceType === resourceType) {
      sessionStorage.removeItem(this.CURRENT_TAB_LOCK_KEY);
    }
    return wasLastTab;
  }

  hasActiveLock(): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }
    const activeLocks = this.getActiveLocks();
    return Object.keys(activeLocks).length > 0;
  }

  hasActiveLockOwnedByOtherTab(): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }

    const currentTabId = this.getOrCreateTabId();
    const activeLocks = this.getActiveLocks();
    for (const lockKey in activeLocks) {
      const lockInfo = activeLocks[lockKey];
      if (lockInfo.tabIds.some(tabId => tabId !== currentTabId)) {
        return true;
      }
    }
    return false;
  }

  private getStoredLockOwner(): {tabId: string; resourceId: number; resourceType: RESOURCE_TYPE} | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    const raw = localStorage.getItem(this.LOCK_OWNER_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  private getActiveLocks(): Record<string, LockInfo> {
    if (!isPlatformBrowser(this.platformId)) {
      return {};
    }
    const raw = localStorage.getItem(this.ACTIVE_LOCKS_KEY);
    if (!raw) {
      return {};
    }
    try {
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }

  private getLockKey(resourceId: number, resourceType: RESOURCE_TYPE): string {
    return `${resourceId}_${resourceType}`;
  }

  private getOrCreateTabId(): string {
    if (!isPlatformBrowser(this.platformId)) {
      return '';
    }

    let tabId = sessionStorage.getItem(this.TAB_ID_KEY);
    if (!tabId) {
      tabId = this.generateUniqueTabId();
      sessionStorage.setItem(this.TAB_ID_KEY, tabId);
    }

    return tabId;
  }

  private getOrCreateTabInstanceId(): string {
    if (!isPlatformBrowser(this.platformId)) {
      return '';
    }
    if (this.tabInstanceId) {
      return this.tabInstanceId;
    }
    const tabId = this.getOrCreateTabId();
    const dateTimestamp = Date.now();
    const perfTimestamp = performance?.now
      ? Math.floor(performance.now() * 1000).toString(36)
      : '0';
    const instanceId = `${tabId}_${dateTimestamp}_${perfTimestamp}`;
    this.tabInstanceId = instanceId;
    return instanceId;
  }

  private generateUniqueTabId(): string {
    if (crypto.randomUUID) {
      return crypto.randomUUID();
    } else if (crypto.getRandomValues) {
      const buf = new Uint8Array(16);
      crypto.getRandomValues(buf);
      return Array.from(buf, x => x.toString(16).padStart(2, '0')).join('');
    } else {
      const timestamp = Date.now().toString(36);
      const perfTimestamp = performance?.now
        ? performance.now().toString(36).replace('.', '')
        : '';
      return `${timestamp}${perfTimestamp}`;
    }
  }

  /**
   * Sets up detection for page refresh/reload
   * Uses beforeunload event to set a flag in sessionStorage
   */
  private setupRefreshDetection(): void {
    if (!isPlatformBrowser(this.platformId) || this.refreshListenerAdded) {
      return;
    }

    this.refreshListenerAdded = true;
    globalThis.addEventListener('beforeunload', () => {
      sessionStorage.setItem(this.REFRESH_FLAG_KEY, 'true');
      this.clearLockOnTabClose();
    });
  }

  private getCurrentTabLock(): LockInfo | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    const raw = sessionStorage.getItem(this.CURRENT_TAB_LOCK_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  private clearLockOnTabClose(): void {
    if (!this.isInBrowser() || !this.hasCurrentTabLock()) {
      return;
    }
    const currentTabLock = this.getCurrentTabLock();
    const currentTabId = this.getOrCreateTabId();
    if (!this.isOwnerTab(currentTabLock, currentTabId)) {
      return;
    }
    const lockKey = this.getLockKey(currentTabLock.resourceId, currentTabLock.resourceType);
    const activeLocks = this.getActiveLocks();
    const lockInfo = activeLocks[lockKey];
    if (!lockInfo) {
      this.clearCurrentTabLock();
      return;
    }
    this.updateLockInfo(lockInfo, currentTabLock, currentTabId);
    if (lockInfo.tabIds.length === 0) {
      this.cleanupEmptyLock(lockKey, currentTabLock);
    }
    localStorage.setItem(this.ACTIVE_LOCKS_KEY, JSON.stringify(activeLocks));
    this.clearCurrentTabLock();
  }

  private isInBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  private hasCurrentTabLock(): boolean {
    return !!this.getCurrentTabLock();
  }

  private isOwnerTab(lock: LockInfo, tabId: string): boolean {
    return lock.tabId === tabId;
  }

  private updateLockInfo(
    lockInfo: LockInfo,
    currentTabLock: LockInfo,
    currentTabId: string
  ): void {
    const idToRemove = currentTabLock.instanceId || currentTabId;
    lockInfo.tabIds = lockInfo.tabIds.filter(id => id !== idToRemove);
  }

  private clearCurrentTabLock(): void {
    sessionStorage.removeItem(this.CURRENT_TAB_LOCK_KEY);
  }

  private cleanupEmptyLock(lockKey: string, currentTabLock: LockInfo): void {
    const activeLocks = this.getActiveLocks();
    delete activeLocks[lockKey];
    this.clearLockOwnerIfMatches(currentTabLock);
    this.deactivateBackendLock(currentTabLock);
  }

  private clearLockOwnerIfMatches(currentTabLock: LockInfo): void {
    const owner = this.getStoredLockOwner();
    if (
      owner?.resourceId === currentTabLock.resourceId &&
      owner?.resourceType === currentTabLock.resourceType
    ) {
      localStorage.removeItem(this.LOCK_OWNER_KEY);
    }
  }

  private deactivateBackendLock(lock: LockInfo): void {
    if (!lock?.resourceType) {
      return;
    }
    this.lockService.deactivateLock({ resourceType: lock.resourceType }).subscribe();
  }

   // Checks if the current navigation is due to a page refresh
  isPageRefresh(nextState: RouterStateSnapshot | null | undefined): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }

    // If nextState is null or undefined, it's likely a page refresh
    if (!nextState) {
      return true;
    }

    // Check sessionStorage flag set during beforeunload
    const isRefreshing = sessionStorage.getItem(this.REFRESH_FLAG_KEY) === 'true';
    return isRefreshing;
  }

  isPageRefreshInProgress(): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }

    return sessionStorage.getItem(this.REFRESH_FLAG_KEY) === 'true';
  }

  clearRefreshFlag(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const storage = (globalThis as any).sessionStorage;
    try {
      storage?.removeItem?.(this.REFRESH_FLAG_KEY);
    } catch {
      // ignore failures caused by unavailable storage
    }
  }
}
