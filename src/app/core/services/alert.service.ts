import { Injectable, NgZone, SecurityContext, inject } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { IAlert } from 'app/shared/models/alert.model';
import { ConfigService } from './config.service';


@Injectable({ providedIn: 'root' })
export class AlertService {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly configService = inject(ConfigService);
  private readonly ngZone = inject(NgZone);

  private alertId: number;
  private readonly alerts: IAlert[];
  private readonly timeout: number;

  constructor() {
    const config = this.configService.getConfig();
    this.alertId = 0;
    this.alerts = [];
    this.timeout = config.alertTimeout;
  }

  clear() {
    this.alerts.splice(0, this.alerts.length);
  }

  get(): IAlert[] {
    return this.alerts;
  }

  success(msg: string, params?: any, position?: string, className?: string): IAlert {
    return this.addAlert(
      {
        type: 'success',
        msg,
        params,
        timeout: this.timeout,
        position,
        className
      },
      []
    );
  }

  error(msg: string, params?: any, position?: string): IAlert {
    return this.addAlert(
      {
        type: 'danger',
        msg,
        params,
        timeout: this.timeout,
        position
      },
      []
    );
  }

  warning(msg: string, params?: any, position?: string): IAlert {
    return this.addAlert(
      {
        type: 'warning',
        msg,
        params,
        timeout: this.timeout,
        position
      },
      []
    );
  }

  info(msg: string, params?: any, position?: string): IAlert {
    return this.addAlert(
      {
        type: 'info',
        msg,
        params,
        timeout: this.timeout,
        position
      },
      []
    );
  }

  addAlert(alertOptions: IAlert, extAlerts: IAlert[]): IAlert {
    alertOptions.id = this.alertId++;
    const alert = this.factory(alertOptions);
    if (alertOptions.timeout && alertOptions.timeout > 0) {
      this.ngZone.runOutsideAngular(() => {
        setTimeout(() => {
          this.ngZone.run(() => {
            this.closeAlert(alertOptions.id, extAlerts);
          });
        }, alertOptions.timeout);
      });
    }
    return alert;
  }

  closeAlert(id: number, extAlerts?: IAlert[]): IAlert[] {
    const thisAlerts: IAlert[] = extAlerts && extAlerts.length > 0 ? extAlerts : this.alerts;
    return this.closeAlertByIndex(thisAlerts.map(e => e.id).indexOf(id), thisAlerts);
  }

  closeAlertByIndex(index: number, thisAlerts: IAlert[]): IAlert[] {
    return thisAlerts.splice(index, 1);
  }

  private factory(alertOptions: IAlert): IAlert {
    const alert: IAlert = {
      type: alertOptions.type,
      msg: this.sanitizer.sanitize(SecurityContext.HTML, alertOptions.msg),
      id: alertOptions.id,
      timeout: alertOptions.timeout,
      toast: alertOptions.toast,
      position: alertOptions.position ? alertOptions.position : 'top right',
      className: alertOptions.className,
      scoped: alertOptions.scoped,
      close: (alerts: IAlert[]) => this.closeAlert(alertOptions.id, alerts)
    };
    if (!alert.scoped) {
      this.alerts.push(alert);
    }
    return alert;
  }
}
