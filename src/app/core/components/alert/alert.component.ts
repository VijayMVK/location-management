import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { AlertService } from 'app/core/services/alert.service';
import { NgClass } from '@angular/common';
import { NgbAlert } from '@ng-bootstrap/ng-bootstrap';

@Component({
    selector: 'lm-jhi-alert',
    template: `
        <div class="alerts" role="alert">
          @for (alert of alerts; track alert) {
            <div [ngClass]="setClasses(alert)">
              @if (alert && alert.type && alert.msg) {
                <ngb-alert [type]="alert.type" (close)="alert.close(alerts)">
                  <pre [innerHTML]="alert.msg"></pre>
                </ngb-alert>
              }
            </div>
          }
        </div>
        `,
    styleUrls: ['./alert.component.scss'],
    standalone: true,
    imports: [NgClass, NgbAlert]
})
export class JhiAlertComponent implements OnInit, OnDestroy {
    private readonly alertService = inject(AlertService);

    alerts: any[];

    ngOnInit() {
        this.alerts = this.alertService.get();
    }

    setClasses(alert) {
        return {
            toast: !!alert.toast,
            [alert.position]: true,
            [alert.className]: !!alert.className
        };
    }

    ngOnDestroy() {
        this.alerts = [];
    }
}
