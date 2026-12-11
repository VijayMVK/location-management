import { Injectable, inject } from '@angular/core';
import { ModuleConfig } from 'app/core/components/alert/alert-config';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  CONFIG_OPTIONS: ModuleConfig;

  constructor() {
    const moduleConfig = inject(ModuleConfig);

    this.CONFIG_OPTIONS = {
      ...new ModuleConfig(),
      ...moduleConfig
    };
  }

  getConfig(): ModuleConfig {
    return this.CONFIG_OPTIONS;
  }
}
