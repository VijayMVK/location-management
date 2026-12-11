import {
	ChangeDetectionStrategy,
	Component,
	computed,
	HostBinding,
	input,
	output,
	signal,
	ViewEncapsulation,
} from '@angular/core';
import { Button } from '@avolta-ag/ng-library/components/button';
import { Card } from '@avolta-ag/ng-library/components/card';
import {
	GridBodyCell,
	GridBodyRow,
	GridEmptyColumn,
	GridModule,
	IGridColumn,
} from '@avolta-ag/ng-library/components/grid';
import { Icon } from '@avolta-ag/ng-library/components/icon';
import { Tab, TabGroup } from '@avolta-ag/ng-library/components/tab';
import { Tag } from '@avolta-ag/ng-library/components/tag';
import { Tooltip } from '@avolta-ag/ng-library/components/tooltip';
import {
	LOCKED_HINT,
	NOT_YET_APPLIED_LABEL,
	RULE_TYPE_OPTIONS,
} from '../../../constants/site-creation-admin.constants';
import {
	FieldDefinitionAdmin,
	FieldDependencyAdmin,
	FieldRow,
	HandlerInfo,
	RuleRow,
	StepDefinitionDetail,
} from '../../../models/site-creation-admin.model';
import { gridScrollHeight } from '../../../utils/site-creation-admin.utils';
import {
	EMPTY_FIELDS_STATE,
	EMPTY_RULES_NO_FIELDS_STATE,
	EMPTY_RULES_STATE,
	FIELD_COLUMNS,
	RULE_COLUMNS,
	STEP_CARD_TAB_FIELDS,
	STEP_CARD_TAB_RULES,
	STEP_GRID_MAX_VISIBLE_ROWS,
	StepCardEmptyState,
	StepCardTab,
} from './process-step-card.constants';

@Component({
	selector: 'app-process-step-card',
	standalone: true,
	imports: [Card, Button, Icon, Tag, Tooltip, TabGroup, Tab, GridModule, GridBodyRow, GridBodyCell, GridEmptyColumn],
	templateUrl: './process-step-card.component.html',
	styleUrls: ['../../site-creation-admin-common.scss', './process-step-card.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
	encapsulation: ViewEncapsulation.None,
})
export class ProcessStepCardComponent {
	@HostBinding('class') readonly hostClass = 'process-step-card';

	readonly step = input.required<StepDefinitionDetail>();
	readonly handler = input<HandlerInfo | undefined>(undefined);
	readonly isLocked = input(false);
	readonly isProtected = input(false);
	readonly isFirst = input(false);
	readonly isLast = input(false);
	readonly busy = input(false);

	readonly moveUp = output<void>();
	readonly moveDown = output<void>();
	readonly editStep = output<void>();
	readonly deleteStep = output<void>();
	readonly addField = output<void>();
	readonly editField = output<FieldDefinitionAdmin>();
	readonly deleteField = output<FieldDefinitionAdmin>();
	readonly addRule = output<void>();
	readonly editRule = output<FieldDependencyAdmin>();
	readonly deleteRule = output<FieldDependencyAdmin>();

	readonly fieldColumns: IGridColumn<FieldRow>[] = FIELD_COLUMNS;
	readonly ruleColumns: IGridColumn<RuleRow>[] = RULE_COLUMNS;
	readonly lockedHint = LOCKED_HINT;
	readonly notYetAppliedLabel = NOT_YET_APPLIED_LABEL;

	readonly selectedTab = signal<StepCardTab>(STEP_CARD_TAB_FIELDS);
	readonly fieldsTabId = computed(() => `step-${this.step().id}-${STEP_CARD_TAB_FIELDS}`);
	readonly rulesTabId = computed(() => `step-${this.step().id}-${STEP_CARD_TAB_RULES}`);
	readonly selectedTabId = computed(() =>
		this.selectedTab() === STEP_CARD_TAB_RULES ? this.rulesTabId() : this.fieldsTabId(),
	);
	readonly showsRules = computed(() => this.selectedTab() === STEP_CARD_TAB_RULES);

	readonly title = computed(() => `${this.step().sequenceNo}. ${this.step().stepKey}`);

	readonly fieldRows = computed<FieldRow[]>(() =>
		[...this.step().fields]
			.sort((a, b) => a.displayOrder - b.displayOrder)
			.map(field => ({
				id: field.id,
				displayOrder: field.displayOrder,
				fieldKey: field.fieldKey,
				label: field.label,
				dataType: field.dataType,
				required: field.required ? 'Yes' : 'No',
				mapping: field.targetTable && field.targetColumn ? `${field.targetTable}.${field.targetColumn}` : '—',
				actions: '',
			})),
	);

	readonly ruleRows = computed<RuleRow[]>(() =>
		this.step().dependencies.map(rule => ({
			id: rule.id,
			targetFieldKey: rule.targetFieldKey,
			ruleType: RULE_TYPE_OPTIONS[rule.ruleType]?.label ?? rule.ruleType,
			expression: rule.expression,
			message: rule.message ?? '',
			actions: '',
		})),
	);

	readonly emptyState = computed<StepCardEmptyState | null>(() => {
		if (!this.showsRules()) {
			return this.fieldRows().length === 0 ? EMPTY_FIELDS_STATE : null;
		}
		if (this.ruleRows().length > 0) {
			return null;
		}
		return this.step().fields.length === 0 ? EMPTY_RULES_NO_FIELDS_STATE : EMPTY_RULES_STATE;
	});

	readonly fieldsTabLabel = computed(() => `Fields (${this.step().fields.length})`);
	readonly rulesTabLabel = computed(() => `Rules (${this.step().dependencies.length})`);

	readonly fieldsScrollHeight = computed(() =>
		gridScrollHeight(this.fieldRows().length, STEP_GRID_MAX_VISIBLE_ROWS),
	);
	readonly rulesScrollHeight = computed(() =>
		gridScrollHeight(this.ruleRows().length, STEP_GRID_MAX_VISIBLE_ROWS),
	);

	selectTab(tabId: string | null): void {
		if (tabId) {
			this.selectedTab.set(tabId === this.rulesTabId() ? STEP_CARD_TAB_RULES : STEP_CARD_TAB_FIELDS);
		}
	}

	onEditField(id: number): void {
		const field = this.step().fields.find(candidate => candidate.id === id);
		if (field) {
			this.editField.emit(field);
		}
	}

	onDeleteField(id: number): void {
		const field = this.step().fields.find(candidate => candidate.id === id);
		if (field) {
			this.deleteField.emit(field);
		}
	}

	onEditRule(id: number): void {
		const rule = this.step().dependencies.find(candidate => candidate.id === id);
		if (rule) {
			this.editRule.emit(rule);
		}
	}

	onDeleteRule(id: number): void {
		const rule = this.step().dependencies.find(candidate => candidate.id === id);
		if (rule) {
			this.deleteRule.emit(rule);
		}
	}
}
