import { Directive, HostListener } from '@angular/core';

@Directive({
    selector: '[jhiLMPreventUnwantedKeys]',
    standalone: true
})
export class PreventUnwantedKeysDirective {
    unwantedKeys = [
        'tab',
        'enter',
        'shiftleft',
        'shiftright',
        'ctrlleft',
        'ctrlright',
        'altleft',
        'altright',
        'pause',
        'capslock',
        'escape',
        'pageup',
        'pagedown',
        'end',
        'home',
        'arrowleft',
        'arrowup',
        'arrowright',
        'arrowdown',
        'insert',
        'metaleft',
        'metaright',
        'select',
        'numpadmultiply',
        'numpadadd',
        'numpaddecimal',
        'numpaddivide',
        'f1',
        'f2',
        'f3',
        'f4',
        'f5',
        'f6',
        'f7',
        'f8',
        'f9',
        'f10',
        'f11',
        'f12',
        'numlock',
        'scrolllock',
        'semicolon',
        'equalsign',
        'comma',
        'period',
        'slash',
        'backquote',
        'bracketleft',
        'backslash',
        'braketright',
        'quote',
        'clear',
        'control',
        'meta',
        'alt',
        'shift'
    ];

    @HostListener('keyup', ['$event'])
    onKeyUp($event: KeyboardEvent) {
        if (this.unwantedKeys.includes($event.key.toLowerCase())) {
            $event.preventDefault();
        }
    }
}
