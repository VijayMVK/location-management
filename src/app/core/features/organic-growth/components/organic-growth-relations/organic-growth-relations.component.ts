import { Component, input } from '@angular/core';
import { ILocationRelationsObject } from 'app/shared/models/location-relation-object.model';
import { OrganicGrowthChildDisplayPipe } from 'app/core/features/organic-growth/pipes/organic-growth-child-display.pipe';

@Component({
  selector: 'app-organic-growth-relations',
  standalone: true,
  imports: [OrganicGrowthChildDisplayPipe],
  templateUrl: './organic-growth-relations.component.html',
  styleUrl: './organic-growth-relations.component.scss'
})
export class OrganicGrowthRelationsComponent {
  relations = input.required<ILocationRelationsObject>();

}
