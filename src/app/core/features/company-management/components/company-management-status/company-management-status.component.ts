import { Component, Input, inject } from '@angular/core';
import { HelperService } from 'app/core/services/helper.service';
import { MatIcon } from '@angular/material/icon';
import { MatButton } from '@angular/material/button';
import { StatusPipe } from '../../../../../shared/pipes/status.pipe';

@Component({
    selector: 'app-company-management-status',
    templateUrl: './company-management-status.component.html',
    styleUrls: ['./../../company-management.scss'],
    standalone: true,
    imports: [MatIcon, MatButton, StatusPipe]
})
export class CompanyManagementStatusComponent {
  private readonly helperService = inject(HelperService);

  @Input() companyId: number;
  @Input() companyStatus: string;
  @Input() expandedTabs: boolean[];

  togglePanels(newValue: boolean): void {
    this.helperService.togglePanels(newValue, this.expandedTabs);
  }
}
