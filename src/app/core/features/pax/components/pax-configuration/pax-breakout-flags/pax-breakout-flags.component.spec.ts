import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  PaxBreakoutFlagsComponent,
} from './pax-breakout-flags.component';
import {
	DEFAULT_PAX_BREAKOUT_FLAGS,
	PAX_BREAKOUT_FLAGS_PRISTINE_TOOLTIP,
	PAX_BREAKOUT_FLAGS_REQUIRED_TOOLTIP,
	PaxBreakoutFlags,
} from './pax-breakout-flags.constants';

describe('PaxBreakoutFlagsComponent', () => {
	let component: PaxBreakoutFlagsComponent;
	let fixture: ComponentFixture<PaxBreakoutFlagsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [PaxBreakoutFlagsComponent],
		}).compileComponents();

		fixture = TestBed.createComponent(PaxBreakoutFlagsComponent);
		component = fixture.componentInstance;
		fixture.componentRef.setInput('paxBreakoutFlags', DEFAULT_PAX_BREAKOUT_FLAGS);
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should default the terminal/store breakout flag to Yes and disable it', () => {
		const control = component.breakoutFlagsForm.controls.byTerminalStore;

		expect(control?.value).toBe(true);
		expect(control?.disabled).toBe(true);
	});

	it('should update isFormValid and emit the breakout flags when onSaveConfiguration is called', () => {
		const jestSpy = jest.spyOn(component.saveConfiguration, 'emit');

		const expectedValue: PaxBreakoutFlags = {
			byTerminalStore: true,
			byDestination: true,
			byDestinationByTerminal: false,
		};

		component.breakoutFlagsForm.markAsDirty();
		component.breakoutFlagsForm.controls.byDestination.setValue(expectedValue.byDestination);
		component.breakoutFlagsForm.controls.byDestinationByTerminal.setValue(
			expectedValue.byDestinationByTerminal,
		);

		expect(component.isFormValid()).toBe(true);

		component.onSaveConfiguration();

		expect(jestSpy).toHaveBeenCalledWith(expectedValue);
	});

	it('should patch the form from the paxBreakoutFlags input signal', () => {
		const values: PaxBreakoutFlags = {
			byTerminalStore: true,
			byDestination: true,
			byDestinationByTerminal: false,
		};

		fixture.componentRef.setInput('paxBreakoutFlags', values);
		fixture.detectChanges();

		expect(component.breakoutFlagsForm.getRawValue()).toEqual(values);
	});

	it('should normalize invalid NO/YES flags from the input to NO/NO', () => {
		const values: PaxBreakoutFlags = {
			byTerminalStore: true,
			byDestination: false,
			byDestinationByTerminal: true,
		};

		fixture.componentRef.setInput('paxBreakoutFlags', values);
		fixture.detectChanges();

		expect(component.breakoutFlagsForm.getRawValue()).toEqual({
			byTerminalStore: true,
			byDestination: false,
			byDestinationByTerminal: false,
		});
	});

	it('should force Dest-by-Terminal to No when Destination is set to No', () => {
		component.breakoutFlagsForm.controls.byDestination.setValue(true);
		component.breakoutFlagsForm.controls.byDestinationByTerminal.setValue(true);

		component.breakoutFlagsForm.controls.byDestination.setValue(false);

		expect(component.breakoutFlagsForm.controls.byDestinationByTerminal.value).toBe(false);
		expect(component.breakoutFlagsForm.controls.byDestinationByTerminal.enabled).toBe(true);
	});

	it('should set Destination to Yes when Dest-by-Terminal is set to Yes', () => {
		component.breakoutFlagsForm.controls.byDestination.setValue(false);
		component.breakoutFlagsForm.controls.byDestinationByTerminal.setValue(false);

		component.breakoutFlagsForm.controls.byDestinationByTerminal.setValue(true);

		expect(component.breakoutFlagsForm.controls.byDestination.value).toBe(true);
		expect(component.breakoutFlagsForm.controls.byDestinationByTerminal.value).toBe(true);
	});

	it('should allow Destination Yes with Dest-by-Terminal No', () => {
		component.breakoutFlagsForm.controls.byDestination.setValue(true);
		component.breakoutFlagsForm.controls.byDestinationByTerminal.setValue(false);

		expect(component.breakoutFlagsForm.controls.byDestination.value).toBe(true);
		expect(component.breakoutFlagsForm.controls.byDestinationByTerminal.value).toBe(false);
	});

	it('should show the pristine tooltip when the form is still untouched', () => {
		fixture.componentRef.setInput('paxBreakoutFlags', DEFAULT_PAX_BREAKOUT_FLAGS);
		fixture.detectChanges();

		expect(component.breakoutFlagsForm.pristine).toBe(true);
		expect(component.breakoutFlagsForm.invalid).toBe(true);
		expect(component.isFormValid()).toBe(false);
		expect(component.saveButtonTooltip()).toBe(PAX_BREAKOUT_FLAGS_PRISTINE_TOOLTIP);
	});

	it('should show the required tooltip when the form is dirty but invalid', () => {
		component.breakoutFlagsForm.controls.byDestination.setValue(true);
		component.breakoutFlagsForm.controls.byDestinationByTerminal.setValue(null);
		component.breakoutFlagsForm.markAsDirty();
		component.breakoutFlagsForm.updateValueAndValidity();

		expect(component.breakoutFlagsForm.dirty).toBe(true);
		expect(component.breakoutFlagsForm.invalid).toBe(true);
		expect(component.isFormValid()).toBe(false);
		expect(component.saveButtonTooltip()).toBe(PAX_BREAKOUT_FLAGS_REQUIRED_TOOLTIP);
	});

	it('should enable save when the form is dirty and valid', () => {
		component.breakoutFlagsForm.controls.byDestination.setValue(true);
		component.breakoutFlagsForm.controls.byDestinationByTerminal.setValue(false);
		component.breakoutFlagsForm.markAsDirty();
		component.breakoutFlagsForm.updateValueAndValidity();

		expect(component.breakoutFlagsForm.dirty).toBe(true);
		expect(component.breakoutFlagsForm.valid).toBe(true);
		expect(component.isFormValid()).toBe(true);
		expect(component.saveButtonTooltip()).toBe('');
	});
});
