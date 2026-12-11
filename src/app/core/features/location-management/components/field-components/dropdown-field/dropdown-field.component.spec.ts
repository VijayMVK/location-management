import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { LocationFormService } from '../../../services/location-form.service';
import { LocationManagementFormDataService } from '../../../services/location-management-form-data.service';
import { LocationManagementOptionsEditabilityService } from '../../../services/location-management-options-editability.service';
import { DropdownFieldComponent } from './dropdown-field.component';

describe('DropdownFieldComponent', () => {
	let component: DropdownFieldComponent;
	let fixture: ComponentFixture<DropdownFieldComponent>;
	let field: LocationAddEditFormField;

	const locationFormServiceMock = {
		compareObjects: jest.fn((a, b) => a === b),
	};

	const formDataServiceMock = {
		testOptions: [{ id: 1, name: 'Option A' }, { id: 2, name: 'Option B' }],
		localShopCodes: [] as string[],
	};

	const optionsEditabilityServiceMock = {
		isOptionDisabled: jest.fn(() => false),
	};

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [DropdownFieldComponent],
			providers: [
				provideNoopAnimations(),
				{ provide: LocationFormService, useValue: locationFormServiceMock },
				{ provide: LocationManagementFormDataService, useValue: formDataServiceMock },
				{ provide: LocationManagementOptionsEditabilityService, useValue: optionsEditabilityServiceMock },
			],
		}).compileComponents();

		fixture = TestBed.createComponent(DropdownFieldComponent);
		component = fixture.componentInstance;

		field = new LocationAddEditFormField();
		field.formControlName = 'testField';
		field.formControl = new FormControl(null);
		field.options = 'testOptions';
		field.labelToDisplay = 'name';

		component.isFieldDisabled = false;
		fixture.componentRef.setInput('field', field);
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should return the field form control from the fc getter', () => {
		expect(component.fc).toBe(field.formControl);
	});

	describe('isDropdownCloseButtonDisplayed', () => {
		it('should return false when field has no value', () => {
			field.formControl.setValue(null);
			expect(component.isDropdownCloseButtonDisplayed(field)).toBe(false);
		});

		it('should return false when field is disabled', () => {
			field.formControl.setValue({ id: 1 });
			component.isFieldDisabled = true;
			expect(component.isDropdownCloseButtonDisplayed(field)).toBe(false);
		});

		it('should return true when field has value and is not disabled', () => {
			field.formControl.setValue({ id: 1 });
			component.isFieldDisabled = false;
			expect(component.isDropdownCloseButtonDisplayed(field)).toBe(true);
		});
	});

	describe('when options are replaced and the control value is set before change detection', () => {
		it('should display the new value as selected', async () => {
			locationFormServiceMock.compareObjects.mockImplementation((a, b) => !!a && !!b && a.id === b.id);
			const firstOption = { id: 1, name: 'Region A' };
			const secondOption = { id: 2, name: 'Region B' };

			(formDataServiceMock as Record<string, unknown>).testOptions = [firstOption];
			field.formControl.setValue(firstOption);
			fixture.detectChanges();
			await fixture.whenStable();

			field.formControl.reset();
			(formDataServiceMock as Record<string, unknown>).testOptions = [secondOption];
			field.formControl.setValue(secondOption);
			fixture.detectChanges();
			await fixture.whenStable();
			fixture.detectChanges();

			const trigger: HTMLElement = fixture.nativeElement.querySelector('.mat-mdc-select-value');
			expect(trigger.textContent).toContain('Region B');
		});
	});

	describe('onSelectionChange', () => {
		it('should emit onFieldChange with field and eventValue', () => {
			const emitSpy = jest.spyOn(component.fieldChange, 'emit');
			const eventValue = { value: { id: 1, name: 'Option A' } };

			component.onSelectionChange(field, eventValue);

			expect(emitSpy).toHaveBeenCalledWith({ field, eventValue });
		});
	});

	describe('onOpenedChange', () => {
		it('should emit onFieldBlur with field, event and fieldValue when dropdown closes', () => {
			const emitSpy = jest.spyOn(component.fieldBlur, 'emit');

			component.onOpenedChange(field, false);

			expect(emitSpy).toHaveBeenCalledWith({ field, event: false });
		});

		it('should not emit onFieldBlur when dropdown opens', () => {
			const emitSpy = jest.spyOn(component.fieldBlur, 'emit');

			component.onOpenedChange(field, true);

			expect(emitSpy).not.toHaveBeenCalled();
		});
	});

	describe('onClearField', () => {
		it('should emit clearField and stop event propagation', () => {
			const emitSpy = jest.spyOn(component.clearField, 'emit');
			const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

			component.onClearField(field, event);

			expect(event.stopPropagation).toHaveBeenCalled();
			expect(emitSpy).toHaveBeenCalledWith({ field });
		});
	});

	describe('onSwitchField', () => {
		it('should emit onSwitchInputType and stop event propagation', () => {
			const emitSpy = jest.spyOn(component.switchInputType, 'emit');
			const event = { stopPropagation: jest.fn() } as unknown as MouseEvent;

			component.onSwitchField(event);

			expect(event.stopPropagation).toHaveBeenCalled();
			expect(emitSpy).toHaveBeenCalled();
		});
	});
});
