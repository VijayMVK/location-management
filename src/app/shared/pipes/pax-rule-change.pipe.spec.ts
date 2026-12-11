import { IRuleAggregation } from 'app/shared/models/rule-aggregation.model';
import { PaxRuleChangePipe } from './pax-rule-change.pipe';

describe('PaxRuleChangePipe', () => {
    let pipe: PaxRuleChangePipe;

    beforeEach(() => {
        pipe = new PaxRuleChangePipe();
    });

    it('should return false if aggregationRule is not provided', () => {
        const result = pipe.transform(null, []);
        expect(result).toBe(false);
    });

    it('should return false if changedAggregations is not provided', () => {
        const aggregationRule: IRuleAggregation = { operation: { id: 1 }, terminal: { id: 1 }, terminalPassengerType: 'adult' };
        const result = pipe.transform(aggregationRule, null);
        expect(result).toBe(false);
    });

    it('should return false if changedAggregations is an empty array', () => {
        const aggregationRule: IRuleAggregation = { operation: { id: 1 }, terminal: { id: 1 }, terminalPassengerType: 'adult' };
        const result = pipe.transform(aggregationRule, []);
        expect(result).toBe(false);
    });

    it('should return true if there is a matching aggregation', () => {
        const aggregationRule: IRuleAggregation = { operation: { id: 1 }, terminal: { id: 1 }, terminalPassengerType: 'adult' };
        const changedAggregations: IRuleAggregation[] = [
            { operation: { id: 1 }, terminal: { id: 1 }, terminalPassengerType: 'adult' },
        ];
        const result = pipe.transform(aggregationRule, changedAggregations);
        expect(result).toBe(false);
    });

    it('should return false if no matching aggregation exists', () => {
        const aggregationRule: IRuleAggregation = { operation: { id: 1 }, terminal: { id: 1 }, terminalPassengerType: 'adult' };
        const changedAggregations: IRuleAggregation[] = [
            { operation: { id: 2 }, terminal: { id: 1 }, terminalPassengerType: 'adult' },
        ];
        const result = pipe.transform(aggregationRule, changedAggregations);
        expect(result).toBe(false);
    });

    it('should return true if the aggregation includes company and matches', () => {
        const aggregationRule: IRuleAggregation = { operation: { id: 1 }, terminal: { id: 1 }, terminalPassengerType: 'adult', company: { id: 10 } };
        const changedAggregations: IRuleAggregation[] = [
            { operation: { id: 1 }, terminal: { id: 1 }, terminalPassengerType: 'adult', company: { id: 10 } },
        ];
        const result = pipe.transform(aggregationRule, changedAggregations);
        expect(result).toBe(true);
    });

    it('should return false if the aggregation includes company and does not match', () => {
        const aggregationRule: IRuleAggregation = { operation: { id: 1 }, terminal: { id: 1 }, terminalPassengerType: 'adult', company: { id: 10 } };
        const changedAggregations: IRuleAggregation[] = [
            { operation: { id: 1 }, terminal: { id: 1 }, terminalPassengerType: 'adult', company: { id: 20 } },
        ];
        const result = pipe.transform(aggregationRule, changedAggregations);
        expect(result).toBe(false);
    });

    it('should return true if both aggregations have null company', () => {
        const aggregationRule: IRuleAggregation = { operation: { id: 1 }, terminal: { id: 1 }, terminalPassengerType: 'adult', company: null };
        const changedAggregations: IRuleAggregation[] = [
            { operation: { id: 1 }, terminal: { id: 1 }, terminalPassengerType: 'adult', company: null },
        ];
        const result = pipe.transform(aggregationRule, changedAggregations);
        expect(result).toBe(true);
    });

    it('should return false if one aggregation has null company and the other has a company', () => {
        const aggregationRule: IRuleAggregation = { operation: { id: 1 }, terminal: { id: 1 }, terminalPassengerType: 'adult', company: null };
        const changedAggregations: IRuleAggregation[] = [
            { operation: { id: 1 }, terminal: { id: 1 }, terminalPassengerType: 'adult', company: { id: 10 } },
        ];
        const result = pipe.transform(aggregationRule, changedAggregations);
        expect(result).toBe(false);
    });
});
