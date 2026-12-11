import { Pipe, PipeTransform } from '@angular/core';
import { IRuleAggregation } from 'app/shared/models/rule-aggregation.model';

@Pipe({
    name: 'paxRuleChange',
    standalone: true
})
export class PaxRuleChangePipe implements PipeTransform {
    constructor() { }

    transform(aggregationRule: IRuleAggregation, changedAggregations: IRuleAggregation[]): boolean {
        if (!changedAggregations || !aggregationRule) {
            return false;
        }
        return (
            !!changedAggregations.length &&
            changedAggregations.some(agg => this.isTheSameAggregation(agg, aggregationRule))
        );
    }

    isTheSameAggregation(agg: IRuleAggregation, aggregationRule: IRuleAggregation): boolean {
        const sameOperationSameTerminalSameTerminalPassengerType: boolean =
            agg?.operation?.id === aggregationRule?.operation?.id &&
            agg?.terminal?.id === aggregationRule?.terminal?.id &&
            agg.terminalPassengerType === aggregationRule.terminalPassengerType;

        if (aggregationRule?.company?.id) {
            return agg?.company?.id === aggregationRule?.company?.id && sameOperationSameTerminalSameTerminalPassengerType;
        } else {
            return agg?.company === null && aggregationRule?.company === null && sameOperationSameTerminalSameTerminalPassengerType;
        }
    }
}
