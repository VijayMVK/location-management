import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { LocationFormService } from '../../../services/location-form.service';
import { LocationManagementFormDataService } from '../../../services/location-management-form-data.service';
import { LocationManagementOptionsEditabilityService } from '../../../services/location-management-options-editability.service';
import { LocationManagementTrackByService } from '../../../services/location-management-track-by.service';

import {
	AUTOCOMPLETE_DEBOUNCE_TIME,
	BaseAutocompleteFieldDirective,
} from 'app/core/features/location-management/components/field-components/base-autocomplete-field.directive';
import { LocationAddEditFormField } from 'app/shared/models/form-field.model';
import { AutocompleteFieldComponent } from './autocomplete-field.component';
import { GroupedAutocompleteFieldComponent } from '../grouped-autocomplete-field/grouped-autocomplete-field.component';

const locationFormServiceMock = {
	searchDisplayFn: jest.fn(),
};

const formDataServiceMock = {
	autocompleteOptions: [],
	getOptions: jest.fn(() => []),
	countries: [] as string[],
	cities: [] as string[],
};

const optionsEditabilityServiceMock = {
	isOptionDisabled: jest.fn(() => false),
};

const trackByServiceMock = {
	trackByGroupLetter: jest.fn((index: number, group: { groupLetter?: string }) =>
		group?.groupLetter ?? index
	),
	trackByVariousProperties: jest.fn((index: number, option: { id?: number; name?: string }) =>
		option?.id ?? option?.name ?? index
	),
};

describe('AutocompleteFieldComponent', () => {
	let component: AutocompleteFieldComponent;
	let fixture: ComponentFixture<AutocompleteFieldComponent>;
	let field: LocationAddEditFormField;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [AutocompleteFieldComponent],
			providers: [
				provideNoopAnimations(),
				{ provide: LocationFormService, useValue: locationFormServiceMock },
				{ provide: LocationManagementFormDataService, useValue: formDataServiceMock },
				{
					provide: LocationManagementOptionsEditabilityService,
					useValue: optionsEditabilityServiceMock,
				},
				{ provide: LocationManagementTrackByService, useValue: trackByServiceMock },
			],
		}).compileComponents();

		fixture = TestBed.createComponent(AutocompleteFieldComponent);
		component = fixture.componentInstance;

		field = new LocationAddEditFormField();
		field.formControlName = 'city';
		field.formControl = new FormControl(null);
		field.labelToDisplay = 'name';

		component.isFieldDisabled = jest.fn(() => false);
		fixture.componentRef.setInput('field', field);
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should return field form control from fc getter', () => {
		expect(component.fc).toBe(field.formControl);
	});

	it('should emit fieldChange on autocomplete select after the debounce', fakeAsync(() => {
		const emitSpy = jest.spyOn(component.fieldChange, 'emit');
		const eventValue = { value: 'A' };

		component.onAutocompleteSelected(field, null as unknown as HTMLInputElement, eventValue);
		expect(emitSpy).not.toHaveBeenCalled();

		tick(AUTOCOMPLETE_DEBOUNCE_TIME);

		expect(emitSpy).toHaveBeenCalledWith({ field, eventValue });
	}));

	it('should blur input after selecting autocomplete option', () => {
		jest.useFakeTimers();
		const blur = jest.fn();
		const inputRef = { blur };
		const eventValue = { value: 'A' };
		field.updateOnBlur = true;

		component.onAutocompleteSelected(field, inputRef as unknown as HTMLInputElement, eventValue);

		expect(blur).not.toHaveBeenCalled();
		jest.runOnlyPendingTimers();
		expect(blur).toHaveBeenCalledTimes(1);
		jest.useRealTimers();
	});

	it('should emit fieldChange without blurring when updateOnBlur is false', fakeAsync(() => {
		const emitSpy = jest.spyOn(component.fieldChange, 'emit');
		const blur = jest.fn();
		const eventValue = { value: 'B' };

		component.onAutocompleteSelected(field, { blur } as unknown as HTMLInputElement, eventValue);
		tick(AUTOCOMPLETE_DEBOUNCE_TIME);

		expect(emitSpy).toHaveBeenCalledWith({ field, eventValue });
		expect(blur).not.toHaveBeenCalled();
	}));

	it('should emit clearField on clear action after the debounce', fakeAsync(() => {
		const emitSpy = jest.spyOn(component.clearField, 'emit');
		const event = { type: 'click' };

		component.onClearField(field, event);
		tick(AUTOCOMPLETE_DEBOUNCE_TIME);

		expect(emitSpy).toHaveBeenCalledWith({ field, event });
	}));

	it('should clear field if hasStringOptions and value not in options', () => {
		const emitSpy = jest.spyOn(component.clearField, 'emit');
		const testField = { hasStringOptions: true, options: 'countries' } as any;
		(component.locationManagementFormDataService as any).countries = ['US', 'RO'];

		component.onAutocompleteBlur(testField, null, 'XYZ');

		expect(emitSpy).toHaveBeenCalledWith({ field: testField });
	});

	it('should clear field if value is string and hasStringOptions is false', () => {
		const emitSpy = jest.spyOn(component.clearField, 'emit');
		const testField = { hasStringOptions: false } as any;

		component.onAutocompleteBlur(testField, null, 'Some string');

		expect(emitSpy).toHaveBeenCalledWith({ field: testField });
	});

	it('should not clear field if string option exists in list', () => {
		const emitSpy = jest.spyOn(component.clearField, 'emit');
		const testField = { hasStringOptions: true, options: 'cities' } as any;
		(component.locationManagementFormDataService as any).cities = ['New York', 'Dubai'];

		component.onAutocompleteBlur(testField, null, 'New York');

		expect(emitSpy).not.toHaveBeenCalled();
	});

	it('should not clear field when blur moves to autocomplete option', () => {
		const emitSpy = jest.spyOn(component.clearField, 'emit');
		const testField = { hasStringOptions: false } as any;
		const event = { relatedTarget: { nodeName: 'MAT-OPTION' } };

		component.onAutocompleteBlur(testField, event, 'Some string');

		expect(emitSpy).not.toHaveBeenCalled();
	});

	it('should emit autocomplete search when field is enabled', () => {
		jest.useFakeTimers();
		const emitSpy = jest.spyOn(component.autocompleteSearch, 'emit');
		const event = { type: 'focus' };

		component.onAutocompleteSearch(field, event);
		jest.runOnlyPendingTimers();

		expect(emitSpy).toHaveBeenCalledWith({ field, event, fcValue: null });
		jest.useRealTimers();
	});

	it('should not emit autocomplete search when field is disabled', () => {
		const emitSpy = jest.spyOn(component.autocompleteSearch, 'emit');
		component.isFieldDisabled = jest.fn(() => true);

		component.onAutocompleteSearch(field, { type: 'keyup' });

		expect(emitSpy).not.toHaveBeenCalled();
	});

	it('should suppress duplicate autocomplete search emissions for same field and value', () => {
		jest.useFakeTimers();
		const emitSpy = jest.spyOn(component.autocompleteSearch, 'emit');
		const firstEvent = { type: 'keyup' };
		const secondEvent = { type: 'focus' };
		const thirdEvent = { type: 'input' };

		field.formControl?.setValue('Paris');
		component.onAutocompleteSearch(field, firstEvent);
		jest.advanceTimersByTime(200);

		expect(emitSpy).toHaveBeenCalledTimes(1);
		expect(emitSpy).toHaveBeenNthCalledWith(1, {
			field,
			event: firstEvent,
			fcValue: 'Paris',
		});

		component.onAutocompleteSearch(field, secondEvent);
		jest.advanceTimersByTime(200);

		expect(emitSpy).toHaveBeenCalledTimes(1);

		field.formControl?.setValue('Berlin');
		component.onAutocompleteSearch(field, thirdEvent);
		jest.advanceTimersByTime(200);

		expect(emitSpy).toHaveBeenCalledTimes(2);
		expect(emitSpy).toHaveBeenNthCalledWith(2, {
			field,
			event: thirdEvent,
			fcValue: 'Berlin',
		});
		jest.useRealTimers();
	});

	it('should display close button condition as true when field has value and is enabled', () => {
		field.formControl = new FormControl({ id: 1, name: 'Paris' });
		component.isFieldDisabled = jest.fn(() => false);

		expect(component.shouldDisplayClose(field)).toBe(true);
	});

	it('should display close button when lookup value has code but no id', () => {
		field.formControl = new FormControl({ code: 'Not Applicable', label: 'Not Applicable' });
		component.isFieldDisabled = jest.fn(() => false);

		expect(component.shouldDisplayClose(field)).toBe(true);
	});

	it('should accept ungrouped options input and render without throwing', () => {
		component.options = [{ name: 'Paris' }, { name: 'Dubai', disabled: true }] as any;

		expect(() => fixture.detectChanges()).not.toThrow();
		expect(component.options).toHaveLength(2);
	});
});

describe('GroupedAutocompleteFieldComponent', () => {
	let component: GroupedAutocompleteFieldComponent;
	let fixture: ComponentFixture<GroupedAutocompleteFieldComponent>;
	let field: LocationAddEditFormField;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [GroupedAutocompleteFieldComponent],
			providers: [
				provideNoopAnimations(),
				{ provide: LocationFormService, useValue: locationFormServiceMock },
				{ provide: LocationManagementFormDataService, useValue: formDataServiceMock },
				{
					provide: LocationManagementOptionsEditabilityService,
					useValue: optionsEditabilityServiceMock,
				},
				{ provide: LocationManagementTrackByService, useValue: trackByServiceMock },
			],
		}).compileComponents();

		fixture = TestBed.createComponent(GroupedAutocompleteFieldComponent);
		component = fixture.componentInstance;

		field = new LocationAddEditFormField();
		field.formControlName = 'city';
		field.formControl = new FormControl(null);
		field.labelToDisplay = 'name';

		component.isFieldDisabled = jest.fn(() => false);
		fixture.componentRef.setInput('field', field);
		formDataServiceMock.autocompleteOptions = [
			{ groupLetter: 'A', options: [{ name: 'Athens' }] },
			{ groupLetter: 'B', options: [{ name: 'Berlin' }] },
		] as any;
		fixture.detectChanges();
	});

	it('should extend autocomplete field behavior', () => {
		expect(component).toBeInstanceOf(BaseAutocompleteFieldDirective);
		expect(component.fc).toBe(field.formControl);
	});
});
