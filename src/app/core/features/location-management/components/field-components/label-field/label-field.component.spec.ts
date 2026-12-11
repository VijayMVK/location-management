import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { By } from '@angular/platform-browser';

import { LabelFieldComponent } from './label-field.component';

describe('LabelFieldComponent', () => {
  let component: LabelFieldComponent;
  let fixture: ComponentFixture<LabelFieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LabelFieldComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LabelFieldComponent);
    component = fixture.componentInstance;
    component.field = { label: 'Test field' } as any;
    component.fc = new FormControl('');
    component.isMandatory = false;
    component.isOpenLocationSizeDisabled = true;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should disable view button when location does not exist', () => {
    component.isOpenLocationSizeDisabled = true;
    fixture.detectChanges();

    const button = fixture.debugElement.query(By.css('button'));
    expect(button.nativeElement.disabled).toBe(true);
  });

  it('should emit openLocationSizeDataDialog when view button is clicked', () => {
    const openLocationSizeDataDialogSpy = jest.fn();
    component.openLocationSizeDataDialog.subscribe(openLocationSizeDataDialogSpy);

    const button = fixture.debugElement.query(By.css('button'));
    button.triggerEventHandler('click', new MouseEvent('click'));

    expect(openLocationSizeDataDialogSpy).toHaveBeenCalledTimes(1);
  });
});
