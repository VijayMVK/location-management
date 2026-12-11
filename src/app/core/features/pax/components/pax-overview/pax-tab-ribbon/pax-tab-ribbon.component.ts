import { Component, OnInit, signal } from '@angular/core';
import { PaxOverviewParamsService } from '../../../services/pax-overview-params.service';
import { PaxRuleVisualizationComponent } from '../pax-rule-visualization/pax-rule-visualization.component';
import { PaxTabRibbonBaseComponent } from './pax-tab-ribbon-base/pax-tab-ribbon-base.component';

@Component({
	selector: 'jhi-pax-tab-ribbon-export-rule-config',
	templateUrl: './pax-tab-ribbon.component.html',
	styleUrls: ['../../../pax-management.scss'],
	standalone: true,
	imports: [PaxTabRibbonBaseComponent, PaxRuleVisualizationComponent],
})
export class PaxTabRibbonComponent extends PaxTabRibbonBaseComponent implements OnInit {
	canViewRuleConfig = signal<boolean>(false);

	ngOnInit(): void {
		this.canViewRuleConfig.set(
			!PaxOverviewParamsService.getIsPaxByDestinationByTerminalParam(this.paxDataType),
		);
	}
}
