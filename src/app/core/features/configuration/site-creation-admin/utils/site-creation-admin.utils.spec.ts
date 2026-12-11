import { FormControl, FormGroup } from '@angular/forms';
import { FieldDependencyAdmin, StepDefinitionDetail } from '../models/site-creation-admin.model';
import {
	maxItemsValidator,
	notBlankValidator,
	notGreaterThanSiblingValidator,
	requiredWithSiblingValidator,
	reservedPrefixValidator,
} from './site-creation-admin-validators';
import {
	expressionUsesKey,
	gridScrollHeight,
	isProtectedFieldKey,
	isProtectedStep,
	isProtectedStepKey,
	parseSubProcessConfig,
	rulesUsingKey,
	serializeSubProcessConfig,
	toNumberOrNull,
	toOptions,
	trimToNull,
	uniqueSorted,
} from './site-creation-admin.utils';

function step(overrides: Partial<StepDefinitionDetail>): StepDefinitionDetail {
	return {
		id: 1,
		sequenceNo: 1,
		stepKey: 'CUSTOM',
		handlerKey: 'MANUAL_INPUT',
		required: true,
		config: null,
		fields: [],
		dependencies: [],
		...overrides,
	};
}

describe('site-creation-admin utils', () => {
	it('should size a grid to its rows, capped, with a minimum when empty', () => {
		expect(gridScrollHeight(0, 8)).toBe('120px');
		expect(gridScrollHeight(2, 8)).toBe('84px');
		expect(gridScrollHeight(20, 8)).toBe('330px');
	});

	it('should mark seeded step keys and seeded sub-process steps as protected', () => {
		expect(isProtectedStep(step({ stepKey: 'WIZARD_STEP_1' }), 'any')).toBe(true);
		expect(isProtectedStep(step({ handlerKey: 'SUB_PROCESS' }), 'site-creation-wizard-v1')).toBe(true);
		expect(isProtectedStep(step({ handlerKey: 'SUB_PROCESS' }), 'my-process')).toBe(false);
		expect(isProtectedStep(step({}), 'site-creation-wizard-v1')).toBe(false);
	});

	it('should round-trip a SUB_PROCESS config', () => {
		const config = serializeSubProcessConfig('child', ['a', 'b']);

		expect(parseSubProcessConfig(config)).toEqual({ processDefinitionName: 'child', copyUpFieldKeys: ['a', 'b'] });
		expect(serializeSubProcessConfig('child', [])).toBe('{"processDefinitionName":"child"}');
		expect(parseSubProcessConfig('not json')).toBeNull();
		expect(parseSubProcessConfig(null)).toBeNull();
		expect(parseSubProcessConfig('{"copyUpFieldKeys":["a"]}')).toBeNull();
		expect(parseSubProcessConfig('{"processDefinitionName":"child","copyUpFieldKeys":"bad"}')).toEqual({
			processDefinitionName: 'child',
			copyUpFieldKeys: [],
		});
		expect(parseSubProcessConfig('{"processDefinitionName":"child","copyUpFieldKeys":[1,"ok",null]}')).toEqual({
			processDefinitionName: 'child',
			copyUpFieldKeys: ['ok'],
		});
	});

	it('should expose protected key helpers and option helpers', () => {
		expect(isProtectedStepKey('WIZARD_STEP_1')).toBe(true);
		expect(isProtectedStepKey('CUSTOM')).toBe(false);
		expect(isProtectedFieldKey('global_name')).toBe(true);
		expect(isProtectedFieldKey('city_id')).toBe(false);
		expect(toOptions(['b', 'a'])).toEqual([
			{ key: 'b', label: 'b' },
			{ key: 'a', label: 'a' },
		]);
		expect(uniqueSorted(['b', 'a', 'b'])).toEqual(['a', 'b']);
	});

	it('should find rule expressions that read a key', () => {
		const rules = [
			{ id: 1, expression: "#values['hybrid_flag'] == 'true'" },
			{ id: 2, expression: '#values["hybrid_flag"] != null' },
			{ id: 3, expression: "#values['other'] == 'x'" },
		] as FieldDependencyAdmin[];

		expect(expressionUsesKey(rules[0].expression, 'hybrid')).toBe(false);
		expect(rulesUsingKey(rules, 'hybrid_flag').map(rule => rule.id)).toEqual([1, 2]);
	});

	it('should normalise empty values', () => {
		expect(trimToNull('  ')).toBeNull();
		expect(trimToNull(' a ')).toBe('a');
		expect(trimToNull(undefined)).toBeNull();
		expect(toNumberOrNull('')).toBeNull();
		expect(toNumberOrNull('4.5')).toBe(4.5);
		expect(toNumberOrNull(null)).toBeNull();
		expect(toNumberOrNull(undefined)).toBeNull();
		expect(toNumberOrNull('abc')).toBeNull();
		expect(toNumberOrNull(7)).toBe(7);
	});
});

describe('site-creation-admin validators', () => {
	it('should reject blank text and the reserved prefix', () => {
		expect(notBlankValidator(new FormControl('   '))).toEqual({ required: true });
		expect(notBlankValidator(new FormControl('a'))).toBeNull();
		expect(reservedPrefixValidator(new FormControl('_region'))).toEqual({ reservedPrefix: true });
		expect(reservedPrefixValidator(new FormControl('region'))).toBeNull();
	});

	it('should limit the number of selected items', () => {
		expect(maxItemsValidator(2)(new FormControl(['a', 'b', 'c']))).toEqual({ maxItems: { max: 2 } });
		expect(maxItemsValidator(2)(new FormControl(['a']))).toBeNull();
	});

	it('should require both target table and column, or neither', () => {
		const form = new FormGroup({
			targetTable: new FormControl('', requiredWithSiblingValidator('targetColumn')),
			targetColumn: new FormControl('city_id', requiredWithSiblingValidator('targetTable')),
		});
		form.controls.targetTable.updateValueAndValidity();

		expect(form.controls.targetTable.errors).toEqual({ requiredWithSibling: true });
		expect(form.controls.targetColumn.errors).toBeNull();

		form.controls.targetColumn.setValue('');
		form.controls.targetTable.updateValueAndValidity();
		expect(form.controls.targetTable.errors).toBeNull();

		expect(requiredWithSiblingValidator('missing')(new FormControl(''))).toBeNull();
		expect(maxItemsValidator(2)(new FormControl(null))).toBeNull();
		expect(reservedPrefixValidator(new FormControl(null))).toBeNull();
		expect(notBlankValidator(new FormControl(null))).toBeNull();
	});

	it('should reject a minimum above the maximum', () => {
		const form = new FormGroup({
			minValue: new FormControl<number | null>(10, notGreaterThanSiblingValidator('maxValue')),
			maxValue: new FormControl<number | null>(5),
		});
		form.controls.minValue.updateValueAndValidity();
		expect(form.controls.minValue.errors).toEqual({ greaterThanSibling: true });

		form.controls.maxValue.setValue(null);
		form.controls.minValue.updateValueAndValidity();
		expect(form.controls.minValue.errors).toBeNull();
	});
});
