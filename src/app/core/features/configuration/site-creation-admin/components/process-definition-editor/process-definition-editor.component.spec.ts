import { HttpErrorResponse } from '@angular/common/http';
import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { Toast } from '@avolta-ag/ng-library/overlays/toast';
import { Observable, of, throwError } from 'rxjs';
import { NOT_FOUND_ERROR } from '../../constants/site-creation-admin.constants';
import {
	FieldDefinitionAdmin,
	FieldDependencyAdmin,
	HandlerInfo,
	ProcessDefinitionDetail,
	StepDefinitionDetail,
} from '../../models/site-creation-admin.model';
import { ProcessDefinitionEditorService } from '../../services/process-definition-editor.service';
import { SiteCreationAdminApiService } from '../../services/site-creation-admin-api.service';
import { SiteCreationAdminDialogService } from '../../services/site-creation-admin-dialog.service';
import { ProcessDefinitionEditorComponent } from './process-definition-editor.component';

const DETAIL: ProcessDefinitionDetail = {
	id: 2,
	name: 'site-creation-wizard-v1',
	version: 1,
	instanceCount: 4,
	steps: [
		{
			id: 11,
			sequenceNo: 1,
			stepKey: 'WIZARD_STEP_1',
			handlerKey: 'MANUAL_INPUT',
			required: true,
			config: null,
			fields: [
				{ id: 101, fieldKey: 'global_name', label: 'Name', dataType: 'STRING', required: true, displayOrder: 1 },
			],
			dependencies: [
				{ id: 501, targetFieldKey: 'global_name', ruleType: 'VISIBLE_IF', expression: 'true', message: null },
			],
		},
		{
			id: 12,
			sequenceNo: 2,
			stepKey: 'WIZARD_STEP_2',
			handlerKey: 'MANUAL_INPUT',
			required: true,
			config: null,
			fields: [
				{ id: 102, fieldKey: 'city_id', label: 'City', dataType: 'NUMBER', required: true, displayOrder: 1 },
			],
			dependencies: [],
		},
	],
};

const HANDLER: HandlerInfo = { key: 'MANUAL_INPUT', async: false, configHint: null };
const SAVED_STEP: StepDefinitionDetail = { ...DETAIL.steps[0], stepKey: 'SAVED_STEP' };
const SAVED_FIELD: FieldDefinitionAdmin = { ...DETAIL.steps[0].fields[0], fieldKey: 'saved_field' };
const SAVED_RULE: FieldDependencyAdmin = { ...DETAIL.steps[0].dependencies[0], id: 999 };

describe('ProcessDefinitionEditorComponent', () => {
	let fixture: ComponentFixture<ProcessDefinitionEditorComponent>;
	let component: ProcessDefinitionEditorComponent;
	let detail: WritableSignal<ProcessDefinitionDetail | null>;
	let editor: {
		detail: WritableSignal<ProcessDefinitionDetail | null>;
		loading: WritableSignal<boolean>;
		isLocked: () => boolean;
		handlers: WritableSignal<HandlerInfo[]>;
		lookupSources: WritableSignal<{ key: string; filterKeys: string[] }[]>;
		processFieldKeys: WritableSignal<string[]>;
		processRules: WritableSignal<FieldDependencyAdmin[]>;
		otherDefinitions: WritableSignal<{ id: number; name: string; version: number }[]>;
		handlerByKey: () => Map<string, HandlerInfo>;
		load: jest.Mock;
		reload: jest.Mock;
	};
	let api: jest.Mocked<
		Pick<
			SiteCreationAdminApiService,
			'reorderSteps' | 'deleteStep' | 'deleteField' | 'deleteDependency'
		>
	>;
	let dialogs: jest.Mocked<Pick<SiteCreationAdminDialogService, 'confirm' | 'openDialog'>>;
	let toast: { positive: jest.Mock; negative: jest.Mock };
	let router: { navigate: jest.Mock };
	let route: { paramMap: Observable<ReturnType<typeof convertToParamMap>> };

	async function setup(routeId: string | null = '2'): Promise<void> {
		detail = signal<ProcessDefinitionDetail | null>(DETAIL);
		const handlers = signal<HandlerInfo[]>([HANDLER]);
		editor = {
			detail,
			loading: signal(false),
			isLocked: () => (detail()?.instanceCount ?? 0) > 0,
			handlers,
			lookupSources: signal([{ key: 'city', filterKeys: ['_region'] }]),
			processFieldKeys: signal(['city_id', 'global_name']),
			processRules: signal([...DETAIL.steps[0].dependencies]),
			otherDefinitions: signal([{ id: 3, name: 'child', version: 1 }]),
			handlerByKey: () => new Map([[HANDLER.key, HANDLER]]),
			load: jest.fn().mockReturnValue(of(DETAIL)),
			reload: jest.fn().mockReturnValue(of(DETAIL)),
		};
		api = {
			reorderSteps: jest.fn().mockReturnValue(of(DETAIL.steps)),
			deleteStep: jest.fn().mockReturnValue(of(undefined)),
			deleteField: jest.fn().mockReturnValue(of(undefined)),
			deleteDependency: jest.fn().mockReturnValue(of(undefined)),
		};
		dialogs = {
			confirm: jest.fn().mockReturnValue(of(true)),
			openDialog: jest.fn().mockReturnValue(of(null)),
		};
		toast = { positive: jest.fn(), negative: jest.fn() };
		router = { navigate: jest.fn().mockResolvedValue(true) };
		route = {
			paramMap: of(convertToParamMap(routeId === null ? {} : { id: routeId })),
		};

		await TestBed.configureTestingModule({
			imports: [ProcessDefinitionEditorComponent],
			providers: [
				{ provide: SiteCreationAdminApiService, useValue: api },
				{ provide: SiteCreationAdminDialogService, useValue: dialogs },
				{ provide: Toast, useValue: toast },
				{ provide: Router, useValue: router },
				{ provide: ActivatedRoute, useValue: route },
			],
		})
			.overrideComponent(ProcessDefinitionEditorComponent, {
				set: {
					template: '',
					imports: [],
					providers: [{ provide: ProcessDefinitionEditorService, useValue: editor }],
				},
			})
			.compileComponents();

		fixture = TestBed.createComponent(ProcessDefinitionEditorComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	}

	afterEach(() => TestBed.resetTestingModule());

	describe('ngOnInit', () => {
		it('should leave with a message when the id is invalid', async () => {
			await setup('0');

			expect(editor.load).not.toHaveBeenCalled();
			expect(toast.negative).toHaveBeenCalledWith({ message: NOT_FOUND_ERROR });
			expect(router.navigate).toHaveBeenCalledWith(['..'], { relativeTo: route });
		});

		it('should leave when the id is missing', async () => {
			await setup(null);

			expect(editor.load).not.toHaveBeenCalled();
			expect(toast.negative).toHaveBeenCalledWith({ message: NOT_FOUND_ERROR });
			expect(router.navigate).toHaveBeenCalled();
		});

		it('should load the definition for a valid id', async () => {
			await setup('2');

			expect(editor.load).toHaveBeenCalledWith(2);
		});
	});

	describe('loadDefinition', () => {
		it('should no-op when definitionId is unset', async () => {
			await setup('abc');
			editor.load.mockClear();

			component.loadDefinition();

			expect(editor.load).not.toHaveBeenCalled();
		});

		it('should leave when load returns 404', async () => {
			await setup('2');
			editor.load.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 404 })));

			component.loadDefinition();

			expect(toast.negative).toHaveBeenCalledWith({
				message: 'This process definition no longer exists.',
			});
			expect(router.navigate).toHaveBeenCalledWith(['..'], { relativeTo: route });
		});

		it('should set loadError for a generic load failure', async () => {
			await setup('2');
			editor.load.mockReturnValue(
				throwError(
					() =>
						new HttpErrorResponse({
							status: 500,
							error: { message: 'Server down', status: 500, timestamp: '', fieldKey: '' },
						}),
				),
			);

			component.loadDefinition();

			expect(component.loadError()).toBe('Server down');
			expect(router.navigate).not.toHaveBeenCalled();
		});
	});

	describe('goBack', () => {
		it('should navigate to the parent route', async () => {
			await setup();
			router.navigate.mockClear();

			component.goBack();

			expect(router.navigate).toHaveBeenCalledWith(['..'], { relativeTo: route });
		});
	});

	describe('pageTitle / pageDescription / lockMessage', () => {
		it('should fall back when detail is null', async () => {
			await setup();
			detail.set(null);

			expect(component.pageTitle()).toBe('Process Definition');
			expect(component.pageDescription()).toBe('');
			expect(component.lockMessage()).toContain('0 requests have');
		});

		it('should use singular step wording for one step', async () => {
			await setup();
			detail.set({ ...DETAIL, version: 3, steps: [DETAIL.steps[0]], instanceCount: 1 });

			expect(component.pageTitle()).toBe('site-creation-wizard-v1');
			expect(component.pageDescription()).toBe('Version 3 · 1 step');
			expect(component.lockMessage()).toContain('1 request has');
		});

		it('should use plural wording for many steps and instances', async () => {
			await setup();

			expect(component.pageDescription()).toBe('Version 1 · 2 steps');
			expect(component.lockMessage()).toContain('4 requests have');
		});
	});

	describe('isStepProtected / handlerFor', () => {
		it('should mark wizard steps as protected', async () => {
			await setup();

			expect(component.isStepProtected(DETAIL.steps[0])).toBe(true);
			expect(component.isStepProtected({ ...DETAIL.steps[0], stepKey: 'CUSTOM_STEP' })).toBe(false);
		});

		it('should resolve the handler by key', async () => {
			await setup();

			expect(component.handlerFor(DETAIL.steps[0])).toEqual(HANDLER);
			expect(component.handlerFor({ ...DETAIL.steps[0], handlerKey: 'MISSING' })).toBeUndefined();
		});
	});

	describe('addStep / editStep', () => {
		it('should not open a dialog when detail is missing', async () => {
			await setup();
			detail.set(null);

			component.addStep();

			expect(dialogs.openDialog).not.toHaveBeenCalled();
		});

		it('should open the add-step dialog and toast after a save', async () => {
			await setup();
			dialogs.openDialog.mockReturnValue(of(SAVED_STEP));

			component.addStep();

			expect(dialogs.openDialog).toHaveBeenCalled();
			expect(toast.positive).toHaveBeenCalledWith({ message: 'Step SAVED_STEP added.' });
			expect(editor.reload).toHaveBeenCalled();
		});

		it('should open the edit-step dialog and toast after a save', async () => {
			await setup();
			dialogs.openDialog.mockReturnValue(of(SAVED_STEP));

			component.editStep(DETAIL.steps[0]);

			expect(dialogs.openDialog).toHaveBeenCalled();
			expect(toast.positive).toHaveBeenCalledWith({ message: 'Step SAVED_STEP saved.' });
			expect(editor.reload).toHaveBeenCalled();
		});

		it('should ignore a cancelled step dialog', async () => {
			await setup();
			dialogs.openDialog.mockReturnValue(of(null));

			component.addStep();

			expect(toast.positive).not.toHaveBeenCalled();
		});
	});

	describe('moveStep', () => {
		it('should no-op at the upper boundary', async () => {
			await setup();

			component.moveStep(DETAIL.steps[0], -1);

			expect(api.reorderSteps).not.toHaveBeenCalled();
		});

		it('should no-op at the lower boundary', async () => {
			await setup();

			component.moveStep(DETAIL.steps[1], 1);

			expect(api.reorderSteps).not.toHaveBeenCalled();
		});

		it('should no-op when detail is missing', async () => {
			await setup();
			detail.set(null);

			component.moveStep(DETAIL.steps[0], 1);

			expect(api.reorderSteps).not.toHaveBeenCalled();
		});

		it('should reorder successfully and toast', async () => {
			await setup();

			component.moveStep(DETAIL.steps[0], 1);

			expect(api.reorderSteps).toHaveBeenCalledWith(2, { stepIds: [12, 11] });
			expect(editor.reload).toHaveBeenCalled();
			expect(toast.positive).toHaveBeenCalledWith({ message: 'Step WIZARD_STEP_1 moved.' });
			expect(component.busy()).toBe(false);
		});
	});

	describe('deleteStep / deleteField / deleteRule', () => {
		it('should delete a step after confirm when unlocked', async () => {
			await setup();
			detail.set({ ...DETAIL, instanceCount: 0 });

			component.deleteStep(DETAIL.steps[0]);

			expect(dialogs.confirm).toHaveBeenCalled();
			expect(api.deleteStep).toHaveBeenCalledWith(11);
			expect(toast.positive).toHaveBeenCalledWith({ message: 'Step WIZARD_STEP_1 deleted.' });
		});

		it('should not delete a step when the process is locked', async () => {
			await setup();

			component.deleteStep(DETAIL.steps[0]);

			expect(dialogs.confirm).not.toHaveBeenCalled();
			expect(api.deleteStep).not.toHaveBeenCalled();
		});

		it('should not delete when confirm is cancelled', async () => {
			await setup();
			detail.set({ ...DETAIL, instanceCount: 0 });
			dialogs.confirm.mockReturnValue(of(false));

			component.deleteStep(DETAIL.steps[0]);

			expect(api.deleteStep).not.toHaveBeenCalled();
		});

		it('should delete a field after confirm', async () => {
			await setup();
			const field = DETAIL.steps[0].fields[0];

			component.deleteField(field);

			expect(api.deleteField).toHaveBeenCalledWith(101);
			expect(toast.positive).toHaveBeenCalledWith({ message: 'Field global_name deleted.' });
		});

		it('should delete a rule after confirm', async () => {
			await setup();
			const rule = DETAIL.steps[0].dependencies[0];

			component.deleteRule(rule);

			expect(api.deleteDependency).toHaveBeenCalledWith(501);
			expect(toast.positive).toHaveBeenCalledWith({ message: 'Rule deleted.' });
		});
	});

	describe('handleWriteError', () => {
		it('should toast NOT_FOUND_ERROR and refresh on 404', async () => {
			await setup();
			api.deleteField.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 404 })));
			editor.reload.mockClear();

			component.deleteField(DETAIL.steps[0].fields[0]);

			expect(toast.negative).toHaveBeenCalledWith({ message: NOT_FOUND_ERROR });
			expect(editor.reload).toHaveBeenCalled();
		});

		it('should toast the API message and refresh on 409', async () => {
			await setup();
			api.deleteField.mockReturnValue(
				throwError(
					() =>
						new HttpErrorResponse({
							status: 409,
							error: { message: 'Conflict', status: 409, timestamp: '', fieldKey: '' },
						}),
				),
			);
			editor.reload.mockClear();

			component.deleteField(DETAIL.steps[0].fields[0]);

			expect(toast.negative).toHaveBeenCalledWith({ message: 'Conflict' });
			expect(editor.reload).toHaveBeenCalled();
		});

		it('should toast a generic message without refresh for other errors', async () => {
			await setup();
			api.deleteField.mockReturnValue(throwError(() => new Error('boom')));
			editor.reload.mockClear();

			component.deleteField(DETAIL.steps[0].fields[0]);

			expect(toast.negative).toHaveBeenCalled();
			expect(toast.negative.mock.calls[0][0].message).toBeTruthy();
			expect(editor.reload).not.toHaveBeenCalled();
		});
	});

	describe('openFieldDialog / openRuleDialog', () => {
		it('should toast when a field is added', async () => {
			await setup();
			dialogs.openDialog.mockReturnValue(of(SAVED_FIELD));

			component.addField(DETAIL.steps[0]);

			expect(dialogs.openDialog).toHaveBeenCalled();
			expect(toast.positive).toHaveBeenCalledWith({ message: 'Field saved_field added.' });
			expect(editor.reload).toHaveBeenCalled();
		});

		it('should toast when a field is edited', async () => {
			await setup();
			dialogs.openDialog.mockReturnValue(of(SAVED_FIELD));

			component.editField(DETAIL.steps[0], DETAIL.steps[0].fields[0]);

			expect(dialogs.openDialog).toHaveBeenCalledWith(
				expect.any(Function),
				expect.stringContaining('Edit Field'),
				expect.any(String),
				expect.objectContaining({ field: DETAIL.steps[0].fields[0] }),
				{ fullscreenable: true },
			);
			expect(toast.positive).toHaveBeenCalledWith({ message: 'Field saved_field saved.' });
		});

		it('should toast when a rule is added', async () => {
			await setup();
			dialogs.openDialog.mockReturnValue(of(SAVED_RULE));

			component.addRule(DETAIL.steps[0]);

			expect(toast.positive).toHaveBeenCalledWith({ message: 'Rule added.' });
			expect(editor.reload).toHaveBeenCalled();
		});

		it('should toast when a rule is edited', async () => {
			await setup();
			dialogs.openDialog.mockReturnValue(of(SAVED_RULE));

			component.editRule(DETAIL.steps[0], DETAIL.steps[0].dependencies[0]);

			expect(dialogs.openDialog).toHaveBeenCalledWith(
				expect.any(Function),
				expect.stringContaining('Edit Rule'),
				expect.any(String),
				expect.objectContaining({ dependency: DETAIL.steps[0].dependencies[0] }),
				{ fullscreenable: true },
			);
			expect(toast.positive).toHaveBeenCalledWith({ message: 'Rule saved.' });
		});

		it('should ignore a cancelled field dialog', async () => {
			await setup();
			dialogs.openDialog.mockReturnValue(of(null));

			component.addField(DETAIL.steps[0]);

			expect(toast.positive).not.toHaveBeenCalled();
		});
	});

	it('should expose hostClass and lockedHint', async () => {
		await setup();

		expect(component.hostClass).toBe('process-definition-editor');
		expect(component.lockedHint).toBeTruthy();
		expect(component.steps().map(step => step.id)).toEqual([11, 12]);
	});
});
