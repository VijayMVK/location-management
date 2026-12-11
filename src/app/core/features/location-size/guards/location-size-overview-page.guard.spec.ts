import {TestBed} from '@angular/core/testing';
import {ActivatedRouteSnapshot, RouterStateSnapshot} from '@angular/router';
import {MatDialog, MatDialogRef} from '@angular/material/dialog';
import {of} from 'rxjs';
import {LocationSizeOverviewPageGuard} from './location-size-overview-page.guard';
import {LocationSizeOverviewComponent} from 'app/core/features/location-size/components/location-size-overview.component';
import {RIGHT_PANEL_OPENING_MODS} from 'app/shared/constants/right-panel-opening-mods.constants';
import { DiscardChangesDialogComponent } from 'app/shared/components/discard-changes-dialog/discard-changes-dialog.component';
import * as focusUtil from 'app/shared/utils/focus.util';

describe('LocationSizeOverviewPageGuard', () => {
    let guard: LocationSizeOverviewPageGuard;
    let mockDialog: Partial<MatDialog>;
    let mockComponent: Partial<LocationSizeOverviewComponent>;
    let mockCurrentRoute: ActivatedRouteSnapshot;
    let mockCurrentState: RouterStateSnapshot;
    let mockNextState: RouterStateSnapshot;

    beforeEach(() => {
        jest.spyOn(focusUtil, 'blurActiveElement').mockImplementation(() => undefined);
        mockDialog = {
            open: jest.fn()
        };

        mockComponent = {
            deactivateLock: jest.fn(),
            dialog: mockDialog as MatDialog,
            dialogWidth: '500px',
            location: null,
            openingMode: null,
            period: null
        };

        mockCurrentRoute = {} as ActivatedRouteSnapshot;
        mockCurrentState = { url: '/current' } as RouterStateSnapshot;
        mockNextState = { url: '/next' } as RouterStateSnapshot;

        TestBed.configureTestingModule({
            providers: [LocationSizeOverviewPageGuard]
        });

        guard = TestBed.inject(LocationSizeOverviewPageGuard);
    });

    describe('canDeactivate', () => {
        it('should return true when component.location is null', () => {
            mockComponent.location = null;

            const result = guard.canDeactivate(mockComponent as LocationSizeOverviewComponent, mockCurrentRoute, mockCurrentState, mockNextState);

            expect(result).toBe(true);
        });

        it('should return true when component.location is undefined', () => {
            mockComponent.location = undefined;

            const result = guard.canDeactivate(mockComponent as LocationSizeOverviewComponent, mockCurrentRoute, mockCurrentState, mockNextState);

            expect(result).toBe(true);
        });

        it('should return true when openingMode is not EDIT', () => {
            mockComponent.location = { locationId: 1 };
            mockComponent.openingMode = RIGHT_PANEL_OPENING_MODS.VIEW;
            mockComponent.period = new Date();

            const result = guard.canDeactivate(mockComponent as LocationSizeOverviewComponent, mockCurrentRoute, mockCurrentState, mockNextState);

            expect(result).toBe(true);
        });

        it('should return true when component.period is null', () => {
            mockComponent.location = { locationId: 1 };
            mockComponent.openingMode = RIGHT_PANEL_OPENING_MODS.EDIT;
            mockComponent.period = null;

            const result = guard.canDeactivate(mockComponent as LocationSizeOverviewComponent, mockCurrentRoute, mockCurrentState, mockNextState);

            expect(result).toBe(true);
        });

        it('should return true when component.period is undefined', () => {
            mockComponent.location = { locationId: 1 };
            mockComponent.openingMode = RIGHT_PANEL_OPENING_MODS.EDIT;
            mockComponent.period = undefined;

            const result = guard.canDeactivate(mockComponent as LocationSizeOverviewComponent, mockCurrentRoute, mockCurrentState, mockNextState);

            expect(result).toBe(true);
        });

        it('should return true when nextState.url is /login', () => {
            mockComponent.location = { locationId: 1 };
            mockComponent.openingMode = RIGHT_PANEL_OPENING_MODS.EDIT;
            mockComponent.period = new Date();
            mockNextState.url = '/login';

            const result = guard.canDeactivate(mockComponent as LocationSizeOverviewComponent, mockCurrentRoute, mockCurrentState, mockNextState);

            expect(result).toBe(true);
        });

        it('should return true when all conditions are met for immediate return', () => {
            mockComponent.location = { locationId: 1 };
            mockComponent.openingMode = RIGHT_PANEL_OPENING_MODS.EDIT;
            mockComponent.period = new Date();
            mockNextState.url = '/login';

            const result = guard.canDeactivate(mockComponent as LocationSizeOverviewComponent, mockCurrentRoute, mockCurrentState, mockNextState);

            expect(result).toBe(true);
        });

        it('should open dialog and return Promise when conditions require confirmation', (done) => {
            mockComponent.location = { locationId: 1 };
            mockComponent.openingMode = RIGHT_PANEL_OPENING_MODS.EDIT;
            mockComponent.period = new Date();
            mockNextState.url = '/some-other-page';

            const mockDialogRef = {
                afterClosed: () => of(true)
            } as Partial<MatDialogRef<unknown>>;
            (mockDialog.open as jest.Mock).mockReturnValue(mockDialogRef);

            const result = guard.canDeactivate(mockComponent as LocationSizeOverviewComponent, mockCurrentRoute, mockCurrentState, mockNextState);

            expect(result).toBeInstanceOf(Promise);
            expect(focusUtil.blurActiveElement).toHaveBeenCalled();
            expect(mockDialog.open).toHaveBeenCalledWith(DiscardChangesDialogComponent, {
                width: '500px',
                autoFocus: false,
                restoreFocus: false
            });

            (result as Promise<boolean>).then((resolvedResult) => {
                expect(resolvedResult).toBe(true);
                expect(mockComponent.deactivateLock).toHaveBeenCalled();
                done();
            });
        });

        it('should call deactivateLock when user confirms leaving page', (done) => {
            mockComponent.location = { locationId: 1 };
            mockComponent.openingMode = RIGHT_PANEL_OPENING_MODS.EDIT;
            mockComponent.period = new Date();
            mockNextState.url = '/some-other-page';

            const mockDialogRef = {
                afterClosed: () => of(true)
            } as Partial<MatDialogRef<unknown>>;
            (mockDialog.open as jest.Mock).mockReturnValue(mockDialogRef);

            const result = guard.canDeactivate(mockComponent as LocationSizeOverviewComponent, mockCurrentRoute, mockCurrentState, mockNextState);

            (result as Promise<boolean>).then((resolvedResult) => {
                expect(resolvedResult).toBe(true);
                expect(mockComponent.deactivateLock).toHaveBeenCalled();
                done();
            });
        });

        it('should not call deactivateLock when user cancels leaving page', (done) => {
            mockComponent.location = { locationId: 1 };
            mockComponent.openingMode = RIGHT_PANEL_OPENING_MODS.EDIT;
            mockComponent.period = new Date();
            mockNextState.url = '/some-other-page';

            const mockDialogRef = {
                afterClosed: () => of(false)
            } as Partial<MatDialogRef<unknown>>;
            (mockDialog.open as jest.Mock).mockReturnValue(mockDialogRef);

            const result = guard.canDeactivate(mockComponent as LocationSizeOverviewComponent, mockCurrentRoute, mockCurrentState, mockNextState);

            (result as Promise<boolean>).then((resolvedResult) => {
                expect(resolvedResult).toBe(false);
                expect(mockComponent.deactivateLock).not.toHaveBeenCalled();
                done();
            });
        });

        it('should handle dialog response correctly', (done) => {
            mockComponent.location = { locationId: 1 };
            mockComponent.openingMode = RIGHT_PANEL_OPENING_MODS.EDIT;
            mockComponent.period = new Date();
            mockNextState.url = '/some-other-page';

            const mockDialogRef = {
                afterClosed: () => of(false)
            } as Partial<MatDialogRef<unknown>>;
            (mockDialog.open as jest.Mock).mockReturnValue(mockDialogRef);

            const result = guard.canDeactivate(mockComponent as LocationSizeOverviewComponent, mockCurrentRoute, mockCurrentState, mockNextState);

            (result as Promise<boolean>).then((resolvedResult) => {
                expect(resolvedResult).toBe(false);
                done();
            });
        });

        it('should use component.dialogWidth for dialog configuration', () => {
            mockComponent.location = { locationId: 1 };
            mockComponent.openingMode = RIGHT_PANEL_OPENING_MODS.EDIT;
            mockComponent.period = new Date();
            mockNextState.url = '/some-other-page';
            mockComponent.dialogWidth = '600px';

            const mockDialogRef = {
                afterClosed: () => of(true)
            } as Partial<MatDialogRef<unknown>>;
            (mockDialog.open as jest.Mock).mockReturnValue(mockDialogRef);

            guard.canDeactivate(mockComponent as LocationSizeOverviewComponent, mockCurrentRoute, mockCurrentState, mockNextState);

            expect(mockDialog.open).toHaveBeenCalledWith(DiscardChangesDialogComponent, {
                width: '600px',
                autoFocus: false,
                restoreFocus: false
            });
        });
    });
});
