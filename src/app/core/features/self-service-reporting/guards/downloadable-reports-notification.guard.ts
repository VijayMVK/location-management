import { Injectable, inject } from '@angular/core';
import { CanActivate } from '@angular/router';
import { SelfServiceReportingService } from 'app/core/services';

@Injectable({
    providedIn: 'root'
})
export class DownloadableReportsNotificationGuard implements CanActivate {
    private readonly selfService = inject(SelfServiceReportingService);

    canActivate(): boolean {
        this.selfService.clearNotificationOn();
        return true;
    }
}
