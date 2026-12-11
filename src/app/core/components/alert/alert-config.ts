import {Injectable} from '@angular/core';

export const ALERT_TIMEOUT = 5000;

@Injectable({
    providedIn: 'root'
})
export class ModuleConfig {
    alertTimeout: number = ALERT_TIMEOUT;
}
