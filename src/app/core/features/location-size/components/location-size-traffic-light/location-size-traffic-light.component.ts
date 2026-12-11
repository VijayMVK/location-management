import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { DATA_ACCURACY_STATUS } from 'app/shared/constants/location-size-data-accuracy-status.constants';
import { MatTooltip } from '@angular/material/tooltip';

@Component({
  selector: 'app-location-size-traffic-light',
  templateUrl: './location-size-traffic-light.component.html',
  styleUrls: ['./../../location-size.scss'],
  standalone: true,
  imports: [MatTooltip],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LocationSizeTrafficLightComponent {
  @Input() tooltip: string;
  DATA_ACCURACY_STATUS = DATA_ACCURACY_STATUS;
}
