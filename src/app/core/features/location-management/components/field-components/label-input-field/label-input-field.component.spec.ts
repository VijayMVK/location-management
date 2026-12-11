import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { By } from '@angular/platform-browser';

import { LabelInputFieldComponent } from './label-input-field.component';
import { LocationManagementHistoryDialogService } from '../../../services/location-management-history-dialog.service';

describe('LabelInputFieldComponent', () => {
  let component: LabelInputFieldComponent;
  let fixture: ComponentFixture<LabelInputFieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LabelInputFieldComponent, NoopAnimationsModule],
      providers: [
        {
          provide: LocationManagementHistoryDialogService,
          useValue: {
            historyClass: jest.fn().mockReturnValue('invisible')
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LabelInputFieldComponent);
    component = fixture.componentInstance;
    component.field = {
      label: 'Test field',
      field: 'testField',
      formControlName: 'testField',
      inputType: 'text',
      formControl: new FormControl('')
    } as any;
    component.isHistoryVisible = false;
    component.isMandatory = false;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return the field form control via fc getter', () => {
    expect(component.fc).toBe(component.field.formControl);
  });

  it('should emit removeZero when input receives focus', () => {
    const removeZeroSpy = jest.fn();
    component.removeZero.subscribe(removeZeroSpy);

    const input = fixture.debugElement.query(By.css('input'));
    input.triggerEventHandler('focus', {});

    expect(removeZeroSpy).toHaveBeenCalledTimes(1);
  });

  it('should emit openHistoryPopUp with field on history click', () => {
    component.isHistoryVisible = true;
    fixture.detectChanges();

    const onOpenHistoryPopUpSpy = jest.fn();
    component.openHistoryPopUp.subscribe(onOpenHistoryPopUpSpy);

    const historyIcon = fixture.debugElement.query(By.css('mat-icon.info-icon'));
    historyIcon.nativeElement.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(onOpenHistoryPopUpSpy).toHaveBeenCalledWith(component.field);
  });

  it('should emit fieldBlur with event when input loses focus', () => {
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

  it('should emit fieldPaste with event on paste', () => {
    const onFieldPasteSpy = jest.fn();
    component.fieldPaste.subscribe(onFieldPasteSpy);

    const pasteEvent = new Event('paste');
    const input = fixture.debugElement.query(By.css('input'));
    input.triggerEventHandler('paste', pasteEvent);

    expect(onFieldPasteSpy).toHaveBeenCalledWith(pasteEvent);
  });
});
