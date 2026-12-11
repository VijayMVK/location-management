import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { PreventUnwantedKeysDirective } from './prevent-unwanted-keys.directive';

@Component({
    template: `<input jhiLMPreventUnwantedKeys />`,
    standalone: true,
    imports: [PreventUnwantedKeysDirective],
})
class TestHostComponent { }

describe('PreventUnwantedKeysDirective', () => {
    let fixture: ComponentFixture<TestHostComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TestHostComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(TestHostComponent);
        fixture.detectChanges();
    });

    it('should create directive instance', () => {
        const directive = fixture.debugElement.query(
            By.directive(PreventUnwantedKeysDirective)
        );
        expect(directive).toBeTruthy();
    });

    it('should call preventDefault for unwanted key (case insensitive)', () => {
        const input = fixture.debugElement.query(By.css('input'));
        const event = new KeyboardEvent('keyup', { key: 'Enter' });
        const preventSpy = jest.spyOn(event, 'preventDefault');

        input.nativeElement.dispatchEvent(event);

        expect(preventSpy).toHaveBeenCalled();
    });

    it('should NOT call preventDefault for allowed key', () => {
        const input = fixture.debugElement.query(By.css('input'));
        const event = new KeyboardEvent('keyup', { key: 'a' });
        const preventSpy = jest.spyOn(event, 'preventDefault');

        input.nativeElement.dispatchEvent(event);

        expect(preventSpy).not.toHaveBeenCalled();
    });

    it('should handle direct onKeyUp call (unwanted key)', () => {
        const directive = fixture.debugElement
            .query(By.directive(PreventUnwantedKeysDirective))
            .injector.get(PreventUnwantedKeysDirective);

        const event = {
            key: 'Tab',
            preventDefault: jest.fn(),
        } as unknown as KeyboardEvent;

        directive.onKeyUp(event);

        expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should handle direct onKeyUp call (allowed key)', () => {
        const directive = fixture.debugElement
            .query(By.directive(PreventUnwantedKeysDirective))
            .injector.get(PreventUnwantedKeysDirective);

        const event = {
            key: 'z',
            preventDefault: jest.fn(),
        } as unknown as KeyboardEvent;

        directive.onKeyUp(event);

        expect(event.preventDefault).not.toHaveBeenCalled();
    });
});