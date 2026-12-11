import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
	FieldDefinitionAdmin,
	FieldDependencyAdmin,
	StepDefinitionDetail,
} from '../../../models/site-creation-admin.model';
import { ProcessStepCardComponent } from './process-step-card.component';
import {
	EMPTY_FIELDS_STATE,
	EMPTY_RULES_NO_FIELDS_STATE,
	EMPTY_RULES_STATE,
	FIELD_COLUMNS,
	RULE_COLUMNS,
	STEP_CARD_TAB_FIELDS,
	STEP_CARD_TAB_RULES,
} from './process-step-card.constants';

const STEP: StepDefinitionDetail = {
	id: 11,
	sequenceNo: 1,
	stepKey: 'WIZARD_STEP_1',
	handlerKey: 'MANUAL_INPUT',
	required: true,
	config: null,
	fields: [
		{
			id: 102,
			fieldKey: 'city_id',
			label: 'City',
			dataType: 'NUMBER',
			required: false,
			displayOrder: 1,
		},
		{
			id: 101,
			fieldKey: 'global_name',
			label: 'Name',
			dataType: 'STRING',
			required: true,
			displayOrder: 2,
			targetTable: 'location',
			targetColumn: 'name',
		},
	],
	dependencies: [
		{ id: 501, targetFieldKey: 'global_name', ruleType: 'VISIBLE_IF', expression: 'true', message: null },
		{
			id: 502,
			targetFieldKey: 'city_id',
			ruleType: 'WARNING_IF',
			expression: "#values['city_id'] != null",
			message: 'Check city',
		},
	],
};

const EMPTY_STEP: StepDefinitionDetail = {
	...STEP,
	fields: [],
	dependencies: [],
};

describe('ProcessStepCardComponent', () => {
	let fixture: ComponentFixture<ProcessStepCardComponent>;
	let component: ProcessStepCardComponent;

	async function setup(step: StepDefinitionDetail = STEP): Promise<void> {
		await TestBed.configureTestingModule({
			imports: [ProcessStepCardComponent],
		})
			.overrideComponent(ProcessStepCardComponent, {
				set: { template: '', imports: [] },
			})
			.compileComponents();

		fixture = TestBed.createComponent(ProcessStepCardComponent);
		component = fixture.componentInstance;
		fixture.componentRef.setInput('step', step);
		fixture.detectChanges();
	}

	afterEach(() => TestBed.resetTestingModule());

	it('should expose grid column constants', async () => {
		await setup();

		expect(FIELD_COLUMNS.length).toBeGreaterThan(0);
		expect(RULE_COLUMNS.length).toBeGreaterThan(0);
		expect(component.fieldColumns).toBe(FIELD_COLUMNS);
		expect(component.ruleColumns).toBe(RULE_COLUMNS);
	});

	describe('computeds', () => {
		it('should build fieldRows sorted by displayOrder', async () => {
			await setup();

			expect(component.title()).toBe('1. WIZARD_STEP_1');
			expect(component.fieldsTabLabel()).toBe('Fields (2)');
			expect(component.rulesTabLabel()).toBe('Rules (2)');
			expect(component.fieldRows()).toEqual([
				{
					id: 102,
					displayOrder: 1,
					fieldKey: 'city_id',
					label: 'City',
					dataType: 'NUMBER',
					required: 'No',
					mapping: '—',
					actions: '',
				},
				{
					id: 101,
					displayOrder: 2,
					fieldKey: 'global_name',
					label: 'Name',
					dataType: 'STRING',
					required: 'Yes',
					mapping: 'location.name',
					actions: '',
				},
			]);
		});

		it('should build ruleRows with labels and messages', async () => {
			await setup();

			expect(component.ruleRows()).toEqual([
				{
					id: 501,
					targetFieldKey: 'global_name',
					ruleType: 'Visible If',
					expression: 'true',
					message: '',
					actions: '',
				},
				{
					id: 502,
					targetFieldKey: 'city_id',
					ruleType: 'Warning If',
					expression: "#values['city_id'] != null",
					message: 'Check city',
					actions: '',
				},
			]);
		});

		it('should show EMPTY_FIELDS_STATE when fields tab is empty', async () => {
			await setup(EMPTY_STEP);

			expect(component.emptyState()).toEqual(EMPTY_FIELDS_STATE);
		});

		it('should show EMPTY_RULES_STATE when rules tab is empty but fields exist', async () => {
			await setup({ ...STEP, dependencies: [] });
			component.selectTab(component.rulesTabId());

			expect(component.emptyState()).toEqual(EMPTY_RULES_STATE);
		});

		it('should show EMPTY_RULES_NO_FIELDS_STATE when rules tab has neither', async () => {
			await setup(EMPTY_STEP);
			component.selectTab(component.rulesTabId());

			expect(component.emptyState()).toEqual(EMPTY_RULES_NO_FIELDS_STATE);
		});

		it('should return null emptyState when the active tab has rows', async () => {
			await setup();

			expect(component.emptyState()).toBeNull();
			component.selectTab(component.rulesTabId());
			expect(component.emptyState()).toBeNull();
		});
	});

	describe('selectTab', () => {
		it('should switch between fields and rules', async () => {
			await setup();

			expect(component.selectedTab()).toBe(STEP_CARD_TAB_FIELDS);
			expect(component.showsRules()).toBe(false);

			component.selectTab(component.rulesTabId());
			expect(component.selectedTab()).toBe(STEP_CARD_TAB_RULES);
			expect(component.showsRules()).toBe(true);
			expect(component.selectedTabId()).toBe(component.rulesTabId());

			component.selectTab(component.fieldsTabId());
			expect(component.selectedTab()).toBe(STEP_CARD_TAB_FIELDS);
			expect(component.selectedTabId()).toBe(component.fieldsTabId());
		});

		it('should ignore a null tab id', async () => {
			await setup();
			component.selectTab(component.rulesTabId());

			component.selectTab(null);

			expect(component.selectedTab()).toBe(STEP_CARD_TAB_RULES);
		});
	});

	describe('field / rule actions', () => {
		it('should emit edit/delete for known field ids', async () => {
			await setup();
			const edited: FieldDefinitionAdmin[] = [];
			const deleted: FieldDefinitionAdmin[] = [];
			component.editField.subscribe(field => edited.push(field));
			component.deleteField.subscribe(field => deleted.push(field));

			component.onEditField(101);
			component.onDeleteField(102);

			expect(edited.map(field => field.id)).toEqual([101]);
			expect(deleted.map(field => field.id)).toEqual([102]);
		});

		it('should no-op for missing field ids', async () => {
			await setup();
			const edited = jest.fn();
			const deleted = jest.fn();
			component.editField.subscribe(edited);
			component.deleteField.subscribe(deleted);

			component.onEditField(999);
			component.onDeleteField(999);

			expect(edited).not.toHaveBeenCalled();
			expect(deleted).not.toHaveBeenCalled();
		});

		it('should emit edit/delete for known rule ids', async () => {
			await setup();
			const edited: FieldDependencyAdmin[] = [];
			const deleted: FieldDependencyAdmin[] = [];
			component.editRule.subscribe(rule => edited.push(rule));
			component.deleteRule.subscribe(rule => deleted.push(rule));

			component.onEditRule(501);
			component.onDeleteRule(502);

			expect(edited.map(rule => rule.id)).toEqual([501]);
			expect(deleted.map(rule => rule.id)).toEqual([502]);
		});

		it('should no-op for missing rule ids', async () => {
			await setup();
			const edited = jest.fn();
			const deleted = jest.fn();
			component.editRule.subscribe(edited);
			component.deleteRule.subscribe(deleted);

			component.onEditRule(999);
			component.onDeleteRule(999);

			expect(edited).not.toHaveBeenCalled();
			expect(deleted).not.toHaveBeenCalled();
		});
	});
});
