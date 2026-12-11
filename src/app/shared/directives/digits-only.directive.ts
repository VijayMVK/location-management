import { Directive, HostListener } from '@angular/core';

@Directive({
    selector: '[jhiDigitsOnly]',
    standalone: true
})
export class DigitsOnlyDirective {
    digits: string[] = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    specialCharacters: string[] = ['.', 'Backspace', 'ArrowRight', 'ArrowLeft', 'Tab'];
    constructor() {}

    @HostListener('keydown', ['$event'])
    onKeyDown($event: any) {
        if (!this.digits.includes($event.key) && !this.specialCharacters.includes($event.key)) {
            $event.preventDefault();
        }
        if ($event.key === '.' && $event.target.value.includes('.')) {
            $event.preventDefault();
        }
    }
}
