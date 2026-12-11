import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { PhoneInputFieldComponent } from './phone-input-field.component';

describe('PhoneInputFieldComponent', () => {
	let component: PhoneInputFieldComponent;
	let fixture: ComponentFixture<PhoneInputFieldComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [PhoneInputFieldComponent, NoopAnimationsModule],
		}).compileComponents();

		fixture = TestBed.createComponent(PhoneInputFieldComponent);
		component = fixture.componentInstance;
		component.field = { formControl: new FormControl(null) } as any;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should set selectedCountry from countryISO if phoneNumberInput exists', () => {
		component.countryISO = 'ch';
		const mockCountry = {
			name: 'Switzerland (Schweiz)',
			iso2: 'ch',
			dialCode: '41',
			priority: 0,
			flagClass: 'CH',
		};

		component.phoneNumberInput = {
			allCountries: [mockCountry],
			selectedCountry: null,
		} as any;

		component.getSelectedCountry();

		expect(component.phoneNumberInput.selectedCountry).toEqual(mockCountry);
	});

	it('should fallback to default country when no iso2 match exists', () => {
		component.countryISO = 'de';
		component.phoneNumberInput = {
			allCountries: [],
			selectedCountry: null,
		} as any;

		component.getSelectedCountry();

		expect(component.phoneNumberInput.selectedCountry).toEqual(
			expect.objectContaining({
				iso2: 'ch',
			})
		);
	});

	it('should return early if phoneNumberInput is undefined', () => {
		component.phoneNumberInput = undefined as any;

		const result = component.getSelectedCountry();

		expect(result).toBeUndefined();
	});
});
