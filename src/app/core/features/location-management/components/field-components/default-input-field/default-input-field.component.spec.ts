import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { By } from '@angular/platform-browser';

import { DefaultInputFieldComponent } from './default-input-field.component';

describe('DefaultInputFieldComponent', () => {
  let component: DefaultInputFieldComponent;
  let fixture: ComponentFixture<DefaultInputFieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DefaultInputFieldComponent, NoopAnimationsModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DefaultInputFieldComponent);
    component = fixture.componentInstance;
    component.field = {
      field: 'testField',
      formControlName: 'testField',
      inputType: 'text',
      formControl: new FormControl('')
    } as any;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return the field form control via fc getter', () => {
    expect(component.fc).toBe(component.field.formControl);
  });

  it('should emit removeZero and fieldFocus when input receives focus', () => {
    const removeZeroSpy = jest.fn();
    
    component.removeZero.subscribe(removeZeroSpy);

    const input = fixture.debugElement.query(By.css('input'));
    input.triggerEventHandler('focus', {});

    expect(removeZeroSpy).toHaveBeenCalledTimes(1);
  });

  it('should emit preventTypingOverMaxSize on keydown when input type is not number', () => {
    const preventTypingOverMaxSizeSpy = jest.fn();
    component.preventTypingOverMaxSize.subscribe(preventTypingOverMaxSizeSpy);

    const keyboardEvent = new KeyboardEvent('keydown', { key: 'a' });
    const input = fixture.debugElement.query(By.css('input'));
    input.triggerEventHandler('keydown', keyboardEvent);

    expect(preventTypingOverMaxSizeSpy).toHaveBeenCalledWith(keyboardEvent);
  });

  it('should emit fieldBlur with event when input loses focus', () => {
    const onFieldBlurSpy = jest.fn();
    component.fieldBlur.subscribe(onFieldBlurSpy);

    const blurEvent = new FocusEvent('blur');
    const input = fixture.debugElement.query(By.css('input'));
    input.triggerEventHandler('blur', blurEvent);

    expect(onFieldBlurSpy).toHaveBeenCalledWith(blurEvent);
  });

  it('should emit fieldChange with event on keyup', () => {
    const onFieldChangeSpy = jest.fn();
    component.fieldChange.subscribe(onFieldChangeSpy);

    const keyupEvent = new KeyboardEvent('keyup', { key: 'a' });
    const input = fixture.debugElement.query(By.css('input'));
    input.triggerEventHandler('keyup', keyupEvent);

    expect(onFieldChangeSpy).toHaveBeenCalledWith(keyupEvent);
  });

  it('should emit fieldPaste with event on paste', () => {
    const onFieldPasteSpy = jest.fn();
    component.fieldPaste.subscribe(onFieldPasteSpy);

    const pasteEvent = new Event('paste');
    const input = fixture.debugElement.query(By.css('input'));
    input.triggerEventHandler('paste', pasteEvent);

    expect(onFieldPasteSpy).toHaveBeenCalledWith(pasteEvent);
  });
});
