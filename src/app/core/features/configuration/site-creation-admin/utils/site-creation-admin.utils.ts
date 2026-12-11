import { IDropdownOption } from '@avolta-ag/ng-library/types';
import {
	GRID_EMPTY_HEIGHT_PX,
	GRID_ROW_HEIGHT_PX,
	PROTECTED_FIELD_KEYS,
	PROTECTED_PROCESS_NAMES,
	PROTECTED_STEP_KEYS,
	SUB_PROCESS_HANDLER_KEY,
} from '../constants/site-creation-admin.constants';
import { FieldDependencyAdmin, StepDefinitionDetail, SubProcessConfig } from '../models/site-creation-admin.model';

/** Grids are sized to their rows (capped) because the library grid needs an explicit viewport height. */
export function gridScrollHeight(rowCount: number, maxVisibleRows: number): string {
	if (rowCount === 0) {
		return `${GRID_EMPTY_HEIGHT_PX}px`;
	}
	return `${Math.min(rowCount, maxVisibleRows) * GRID_ROW_HEIGHT_PX + 2}px`;
}

export function isProtectedStepKey(stepKey: string): boolean {
	return PROTECTED_STEP_KEYS.includes(stepKey);
}

export function isProtectedStep(step: StepDefinitionDetail, processName: string): boolean {
	return (
		isProtectedStepKey(step.stepKey) ||
		(step.handlerKey === SUB_PROCESS_HANDLER_KEY && PROTECTED_PROCESS_NAMES.includes(processName))
	);
}

export function isProtectedFieldKey(fieldKey: string): boolean {
	return PROTECTED_FIELD_KEYS.includes(fieldKey);
}

export function parseSubProcessConfig(config: string | null): SubProcessConfig | null {
	if (!config) {
		return null;
	}
	try {
		const parsed = JSON.parse(config) as Partial<SubProcessConfig>;
		return typeof parsed?.processDefinitionName === 'string'
			? {
					processDefinitionName: parsed.processDefinitionName,
					copyUpFieldKeys: Array.isArray(parsed.copyUpFieldKeys)
						? parsed.copyUpFieldKeys.filter((key): key is string => typeof key === 'string')
						: [],
				}
			: null;
	} catch {
		return null;
	}
}

export function serializeSubProcessConfig(processDefinitionName: string, copyUpFieldKeys: string[]): string {
	const config: SubProcessConfig = copyUpFieldKeys.length
		? { processDefinitionName, copyUpFieldKeys }
		: { processDefinitionName };
	return JSON.stringify(config);
}

/** True when the expression reads `#values['key']` (single or double quotes). */
export function expressionUsesKey(expression: string, key: string): boolean {
	return expression.includes(`#values['${key}']`) || expression.includes(`#values["${key}"]`);
}

export function rulesUsingKey(rules: FieldDependencyAdmin[], key: string): FieldDependencyAdmin[] {
	return rules.filter(rule => expressionUsesKey(rule.expression, key));
}

export function trimToNull(value: string | null | undefined): string | null {
	return value?.trim() || null;
}

export function toNumberOrNull(value: number | string | null | undefined): number | null {
	if (value === null || value === undefined || value === '') {
		return null;
	}
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : null;
}

export function toOptions(values: string[]): IDropdownOption[] {
	return values.map(value => ({ key: value, label: value }));
}

export function uniqueSorted(values: string[]): string[] {
	return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
}
