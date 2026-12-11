import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MODAL_DATA, ModalRef } from '@avolta-ag/ng-library/components/modal';
import { of, throwError } from 'rxjs';
import { SUB_PROCESS_HANDLER_KEY } from '../../../constants/site-creation-admin.constants';
import {
	ProcessDefinitionDetail,
	StepDefinitionDetail,
	StepFormDialogData,
} from '../../../models/site-creation-admin.model';
import { SiteCreationAdminApiService } from '../../../services/site-creation-admin-api.service';
import { SERVER_ERROR_KEY } from '../../../utils/server-error.utils';
import { StepFormDialogComponent } from './step-form-dialog.component';

function step(overrides: Partial<StepDefinitionDetail> = {}): StepDefinitionDetail {
	return {
		id: 11,
		sequenceNo: 1,
		stepKey: 'STEP_1',
		handlerKey: 'MANUAL_INPUT',
		required: true,
		config: null,
		fields: [],
		dependencies: [],
		...overrides,
	};
}

function dialogData(overrides: Partial<StepFormDialogData> = {}): StepFormDialogData {
	return {
		definitionId: 2,
		step: null,
		stepCount: 2,
		isLocked: false,
		isProtected: false,
		handlers: [
			{ key: 'MANUAL_INPUT', async: false, configHint: null },
			{ key: 'ASYNC_JOB', async: true, configHint: 'JSON payload' },
			{ key: SUB_PROCESS_HANDLER_KEY, async: false, configHint: null },
		],
		otherDefinitions: [{ id: 3, name: 'child', version: 1 }],
		...overrides,
	};
}

function childDetail(): ProcessDefinitionDetail {
	return {
		id: 3,
		name: 'child',
		version: 1,
		instanceCount: 0,
		steps: [
			{
				id: 30,
				sequenceNo: 1,
				stepKey: 'CHILD_1',
				handlerKey: 'MANUAL_INPUT',
				required: true,
				config: null,
				fields: [
					{ id: 301, fieldKey: 'child_b', label: 'B', dataType: 'STRING', required: true, displayOrder: 2 },
					{ id: 302, fieldKey: 'child_a', label: 'A', dataType: 'STRING', required: true, displayOrder: 1 },
				],
				dependencies: [],
			},
		],
	};
}

function apiError(status: number, message: string, fieldKey = ''): HttpErrorResponse {
	return new HttpErrorResponse({ status, error: { timestamp: '', status, message, fieldKey } });
}

describe('StepFormDialogComponent', () => {
	let fixture: ComponentFixture<StepFormDialogComponent>;
	let component: StepFormDialogComponent;
	let api: jest.Mocked<Pick<SiteCreationAdminApiService, 'createStep' | 'updateStep' | 'getProcessDefinition'>>;
	let modalRef: { close: jest.Mock };

	function setup(
		data: StepFormDialogData,
		configureApi?: (
			mockApi: jest.Mocked<
				Pick<SiteCreationAdminApiService, 'createStep' | 'updateStep' | 'getProcessDefinition'>
			>,
		) => void,
	): void {
		api = {
			createStep: jest.fn(),
			updateStep: jest.fn(),
			getProcessDefinition: jest.fn().mockReturnValue(of(childDetail())),
		};
		configureApi?.(api);
		modalRef = { close: jest.fn() };

		TestBed.configureTestingModule({
			imports: [ReactiveFormsModule, StepFormDialogComponent],
			providers: [
				{ provide: SiteCreationAdminApiService, useValue: api },
				{ provide: ModalRef, useValue: modalRef },
				{ provide: MODAL_DATA, useValue: data },
			],
		})
			.overrideComponent(StepFormDialogComponent, { set: { template: '' } })
			.compileComponents();

		fixture = TestBed.createComponent(StepFormDialogComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	}

	describe('create mode', () => {
		beforeEach(() => {
			setup(dialogData());
		});

		it('should allow sequences 1..stepCount+1 and leave controls enabled', () => {
			expect(component.isEdit).toBe(false);
			expect(component.maxSequence).toBe(3);
			expect(component.sequenceOptions.map(option => option.key)).toEqual([1, 2, 3]);
			expect(component.form.controls.sequenceNo.value).toBe(3);
			expect(component.form.controls.sequenceNo.disabled).toBe(false);
			expect(component.handlerOptions.some(option => option.label.includes('(async)'))).toBe(true);
		});

		it('should switch configMode between none, text and subProcess', () => {
			expect(component.configMode()).toBe('none');

			component.form.controls.handlerKey.setValue('ASYNC_JOB');
			expect(component.configMode()).toBe('text');
			expect(component.selectedHandler()?.configHint).toBe('JSON payload');

			component.form.controls.handlerKey.setValue(SUB_PROCESS_HANDLER_KEY);
			expect(component.configMode()).toBe('subProcess');
		});

		it('should load child field keys on sub-process name change', fakeAsync(() => {
			api.getProcessDefinition.mockReturnValue(of(childDetail()));

			component.form.controls.subProcessName.setValue('child');
			tick();

			expect(api.getProcessDefinition).toHaveBeenCalledWith(3);
			expect(component.childFieldKeys()).toEqual(['child_a', 'child_b']);
			expect(component.childFieldsLoading()).toBe(false);
		}));

		it('should clear child field keys when the name is unknown or the API fails', fakeAsync(() => {
			component.form.controls.subProcessName.setValue('missing');
			tick();
			expect(api.getProcessDefinition).not.toHaveBeenCalled();
			expect(component.childFieldKeys()).toEqual([]);

			api.getProcessDefinition.mockReturnValue(throwError(() => new Error('down')));
			component.form.controls.subProcessName.setValue('child');
			tick();
			expect(component.childFieldKeys()).toEqual([]);
			expect(component.childFieldsLoading()).toBe(false);
		}));

		it('should return error helpers for touched invalid controls', () => {
			component.form.controls.sequenceNo.setValue(null as unknown as number);
			component.form.controls.stepKey.setValue('');
			component.form.controls.handlerKey.setValue('');
			component.form.markAllAsTouched();

			expect(component.sequenceError()).toBe('Position is required.');
			expect(component.stepKeyError()).toBe('Step key is required.');
			expect(component.handlerError()).toBe('Handler is required.');
			expect(component.configError()).toBe('');

			component.form.controls.stepKey.setValue('s'.repeat(61));
			expect(component.stepKeyError()).toContain('at most');
		});

		it('should mark the form touched and skip the API when invalid', () => {
			component.submit();
			expect(component.form.touched).toBe(true);
			expect(api.createStep).not.toHaveBeenCalled();
		});

		it('should require a sub-process name and serialize config on create', () => {
			component.form.patchValue({
				sequenceNo: 3,
				stepKey: 'CHILD_STEP',
				handlerKey: SUB_PROCESS_HANDLER_KEY,
				required: true,
				subProcessName: '',
				copyUpFieldKeys: [],
			});
			component.submit();
			expect(api.createStep).not.toHaveBeenCalled();
			expect(component.subProcessError()).toBe('Choose the process to run as a sub-process.');

			const created = step({
				id: 40,
				sequenceNo: 3,
				stepKey: 'CHILD_STEP',
				handlerKey: SUB_PROCESS_HANDLER_KEY,
				config: '{"processDefinitionName":"child","copyUpFieldKeys":["child_a"]}',
			});
			api.createStep.mockReturnValue(of(created));

			component.form.patchValue({
				subProcessName: 'child',
				copyUpFieldKeys: ['child_a'],
			});
			component.submit();

			expect(api.createStep).toHaveBeenCalledWith(2, {
				sequenceNo: 3,
				stepKey: 'CHILD_STEP',
				handlerKey: SUB_PROCESS_HANDLER_KEY,
				required: true,
				config: '{"processDefinitionName":"child","copyUpFieldKeys":["child_a"]}',
			});
			expect(modalRef.close).toHaveBeenCalledWith(created);
		});

		it('should create a step with trimmed text config', () => {
			const created = step({ id: 41, stepKey: 'ASYNC', handlerKey: 'ASYNC_JOB', config: '{"a":1}' });
			api.createStep.mockReturnValue(of(created));

			component.form.patchValue({
				sequenceNo: 3,
				stepKey: '  ASYNC  ',
				handlerKey: 'ASYNC_JOB',
				required: false,
				config: '  {"a":1}  ',
			});
			component.submit();

			expect(api.createStep).toHaveBeenCalledWith(2, {
				sequenceNo: 3,
				stepKey: 'ASYNC',
				handlerKey: 'ASYNC_JOB',
				required: false,
				config: '{"a":1}',
			});
		});

		it('should map a config server error onto subProcessName in subProcess mode', () => {
			api.createStep.mockReturnValue(throwError(() => apiError(400, 'Unknown process', 'config')));

			component.form.patchValue({
				sequenceNo: 3,
				stepKey: 'CHILD_STEP',
				handlerKey: SUB_PROCESS_HANDLER_KEY,
				subProcessName: 'child',
			});
			component.submit();

			expect(component.form.controls.subProcessName.errors?.[SERVER_ERROR_KEY]).toBe('Unknown process');
			expect(component.saveError()).toBeNull();
		});

		it('should map a config server error onto config in text mode and set saveError otherwise', () => {
			api.createStep.mockReturnValue(throwError(() => apiError(400, 'Bad JSON', 'config')));

			component.form.patchValue({
				sequenceNo: 3,
				stepKey: 'ASYNC',
				handlerKey: 'ASYNC_JOB',
				config: '{',
			});
			component.submit();
			expect(component.form.controls.config.errors?.[SERVER_ERROR_KEY]).toBe('Bad JSON');

			api.createStep.mockReturnValue(throwError(() => apiError(500, 'Server down')));
			component.form.controls.config.setErrors(null);
			component.submit();
			expect(component.saveError()).toBe('Server down');
		});

		it('should close with null on cancel', () => {
			component.cancel();
			expect(modalRef.close).toHaveBeenCalledWith(null);
		});
	});

	describe('edit mode', () => {
		it('should cap maxSequence at stepCount and disable locked controls', () => {
			setup(
				dialogData({
					step: step(),
					stepCount: 2,
					isLocked: true,
				}),
			);

			expect(component.isEdit).toBe(true);
			expect(component.maxSequence).toBe(2);
			expect(component.form.controls.sequenceNo.disabled).toBe(true);
			expect(component.form.controls.stepKey.disabled).toBe(true);
			expect(component.form.controls.handlerKey.disabled).toBe(true);
		});

		it('should keep text config mode when the current handler has existing config', () => {
			setup(
				dialogData({
					step: step({ handlerKey: 'MANUAL_INPUT', config: '{"keep":true}' }),
				}),
			);

			expect(component.configMode()).toBe('text');
		});

		it('should load initial sub-process child keys and update the step', fakeAsync(() => {
			const existing = step({
				handlerKey: SUB_PROCESS_HANDLER_KEY,
				config: '{"processDefinitionName":"child","copyUpFieldKeys":["child_a"]}',
			});
			setup(dialogData({ step: existing, isLocked: false }));
			tick();

			expect(api.getProcessDefinition).toHaveBeenCalledWith(3);
			expect(component.childFieldKeys()).toEqual(['child_a', 'child_b']);
			expect(component.form.controls.subProcessName.value).toBe('child');
			expect(component.form.controls.copyUpFieldKeys.value).toEqual(['child_a']);

			const updated = { ...existing, stepKey: 'STEP_1B' };
			api.updateStep.mockReturnValue(of(updated));
			component.form.controls.stepKey.setValue('STEP_1B');
			component.submit();

			expect(api.updateStep).toHaveBeenCalledWith(
				11,
				expect.objectContaining({
					stepKey: 'STEP_1B',
					handlerKey: SUB_PROCESS_HANDLER_KEY,
					config: '{"processDefinitionName":"child","copyUpFieldKeys":["child_a"]}',
				}),
			);
			expect(modalRef.close).toHaveBeenCalledWith(updated);
		}));

		it('should include an unknown current handler in the options', () => {
			setup(dialogData({ step: step({ handlerKey: 'LEGACY' }) }));
			expect(component.handlerOptions.some(option => option.key === 'LEGACY')).toBe(true);
		});

		it('should send null config when configMode is none', () => {
			setup(dialogData({ step: step(), isLocked: false }));
			api.updateStep.mockReturnValue(of(step()));

			component.submit();

			expect(api.updateStep).toHaveBeenCalledWith(
				11,
				expect.objectContaining({
					handlerKey: 'MANUAL_INPUT',
					config: null,
				}),
			);
		});
	});
});
