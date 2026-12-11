import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { By } from '@angular/platform-browser';

import { WsrlLabelInputFieldComponent } from './wsrl-label-input-field.component';

describe('WsrlLabelInputFieldComponent', () => {
  let component: WsrlLabelInputFieldComponent;
  let fixture: ComponentFixture<WsrlLabelInputFieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WsrlLabelInputFieldComponent, NoopAnimationsModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WsrlLabelInputFieldComponent);
    component = fixture.componentInstance;
    component.field = {
      label: 'Test field',
      field: 'testField',
      formControlName: 'testField',
      inputType: 'text',
      formControl: new FormControl('')
    } as any;
    component.isMandatory = false;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return the field form control via inherited fc getter', () => {
    expect(component.fc).toBe(component.field.formControl);
  });

  it('should emit fieldBlur when input loses focus', () => {
    const onFieldBlurSpy = jest.fn();
    component.fieldBlur.subscribe(onFieldBlurSpy);

    const blurEvent = new FocusEvent('blur');
    const input = fixture.debugElement.query(By.css('input'));
    input.triggerEventHandler('blur', blurEvent);

    expect(onFieldBlurSpy).toHaveBeenCalledWith(blurEvent);
  });

  it('should emit fieldChange with event on change', () => {
    const onFieldChangeSpy = jest.fn();
    component.fieldChange.subscribe(onFieldChangeSpy);

    const changeEvent = new Event('change');
    const input = fixture.debugElement.query(By.css('input'));
    input.triggerEventHandler('change', changeEvent);

    expect(onFieldChangeSpy).toHaveBeenCalledWith(changeEvent);
  });
});
