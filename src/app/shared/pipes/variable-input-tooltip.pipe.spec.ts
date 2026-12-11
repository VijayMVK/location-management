import { VariableInputTooltipPipe } from './variable-input-tooltip.pipe';

describe('VariableInputTooltipPipe', () => {
    const pipe = new VariableInputTooltipPipe();
    const field = { label: 'Local Shop Code' } as any;

    it('should return Select tooltip', () => {
        expect(pipe.transform('Select', field)).toBe('Switch to Select an Existing Local Shop Code');
    });

    it('should return Add tooltip', () => {
        expect(pipe.transform('Add', field)).toBe('Switch to Add a New Local Shop Code');
    });

    it('should return empty string for unknown action', () => {
        expect(pipe.transform('Unknown', field)).toBe('');
    });
});
