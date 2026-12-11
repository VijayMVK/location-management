import { Component, input, output } from '@angular/core';
import { IReason } from 'app/shared/models/organic-growth-general-info.model';
import { ReasonDirection } from 'app/shared/enums/organic-growth-reason-direction.enum';
import { AccordionModule } from 'primeng/accordion';

@Component({
  selector: 'app-organic-growth-reasons-list',
  standalone: true,
  imports: [AccordionModule],
  templateUrl: './organic-growth-reasons-list.component.html',
  styleUrl: './organic-growth-reasons-list.component.scss'
})
export class OrganicGrowthReasonsListComponent {
  reasons = input.required<IReason[]>();
  direction = input.required<ReasonDirection>();

  reasonSelect = output<IReason>();

  onSelect(reason: IReason): void {
    this.reasonSelect.emit(reason);
  }
}
