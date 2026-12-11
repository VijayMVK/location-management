import {DigitsOnlyDirective} from './digits-only.directive';

describe('DigitsOnlyDirective', () => {
    let directive: DigitsOnlyDirective;
    let mockEvent: any;

    beforeEach(() => {
        directive = new DigitsOnlyDirective();
    });

    const getMockEvent = (key: string, value = '') => ({
        key,
        target: { value },
        preventDefault: jest.fn()
    });

    it('should allow digit keys (0-9)', () => {
        for (let i = 0; i <= 9; i++) {
            mockEvent = getMockEvent(i.toString());
            directive.onKeyDown(mockEvent);
            expect(mockEvent.preventDefault).not.toHaveBeenCalled();
        }
    });

    it('should allow special keys: Backspace, ArrowLeft, ArrowRight, Tab', () => {
        const specialKeys = ['Backspace', 'ArrowLeft', 'ArrowRight', 'Tab'];
        for (const key of specialKeys) {
            mockEvent = getMockEvent(key);
            directive.onKeyDown(mockEvent);
            expect(mockEvent.preventDefault).not.toHaveBeenCalled();
        }
    });

    it('should allow dot (.) if not already present in value', () => {
        mockEvent = getMockEvent('.', '123');
        directive.onKeyDown(mockEvent);
        expect(mockEvent.preventDefault).not.toHaveBeenCalled();
    });

    it('should block dot (.) if already present in value', () => {
        mockEvent = getMockEvent('.', '123.45');
        directive.onKeyDown(mockEvent);
        expect(mockEvent.preventDefault).toHaveBeenCalled();
    });

    it('should block alphabetic characters', () => {
        mockEvent = getMockEvent('a');
        directive.onKeyDown(mockEvent);
        expect(mockEvent.preventDefault).toHaveBeenCalled();
    });

    it('should block special characters like @', () => {
        mockEvent = getMockEvent('@');
        directive.onKeyDown(mockEvent);
        expect(mockEvent.preventDefault).toHaveBeenCalled();
    });
});
