import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { SelectionService } from 'app/shared/services/selection.service';

@Component({
  selector: 'app-clear-selection',
  standalone: true,
  imports: [MatTooltip, MatButton, FontAwesomeModule],
  templateUrl: './clear-selection.component.html',
  styleUrl: './clear-selection.component.scss'
})
export class ClearSelectionComponent {
  selectionService = inject(SelectionService);

  readonly CLEAR_ICON_TOOLTIP = 'Clear Selections';

  clearSelections(): void {
    this.selectionService.clearSelections();
  }
}
