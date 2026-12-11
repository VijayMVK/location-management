import { fakeAsync, tick } from '@angular/core/testing';
import { blurActiveElement, blurActiveElementDeferred } from './focus.util';

describe('blurActiveElement', () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('should blur the currently focused HTMLElement', () => {
        const button = document.createElement('button');
        document.body.appendChild(button);
        button.focus();
        const blurSpy = jest.spyOn(button, 'blur');

        blurActiveElement();

        expect(blurSpy).toHaveBeenCalled();
        button.remove();
    });

    it('should blur and run callback on the next macrotask', fakeAsync(() => {
        const button = document.createElement('button');
        document.body.appendChild(button);
        button.focus();
        const blurSpy = jest.spyOn(button, 'blur');
        const callback = jest.fn();

        blurActiveElementDeferred(callback);
        expect(callback).not.toHaveBeenCalled();

        tick();
        expect(blurSpy).toHaveBeenCalled();
        expect(callback).toHaveBeenCalled();
        button.remove();
    }));

    it('should do nothing when there is no active element', () => {
        const activeElementDescriptor = Object.getOwnPropertyDescriptor(document, 'activeElement');
        Object.defineProperty(document, 'activeElement', {
            configurable: true,
            value: null
        });

        expect(() => blurActiveElement()).not.toThrow();

        if (activeElementDescriptor) {
            Object.defineProperty(document, 'activeElement', activeElementDescriptor);
        }
    });
});
