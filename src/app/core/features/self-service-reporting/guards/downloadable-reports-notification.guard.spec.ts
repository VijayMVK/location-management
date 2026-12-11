import { TestBed } from '@angular/core/testing';
import { DownloadableReportsNotificationGuard } from './downloadable-reports-notification.guard';
import { SelfServiceReportingService } from 'app/core/services';

describe('DownloadableReportsNotificationGuard', () => {
    let guard: DownloadableReportsNotificationGuard;
    let mockSelfService: { isNotification: boolean; clearNotificationOn: () => void };

    beforeEach(() => {
        mockSelfService = {
            isNotification: true,
            clearNotificationOn: () => {
                mockSelfService.isNotification = false;
            }
        };

        TestBed.configureTestingModule({
            providers: [
                DownloadableReportsNotificationGuard,
                { provide: SelfServiceReportingService, useValue: mockSelfService }
            ]
        });

        guard = TestBed.inject(DownloadableReportsNotificationGuard);
    });

    it('should clear notification and allow activation', () => {
        expect(guard.canActivate()).toBe(true);
        expect(mockSelfService.isNotification).toBe(false);
    });
});
