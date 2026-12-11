import { computed, effect, Signal, untracked } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, Validators } from '@angular/forms';
import { WizardStepStatusType } from '@avolta-ag/ng-library/components/wizard';
import { IDropdownOption } from '@avolta-ag/ng-library/types';
import { ILookup } from 'app/shared/models/lookup.model';
import { distinctUntilChanged, map, Observable, of, switchMap } from 'rxjs';
import { WizardStepStatus } from '.';
import { PROGRESS_STATUS_LABEL, ProgressStatus, ProgressTagModel } from '../progress-tag';
import { IdCodeDescriptionDto } from './models';
import { formatConfiguredBrandDisplayLabel } from 'app/shared/utils/brand-region-display.util';

const ALPHABETICAL_COLLATOR = new Intl.Collator('en', { sensitivity: 'base' });
const DETERMINISTIC_TIE_BREAKER = new Intl.Collator('en', { sensitivity: 'variant' });

const WIZARD_STEP_DISPLAY_STATUS: Record<WizardStepStatus, WizardStepStatusType> = {
	[WizardStepStatus.NOT_STARTED]: 'pending',
	[WizardStepStatus.CURRENT]: 'active',
	[WizardStepStatus.COMPLETED]: 'completed',
	[WizardStepStatus.SKIPPED]: 'completed',
};

const WIZARD_STEP_TAG_SEVERITY: Record<WizardStepStatus, ProgressStatus> = {
	[WizardStepStatus.NOT_STARTED]: ProgressStatus.NOT_STARTED,
	[WizardStepStatus.CURRENT]: ProgressStatus.IN_PROGRESS,
	[WizardStepStatus.COMPLETED]: ProgressStatus.COMPLETED,
	[WizardStepStatus.SKIPPED]: ProgressStatus.SKIPPED,
};

/** Maps a backend step status to the av-wizard step status and the progress tag shown under the step. */
export function toWizardStepDisplay(stepStatus: WizardStepStatus | undefined): {
	status: WizardStepStatusType;
	tag: ProgressTagModel | undefined;
} {
	if (!stepStatus) {
		return { status: 'pending', tag: undefined };
	}
	const severity = WIZARD_STEP_TAG_SEVERITY[stepStatus];
	return {
		status: WIZARD_STEP_DISPLAY_STATUS[stepStatus],
		tag: {
			label: PROGRESS_STATUS_LABEL[severity],
			severity,
		},
	};
}

export interface LookupOptions<TLookup, TOption = IDropdownOption> {
	lookup: TLookup | null;
	options: TOption[];
}

/**
 * Tracks a form's raw value as a signal. Unlike `form.value`/`valueChanges`, the raw value includes
 * disabled controls, so placeholders such as "Not Applicable" still drive dependent lookups.
 */
export function formRawValue<TValue>(form: {
	valueChanges: Observable<unknown>;
	getRawValue: () => TValue;
}): Signal<TValue> {
	return toSignal(form.valueChanges.pipe(map(() => form.getRawValue())), {
		initialValue: form.getRawValue(),
	});
}

/** Tracks a form's validity as a signal. */
export function formValidity(form: AbstractControl): Signal<boolean> {
	const status = toSignal(form.statusChanges, { initialValue: form.status });
	return computed(() => status() === 'VALID');
}

/** Rebuilds a step's result from its raw form value whenever that form changes; `null` while the step is invalid. */
export function stepResult<TValue, TResult>(
	isValid: Signal<boolean>,
	form: { valueChanges: Observable<unknown>; getRawValue: () => TValue },
	build: (value: TValue) => TResult | null,
): Signal<TResult | null> {
	const changes = toSignal(form.valueChanges, { initialValue: null });
	return computed(() => {
		changes();
		return isValid() ? build(form.getRawValue()) : null;
	});
}

function dependentOptionsStream<TLookup, TOption>(
	lookup: Signal<TLookup | null>,
	load: (lookup: TLookup) => Observable<TOption[]>,
	isSameLookup: (previous: TLookup | null, current: TLookup | null) => boolean,
): Observable<LookupOptions<TLookup, TOption>> {
	return toObservable(lookup).pipe(
		distinctUntilChanged(isSameLookup),
		switchMap(value =>
			value === null
				? of({ lookup: value, options: [] })
				: load(value).pipe(map(options => ({ lookup: value, options }))),
		),
	);
}

/** Loads options for the current lookup and tags the result so stale responses are ignored by consumers. */
export function dependentOptions<TLookup, TOption>(
	lookup: Signal<TLookup | null>,
	load: (lookup: TLookup) => Observable<TOption[]>,
	isSameLookup: (previous: TLookup | null, current: TLookup | null) => boolean = Object.is,
): Signal<LookupOptions<TLookup, TOption> | undefined> {
	return toSignal(dependentOptionsStream(lookup, load, isSameLookup));
}

/** Returns options only when they correspond to the current lookup. */
export function optionsForLookup<TLookup, TOption>(
	response: LookupOptions<TLookup, TOption> | undefined,
	lookup: TLookup | null,
	isSameLookup: (previous: TLookup | null, current: TLookup | null) => boolean = Object.is,
): TOption[] {
	return response && isSameLookup(response.lookup, lookup) ? response.options : [];
}

/** Indicates whether options have loaded for the current lookup, including an empty response. */
export function hasOptionsForLookup<TLookup, TOption>(
	response: LookupOptions<TLookup, TOption> | undefined,
	lookup: TLookup | null,
	isSameLookup: (previous: TLookup | null, current: TLookup | null) => boolean = Object.is,
): boolean {
	return response !== undefined && isSameLookup(response.lookup, lookup);
}

/** Builds an `isSameLookup` comparator for composite lookups that compares only the given fields. */
export function sameLookupFields<TLookup>(
	...fields: (keyof TLookup)[]
): (previous: TLookup | null, current: TLookup | null) => boolean {
	return (previous, current) => fields.every(field => previous?.[field] === current?.[field]);
}

/** Returns a copy sorted by a text key, case-insensitively with locale-aware accent handling. */
export function sortByText<T>(values: readonly T[], getText: (value: T) => string): T[] {
	return [...values].sort((first, second) => {
		const firstText = getText(first);
		const secondText = getText(second);
		return (
			ALPHABETICAL_COLLATOR.compare(firstText, secondText) ||
			DETERMINISTIC_TIE_BREAKER.compare(firstText, secondText)
		);
	});
}

/** Returns a copy ordered by the record's code. */
export function sortByCode<T extends { code: string }>(values: readonly T[]): T[] {
	return sortByText(values, value => value.code);
}

/** Sorts coded lookups by code, falling back to the value's visible text when it has no code. */
export function sortLookupValues<T extends ILookup>(values: readonly T[]): T[] {
	return sortByText(
		values,
		value => value.code ?? value.label ?? value.description ?? value.name ?? value.value ?? '',
	);
}

export function toStringOptions(values: string[]): IDropdownOption[] {
	return sortByText(values, value => value).map(value => ({ key: value, label: value }));
}

/** Converts lookup DTOs to dropdown options using the common code/value and label conventions. */
export function toLookupOptions(values: ILookup[]): IDropdownOption[] {
	return sortLookupValues(values).map(value => {
		const key =
			value.code ?? value.value ?? value.id?.toString() ?? value.name ?? value.description ?? '';
		return {
			key,
			label: value.label ?? value.description ?? value.name ?? value.code ?? value.value ?? key,
		};
	});
}

/** Converts `{ id, name }` records to dropdown options. */
export function toDropdownOptions(entries: { id: string | number; name: string }[]): IDropdownOption[] {
	return entries.map(entry => ({ key: entry.id, label: entry.name }));
}

/** Resolves a selected code back to its DTO; `null` when nothing is selected or the code is unknown. */
export function findByCode<T extends { code: string }>(options: T[], code: string | null): T | null {
	return code ? options.find(option => option.code === code) ?? null : null;
}

/** Maps lookup records to DTOs, dropping records without an `id` or `code`. */
export function toCodedDTOs<TDTO extends IdCodeDescriptionDto = IdCodeDescriptionDto>(
	values: { id?: number; code?: string; description?: string; displayBrand?: string; brandRegion?: string }[],
): TDTO[] {
	return values
		.filter(
			(value): value is { id: number; code: string; description?: string; displayBrand?: string; brandRegion?: string } =>
				typeof value.id === 'number' && !!value.code,
		)
		.map(value => {
			const dto: IdCodeDescriptionDto = {
				id: value.id,
				code: value.code,
				description: value.description ?? value.code,
			};
			if (value.displayBrand) {
				dto.displayBrand = value.displayBrand;
			}
			if (value.brandRegion) {
				dto.brandRegion = value.brandRegion;
			}
			return dto as TDTO;
		});
}

/** Builds dropdown options keyed by DTO `code` and labelled by `description`. */
export function toCodeOptions(dtos: { code: string; description: string }[]): IDropdownOption[] {
	return dtos.map(dto => ({ key: dto.code, label: dto.description }));
}

/** Builds configured brand options as Display Brand - Brand Region when a region is present. */
export function toConfiguredBrandOptions(
	dtos: { code: string; description: string; displayBrand?: string; brandRegion?: string }[],
): IDropdownOption[] {
	return dtos.map(dto => ({
		key: dto.code,
		label: formatConfiguredBrandDisplayLabel(dto, dto.description),
	}));
}

export function toCodeDescOptions(dtos: { code: string; description: string }[]): IDropdownOption[] {
	return dtos.map(dto => ({ key: dto.code, label: `${dto.code} - ${dto.description}` }));
}

/**
 * Adds or removes the required validator without disturbing other validators.
 * Emits status changes so signals derived from `statusChanges` (e.g. `formValidity`) stay in sync.
 */
export function setRequired(control: AbstractControl, required: boolean): void {
	if (control.hasValidator(Validators.required) === required) {
		return;
	}
	if (required) {
		control.addValidators(Validators.required);
	} else {
		control.removeValidators(Validators.required);
	}
	control.updateValueAndValidity();
}

/** Configuration for {@link syncDependentSelect}. */
export interface DependentSelectConfig<TLookup> {
	control: AbstractControl;
	options: Signal<readonly IDropdownOption[]>;
	/** Selection the options depend on; when omitted the options are treated as independent. */
	lookup?: Signal<TLookup | null>;
	/** Defers synchronization until the lookup can be derived from loaded reference data. */
	isLookupReady?: Signal<boolean>;
	isSameLookup?: (previous: TLookup | null, current: TLookup | null) => boolean;
}

/**
 * Keeps a dependent dropdown consistent with what it depends on: clears it whenever its lookup changes
 * or it becomes applicable again, then preselects the only option once options are available.
 * The initial value (e.g. a restored draft) is kept. Must be called in an injection context.
 */
export function syncDependentSelect<TLookup>({
	control,
	options,
	lookup,
	isLookupReady,
	isSameLookup = Object.is,
}: DependentSelectConfig<TLookup>): void {
	const isEnabled = toSignal(control.statusChanges.pipe(map(() => control.enabled)), {
		initialValue: control.enabled,
	});
	let previousLookup: TLookup | null = null;
	let wasEnabled = control.enabled;
	let isFirstRun = true;

	effect(
		() => {
			if (isLookupReady && !isLookupReady()) {
				return;
			}
			const currentLookup = lookup?.() ?? null;
			const currentOptions = options();
			const enabled = isEnabled();
			untracked(() => {
				const lookupChanged = !isFirstRun && !isSameLookup(previousLookup, currentLookup);
				const becameEnabled = enabled && !wasEnabled;
				previousLookup = currentLookup;
				wasEnabled = enabled;
				isFirstRun = false;
				if (!enabled) {
					return;
				}
				if ((lookupChanged || becameEnabled) && control.value !== null) {
					control.setValue(null);
				}
				preselectSingleOption(control, currentOptions, option => option.key);
			});
		},
		{ allowSignalWrites: true },
	);
}

/** Preselects the only available option; the user must choose when there are several. */
export function preselectSingleOption<TControl extends AbstractControl, TOption>(
	control: TControl,
	options: readonly TOption[],
	getValue: (option: TOption) => TControl['value'],
): void {
	if (
		options.length === 1 &&
		control.enabled &&
		(control.value === null || control.value === undefined || control.value === '')
	) {
		control.setValue(getValue(options[0]));
	}
}

/** Enables an applicable control; otherwise resets it to `resetValue` and disables it. */
export function setApplicableAndReset(
	control: AbstractControl,
	applicable: boolean,
	resetValue: unknown,
): void {
	if (!applicable && control.value !== resetValue) {
		control.setValue(resetValue, { emitEvent: true });
	}
	setApplicable(control, applicable);
}

/** Enables an applicable control or disables it without changing its current value. */
export function setApplicable(control: AbstractControl, applicable: boolean): void {
	if (applicable) {
		if (control.disabled) {
			control.enable({ emitEvent: true });
		}
		return;
	}
	if (control.enabled) {
		control.disable({ emitEvent: true });
	}
}
