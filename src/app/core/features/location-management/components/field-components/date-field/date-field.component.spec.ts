import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { provideNativeDateAdapter } from '@angular/material/core';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { HelperService } from 'app/core/services/helper.service';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';

import { DateFieldComponent } from './date-field.component';

describe('DateFieldComponent', () => {
  let component: DateFieldComponent;
  let fixture: ComponentFixture<DateFieldComponent>;
  let field: LocationAddEditFormField;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DateFieldComponent],
      providers: [provideNativeDateAdapter(), provideNoopAnimations(), { provide: HelperService, useValue: {} }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DateFieldComponent);
    component = fixture.componentInstance;

    field = new LocationAddEditFormField();
    field.field = 'startDate';
    field.formControlName = 'startDate';
    field.formControl = new FormControl(null);

    fixture.componentRef.setInput('field', field);
    fixture.componentRef.setInput('isDisabled', false);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return the field form control from fc getter', () => {
    expect(component.fc).toBe(field.formControl);
  });

  it('should emit fieldChange when date changes', () => {
    const emitSpy = jest.spyOn(component.fieldChange, 'emit');
    const eventValue = { value: new Date('2026-06-07') };

    component.onDateChange(field, eventValue);

    expect(emitSpy).toHaveBeenCalledWith({ field, eventValue });
  });

  it('should emit clearField when clear is triggered', () => {
    const emitSpy = jest.spyOn(component.clearField, 'emit');

    component.onClearField(field);

    expect(emitSpy).toHaveBeenCalledWith({ field });
  });

  it('should show clear button when isDisabled is true', () => {
    fixture.componentRef.setInput('isDisabled', true);
    fixture.detectChanges();

    const clearButton = fixture.debugElement.query(By.css('button[aria-label="Clear"]'));

    expect(clearButton).toBeTruthy();
  });
});
