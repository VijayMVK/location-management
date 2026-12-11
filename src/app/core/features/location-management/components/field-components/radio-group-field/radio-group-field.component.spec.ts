import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';

import { RadioGroupFieldComponent } from './radio-group-field.component';

describe('RadioGroupFieldComponent', () => {
  let component: RadioGroupFieldComponent;
  let fixture: ComponentFixture<RadioGroupFieldComponent>;
  let field: LocationAddEditFormField;
  let options: Array<{ value: string; label: string }>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RadioGroupFieldComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RadioGroupFieldComponent);
    component = fixture.componentInstance;

    field = new LocationAddEditFormField();
    field.formControlName = 'testRadio';
    field.labelToDisplay = 'label';
    field.formControl = new FormControl('a');

    options = [
      { value: 'a', label: 'Option A' },
      { value: 'b', label: 'Option B' }
    ];

    fixture.componentRef.setInput('field', field);
    fixture.componentRef.setInput('options', options);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit fieldChange when radio value changes', () => {
    const emitSpy = jest.spyOn(component.fieldChange, 'emit');
    const eventValue = { value: 'b' };

    component.onRadioChange(field, eventValue);

    expect(emitSpy).toHaveBeenCalledWith({ field, eventValue });
  });

  it('should render one radio button per option', () => {
    const radioButtons = fixture.debugElement.queryAll(By.css('mat-radio-button'));

    expect(radioButtons).toHaveLength(2);
  });

  it('should render option labels', () => {
    const text = fixture.nativeElement.textContent;

    expect(text).toContain('Option A');
    expect(text).toContain('Option B');
  });
});
