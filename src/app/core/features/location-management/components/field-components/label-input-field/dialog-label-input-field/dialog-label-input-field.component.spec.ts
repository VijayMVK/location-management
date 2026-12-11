import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { By } from '@angular/platform-browser';

import { DialogLabelInputFieldComponent } from './dialog-label-input-field.component';
import { LocationManagementHistoryDialogService } from '../../../../services/location-management-history-dialog.service';

describe('DialogLabelInputFieldComponent', () => {
  let component: DialogLabelInputFieldComponent;
  let fixture: ComponentFixture<DialogLabelInputFieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogLabelInputFieldComponent, NoopAnimationsModule],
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

    fixture = TestBed.createComponent(DialogLabelInputFieldComponent);
    component = fixture.componentInstance;
    component.field = {
      label: 'Test field',
      field: 'testField',
      formControlName: 'testField',
      formControl: new FormControl('')
    } as any;
    component.isHistoryVisible = false;
    component.isMandatory = false;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should disable change button when disableTotalOperationalSpace is true', () => {
    component.disableTotalOperationalSpace = true;
    fixture.detectChanges();

    const button = fixture.debugElement.query(By.css('button.view-button'));
    expect(button.nativeElement.disabled).toBe(true);
  });

  it('should emit openTotalOperationDialog with field when change button is clicked', () => {
    const openTotalOperationDialogSpy = jest.fn();
    component.openTotalOperationDialog.subscribe(openTotalOperationDialogSpy);

    const button = fixture.debugElement.query(By.css('button.view-button'));
    button.triggerEventHandler('click', new MouseEvent('click'));

    expect(openTotalOperationDialogSpy).toHaveBeenCalledWith(component.field);
  });

  it('should return the field form control via inherited fc getter', () => {
    expect(component.fc).toBe(component.field.formControl);
  });

  it('should emit fieldBlur with event when input loses focus', () => {
    const onFieldBlurSpy = jest.fn();
    component.fieldBlur.subscribe(onFieldBlurSpy);

    const blurEvent = new FocusEvent('blur');
    const input = fixture.debugElement.query(By.css('input'));
    input.triggerEventHandler('blur', blurEvent);

    expect(onFieldBlurSpy).toHaveBeenCalledWith(blurEvent);
  });
});
