import { Component } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { LocationFormService } from '../../services/location-form.service';
import { LocationManagementFormDataService } from '../../services/location-management-form-data.service';
import { LocationManagementTrackByService } from '../../services/location-management-track-by.service';
import { AUTOCOMPLETE_DEBOUNCE_TIME, BaseAutocompleteFieldDirective } from './base-autocomplete-field.directive';

@Component({
	selector: 'app-base-autocomplete-field-host',
	standalone: true,
	template: ''
})
class BaseAutocompleteFieldHostComponent extends BaseAutocompleteFieldDirective {}

describe('BaseAutocompleteFieldDirective', () => {
	let component: BaseAutocompleteFieldHostComponent;
	let fixture: ComponentFixture<BaseAutocompleteFieldHostComponent>;
	let field: LocationAddEditFormField;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [BaseAutocompleteFieldHostComponent],
			providers: [
				{ provide: LocationFormService, useValue: { searchDisplayFn: jest.fn() } },
				{ provide: LocationManagementFormDataService, useValue: { countries: ['US'] } },
				{ provide: LocationManagementTrackByService, useValue: {} }
			]
		}).compileComponents();

		fixture = TestBed.createComponent(BaseAutocompleteFieldHostComponent);
		component = fixture.componentInstance;
		component.isFieldDisabled = jest.fn(() => false);

		field = new LocationAddEditFormField();
		field.formControlName = 'salesType';
		field.formControl = new FormControl(null);
		field.hasStringOptions = true;
		field.options = 'countries';
		fixture.componentRef.setInput('field', field);
	});

	it('should create host directive instance', () => {
		expect(component).toBeTruthy();
	});

	describe('shouldDisplayClose / fieldHasValue', () => {
		it('should return false when field has no value', () => {
			field.formControl.setValue(null);
			expect(component.shouldDisplayClose(field)).toBe(false);
		});

		it('should return true for string value when hasStringOptions is true and field is enabled', () => {
			field.hasStringOptions = true;
			field.formControl.setValue('Not Applicable');
			expect(component.shouldDisplayClose(field)).toBe(true);
		});

		it('should return false for string value when hasStringOptions is false', () => {
			field.hasStringOptions = false;
			field.formControl.setValue('Some text');
			expect(component.shouldDisplayClose(field)).toBe(false);
		});

		it('should return true for lookup value with code even when id is missing', () => {
			field.hasStringOptions = false;
			field.formControl.setValue({ code: 'Not Applicable', label: 'Not Applicable' });
			expect(component.shouldDisplayClose(field)).toBe(true);
		});

		it('should return true for lookup value with label only', () => {
			field.hasStringOptions = false;
			field.formControl.setValue({ label: 'Kitchen' });
			expect(component.shouldDisplayClose(field)).toBe(true);
		});

		it('should return true for lookup value with id', () => {
			field.hasStringOptions = false;
			field.formControl.setValue({ id: 1, code: 'Kitchen', label: 'Kitchen' });
			expect(component.shouldDisplayClose(field)).toBe(true);
		});

		it('should return false for empty lookup object', () => {
			field.hasStringOptions = false;
			field.formControl.setValue({});
			expect(component.shouldDisplayClose(field)).toBe(false);
		});

		it('should return false when field is disabled even if value exists', () => {
			field.hasStringOptions = true;
			field.formControl.setValue('Not Applicable');
			(component.isFieldDisabled as jest.Mock).mockReturnValue(true);
			expect(component.shouldDisplayClose(field)).toBe(false);
		});
	});

	describe('clear / focus / blur helpers', () => {
		it('should emit clearField from onClearField after the debounce', fakeAsync(() => {
			const emitSpy = jest.spyOn(component.clearField, 'emit');
			const event = { type: 'click' };
			component.onClearField(field, event);
			tick(AUTOCOMPLETE_DEBOUNCE_TIME);
			expect(emitSpy).toHaveBeenCalledWith({ field, event });
		}));

		it('should not emit autocompleteSearch on focus when field is disabled', () => {
			const emitSpy = jest.spyOn(component.autocompleteSearch, 'emit');
			(component.isFieldDisabled as jest.Mock).mockReturnValue(true);
			component.onAutocompleteFocus(field, { type: 'focus' });
			expect(emitSpy).not.toHaveBeenCalled();
		});

		it('should emit autocompleteSearch on focus when field is enabled', () => {
			const emitSpy = jest.spyOn(component.autocompleteSearch, 'emit');
			const event = { type: 'focus' };
			component.onAutocompleteFocus(field, event);
			expect(emitSpy).toHaveBeenCalledWith({ field, event });
		});

		it('should clear invalid string option on blur', () => {
			const emitSpy = jest.spyOn(component.clearField, 'emit');
			component.onAutocompleteBlur(field, null, 'INVALID');
			expect(emitSpy).toHaveBeenCalledWith({ field });
		});

		it('should clear free-text string when hasStringOptions is false', () => {
			const emitSpy = jest.spyOn(component.clearField, 'emit');
			field.hasStringOptions = false;
			component.onAutocompleteBlur(field, null, 'typed text');
			expect(emitSpy).toHaveBeenCalledWith({ field });
		});

		it('should not clear when blur moves to MAT-OPTION', () => {
			const emitSpy = jest.spyOn(component.clearField, 'emit');
			component.onAutocompleteBlur(field, { relatedTarget: { nodeName: 'MAT-OPTION' } }, 'INVALID');
			expect(emitSpy).not.toHaveBeenCalled();
		});
	});
});
