import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NOT_APPLICABLE } from './step-components/site-creation-wizard-location-classification';
import {
	formRawValue,
	preselectSingleOption,
	setApplicable,
	setApplicableAndReset,
	sortByCode,
	sortByText,
	setRequired,
	syncDependentSelect,
	toCodedDTOs,
	toConfiguredBrandOptions,
	toLookupOptions,
	toStringOptions,
} from './wizard-state.utils';

describe('wizard lookup ordering', () => {
	it('sorts text case-insensitively with accent-aware collation without mutating the source', () => {
		const names = ['éclair', 'Banana', 'apple', 'Álpha'];

		expect(sortByText(names, value => value)).toEqual(['Álpha', 'apple', 'Banana', 'éclair']);
		expect(names).toEqual(['éclair', 'Banana', 'apple', 'Álpha']);
		expect(toStringOptions(names).map(option => option.label)).toEqual([
			'Álpha',
			'apple',
			'Banana',
			'éclair',
		]);
	});

	it('sorts coded lookup options by code instead of their display description', () => {
		const options = [
			{ id: 1, code: 'Z-2', description: 'Alpha' },
			{ id: 2, code: 'A-10', description: 'Zulu' },
		];

		expect(sortByCode(options).map(option => option.code)).toEqual(['A-10', 'Z-2']);
		expect(toLookupOptions(options)).toEqual([
			{ key: 'A-10', label: 'Zulu' },
			{ key: 'Z-2', label: 'Alpha' },
		]);
	});

	it('keeps displayBrand and brandRegion on coded brand lookups', () => {
		expect(
			toCodedDTOs([
				{
					id: 1,
					code: 'BR-10042',
					description: 'Pop-up',
					displayBrand: 'Pop-up',
					brandRegion: 'Germany',
				},
			]),
		).toEqual([
			{
				id: 1,
				code: 'BR-10042',
				description: 'Pop-up',
				displayBrand: 'Pop-up',
				brandRegion: 'Germany',
			},
		]);
	});

	it('labels configured brand options as Display Brand - Brand Region', () => {
		expect(
			toConfiguredBrandOptions([
				{ code: 'BR-10042', description: 'Pop-up', displayBrand: 'Pop-up', brandRegion: 'Germany' },
				{ code: 'BR-00219', description: 'World Duty Free' },
				{ code: 'Acafe', description: 'Acafe', brandRegion: 'Global' },
			]),
		).toEqual([
			{ key: 'BR-10042', label: 'Pop-up - Germany' },
			{ key: 'BR-00219', label: 'World Duty Free' },
			{ key: 'Acafe', label: 'Acafe - Global' },
		]);
	});

	it('sorts lookups without a code by their visible name', () => {
		expect(
			toLookupOptions([
				{ id: 1, name: 'Éclair' },
				{ id: 2, name: 'apple' },
			]),
		).toEqual([
			{ key: '2', label: 'apple' },
			{ key: '1', label: 'Éclair' },
		]);
	});
});

describe('formRawValue', () => {
	it('keeps the value of a disabled control', () => {
		const form = new FormGroup({
			salesType: new FormControl<string | null>(null),
			shopGrade: new FormControl<string | null>(null),
		});
		const value = TestBed.runInInjectionContext(() => formRawValue(form));

		form.controls.salesType.setValue(NOT_APPLICABLE);
		form.controls.salesType.disable();

		expect(value().salesType).toBe(NOT_APPLICABLE);
	});
});

describe('setRequired', () => {
	it('emits an INVALID parent status when an empty control becomes required', () => {
		const control = new FormControl<string | null>(null);
		const form = new FormGroup({ control });
		const statuses: string[] = [];
		form.statusChanges.subscribe(status => statuses.push(status));

		setRequired(control, true);

		expect(form.status).toBe('INVALID');
		expect(statuses).toEqual(['INVALID']);
	});

	it('does not emit when the required state is already applied', () => {
		const control = new FormControl<string | null>(null, Validators.required);
		const statuses: string[] = [];
		control.statusChanges.subscribe(status => statuses.push(status));

		setRequired(control, true);

		expect(statuses).toEqual([]);
	});
});

describe('setApplicable', () => {
	it('disables an inapplicable control without clearing its value', () => {
		const control = new FormControl<string | null>('draft-value');

		setApplicable(control, false);

		expect(control.disabled).toBe(true);
		expect(control.value).toBe('draft-value');
	});

	it('enables an applicable control without changing its value', () => {
		const control = new FormControl<string | null>({ value: 'draft-value', disabled: true });

		setApplicable(control, true);

		expect(control.enabled).toBe(true);
		expect(control.value).toBe('draft-value');
	});
});

describe('setApplicableAndReset', () => {
	it('resets an inapplicable control before disabling it', () => {
		const control = new FormControl<string | null>('stale-value');

		setApplicableAndReset(control, false, null);

		expect(control.disabled).toBe(true);
		expect(control.value).toBeNull();
	});
});

describe('syncDependentSelect', () => {
	const options = (...keys: string[]) => keys.map(key => ({ key, label: key }));

	function setup(initialValue: string | null, initialLookup: string | null, initialOptions: string[]) {
		const control = new FormControl<string | null>(initialValue, Validators.required);
		const form = new FormGroup({ control });
		const lookup = signal<string | null>(initialLookup);
		const availableOptions = signal(options(...initialOptions));
		TestBed.runInInjectionContext(() =>
			syncDependentSelect({ control, options: availableOptions, lookup }),
		);
		TestBed.flushEffects();
		return { control, form, lookup, availableOptions };
	}

	it('keeps the initial value even when it is not among the first loaded options', () => {
		const { control } = setup('restored', 'parent', ['first', 'second']);

		expect(control.value).toBe('restored');
	});

	it('preserves a restored value until its lookup is ready, then clears it on a later lookup change', () => {
		const control = new FormControl<string | null>('Schengen');
		const lookup = signal<string | null>(null);
		const isLookupReady = signal(false);
		const availableOptions = signal(options());
		TestBed.runInInjectionContext(() =>
			syncDependentSelect({ control, options: availableOptions, lookup, isLookupReady }),
		);
		TestBed.flushEffects();

		lookup.set('airport');
		isLookupReady.set(true);
		TestBed.flushEffects();
		expect(control.value).toBe('Schengen');

		availableOptions.set(options(NOT_APPLICABLE, 'Schengen', 'Non-Schengen'));
		TestBed.flushEffects();
		expect(control.value).toBe('Schengen');

		lookup.set('port');
		availableOptions.set([]);
		TestBed.flushEffects();
		expect(control.value).toBeNull();
	});

	it('clears the value and invalidates the form when the lookup changes to several options', () => {
		const { control, form, lookup, availableOptions } = setup('only', 'parent', ['only']);

		lookup.set('other-parent');
		availableOptions.set(options('first', 'second'));
		TestBed.flushEffects();

		expect(control.value).toBeNull();
		expect(form.status).toBe('INVALID');
	});

	it('preselects the only option once the new lookup options load', () => {
		const { control, lookup, availableOptions } = setup('previous', 'parent', ['previous', 'other']);

		lookup.set('other-parent');
		availableOptions.set([]);
		TestBed.flushEffects();
		availableOptions.set(options('only'));
		TestBed.flushEffects();

		expect(control.value).toBe('only');
	});

	it('clears a placeholder value when the control becomes applicable again', () => {
		const { control } = setup(null, 'parent', ['first', 'second']);
		control.setValue('NOT_APPLICABLE');
		control.disable();
		TestBed.flushEffects();

		control.enable();
		TestBed.flushEffects();

		expect(control.value).toBeNull();
	});
});

describe('preselectSingleOption', () => {
	it('selects the value for the only available option', () => {
		const control = new FormControl<string | null>(null);

		preselectSingleOption(control, [{ value: 'only-option' }], option => option.value);

		expect(control.value).toBe('only-option');
	});

	it('leaves the control unchanged when there are multiple options or a value is already selected', () => {
		const control = new FormControl<string | null>('existing-value');

		preselectSingleOption(
			control,
			[{ value: 'first-option' }, { value: 'second-option' }],
			option => option.value,
		);
		preselectSingleOption(control, [{ value: 'only-option' }], option => option.value);

		expect(control.value).toBe('existing-value');
	});

	it('does not set a value on a disabled control', () => {
		const control = new FormControl<string | null>({ value: null, disabled: true });

		preselectSingleOption(control, [{ value: 'only-option' }], option => option.value);

		expect(control.value).toBeNull();
	});
});
