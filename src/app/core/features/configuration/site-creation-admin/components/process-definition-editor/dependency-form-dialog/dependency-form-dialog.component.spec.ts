import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MODAL_DATA, ModalRef } from '@avolta-ag/ng-library/components/modal';
import { of, throwError } from 'rxjs';
import {
	DependencyFormDialogData,
	FieldDependencyAdmin,
	StepDefinitionDetail,
} from '../../../models/site-creation-admin.model';
import { SiteCreationAdminApiService } from '../../../services/site-creation-admin-api.service';
import { SERVER_ERROR_KEY } from '../../../utils/server-error.utils';
import { DependencyFormDialogComponent } from './dependency-form-dialog.component';

function step(overrides: Partial<StepDefinitionDetail> = {}): StepDefinitionDetail {
	return {
		id: 10,
		sequenceNo: 1,
		stepKey: 'STEP_1',
		handlerKey: 'MANUAL_INPUT',
		required: true,
		config: null,
		fields: [
			{ id: 1, fieldKey: 'city_id', label: 'City', dataType: 'NUMBER', required: true, displayOrder: 2 },
			{ id: 2, fieldKey: 'global_name', label: 'Name', dataType: 'STRING', required: true, displayOrder: 1 },
		],
		dependencies: [
			{ id: 100, targetFieldKey: 'global_name', ruleType: 'VISIBLE_IF', expression: 'true', message: null },
			{ id: 101, targetFieldKey: 'global_name', ruleType: 'WARNING_IF', expression: 'true', message: 'warn' },
		],
		...overrides,
	};
}

function apiError(status: number, message: string, fieldKey = ''): HttpErrorResponse {
	return new HttpErrorResponse({ status, error: { timestamp: '', status, message, fieldKey } });
}

describe('DependencyFormDialogComponent', () => {
	let fixture: ComponentFixture<DependencyFormDialogComponent>;
	let component: DependencyFormDialogComponent;
	let api: jest.Mocked<Pick<SiteCreationAdminApiService, 'createDependency' | 'updateDependency'>>;
	let modalRef: { close: jest.Mock };

	function setup(data: DependencyFormDialogData): void {
		api = {
			createDependency: jest.fn(),
			updateDependency: jest.fn(),
		};
		modalRef = { close: jest.fn() };

		TestBed.configureTestingModule({
			imports: [ReactiveFormsModule, DependencyFormDialogComponent],
			providers: [
				{ provide: SiteCreationAdminApiService, useValue: api },
				{ provide: ModalRef, useValue: modalRef },
				{ provide: MODAL_DATA, useValue: data },
			],
		})
			.overrideComponent(DependencyFormDialogComponent, { set: { template: '' } })
			.compileComponents();

		fixture = TestBed.createComponent(DependencyFormDialogComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	}

	describe('create mode', () => {
		beforeEach(() => {
			setup({ step: step(), dependency: null });
		});

		it('should start empty and sort target options by displayOrder', () => {
			expect(component.isEdit).toBe(false);
			expect(component.targetOptions.map(option => option.key)).toEqual(['global_name', 'city_id']);
			expect(component.targetOptions[0].label).toBe('Name (global_name)');
			expect(component.form.value).toEqual({
				targetFieldKey: null,
				ruleType: null,
				expression: '',
				message: '',
			});
		});

		it('should disable SINGLE_RULE_TYPES already used on the chosen target', () => {
			component.form.controls.targetFieldKey.setValue('global_name');

			const options = component.ruleTypeOptions();
			expect(options.find(option => option.key === 'VISIBLE_IF')?.disabled).toBe(true);
			expect(options.find(option => option.key === 'REQUIRED_IF')?.disabled).toBe(false);
			expect(options.find(option => option.key === 'WARNING_IF')?.disabled).toBe(false);
		});

		it('should expose showsMessage and messageRequired for message rule types', () => {
			expect(component.showsMessage()).toBe(false);
			expect(component.messageRequired()).toBe(false);
			expect(component.ruleDescription()).toBe('');

			component.form.controls.ruleType.setValue('VALUE_CONSTRAINT');
			expect(component.showsMessage()).toBe(true);
			expect(component.messageRequired()).toBe(false);
			expect(component.ruleDescription()).toContain('Submit is rejected');

			component.form.controls.ruleType.setValue('WARNING_IF');
			expect(component.showsMessage()).toBe(true);
			expect(component.messageRequired()).toBe(true);
			expect(component.ruleDescription()).toContain('never blocks');
		});

		it('should return error helpers for touched invalid controls', () => {
			component.form.markAllAsTouched();
			expect(component.targetError()).toBe('Target field is required.');
			expect(component.ruleTypeError()).toBe('Rule type is required.');
			expect(component.expressionError()).toBe('Expression is required.');

			component.form.controls.expression.setValue('x'.repeat(501));
			expect(component.expressionError()).toContain('at most');

			component.form.controls.ruleType.setValue('WARNING_IF');
			component.submit();
			expect(component.messageError()).toBe('A Warning If rule needs a message.');

			component.form.controls.message.setValue('m'.repeat(256));
			component.form.controls.message.markAsTouched();
			expect(component.messageError()).toContain('at most');
		});

		it('should mark the form touched and skip the API when invalid', () => {
			component.submit();

			expect(component.form.touched).toBe(true);
			expect(api.createDependency).not.toHaveBeenCalled();
			expect(api.updateDependency).not.toHaveBeenCalled();
		});

		it('should block submit when the chosen single rule type is already taken', () => {
			component.form.setValue({
				targetFieldKey: 'global_name',
				ruleType: 'VISIBLE_IF',
				expression: 'true',
				message: '',
			});

			component.submit();

			expect(api.createDependency).not.toHaveBeenCalled();
			expect(component.form.controls.ruleType.errors?.[SERVER_ERROR_KEY]).toBe(
				'This field already has a rule of this type.',
			);
			expect(component.form.controls.ruleType.touched).toBe(true);
		});

		it('should create a dependency, trim expression, and null message when not showsMessage', () => {
			const created: FieldDependencyAdmin = {
				id: 200,
				targetFieldKey: 'city_id',
				ruleType: 'REQUIRED_IF',
				expression: 'true',
				message: null,
			};
			api.createDependency.mockReturnValue(of(created));

			component.form.setValue({
				targetFieldKey: 'city_id',
				ruleType: 'REQUIRED_IF',
				expression: '  true  ',
				message: 'ignored',
			});
			component.submit();

			expect(api.createDependency).toHaveBeenCalledWith(10, {
				targetFieldKey: 'city_id',
				ruleType: 'REQUIRED_IF',
				expression: 'true',
				message: null,
			});
			expect(modalRef.close).toHaveBeenCalledWith(created);
			expect(component.saving()).toBe(false);
		});

		it('should send a trimmed message for WARNING_IF', () => {
			api.createDependency.mockReturnValue(
				of({
					id: 201,
					targetFieldKey: 'city_id',
					ruleType: 'WARNING_IF',
					expression: 'true',
					message: 'Take care',
				}),
			);

			component.form.setValue({
				targetFieldKey: 'city_id',
				ruleType: 'WARNING_IF',
				expression: 'true',
				message: '  Take care  ',
			});
			component.submit();

			expect(api.createDependency).toHaveBeenCalledWith(
				10,
				expect.objectContaining({ message: 'Take care' }),
			);
		});

		it('should apply a field-scoped server error without setting saveError', () => {
			api.createDependency.mockReturnValue(
				throwError(() => apiError(400, 'Bad expression', 'expression')),
			);

			component.form.setValue({
				targetFieldKey: 'city_id',
				ruleType: 'REQUIRED_IF',
				expression: 'true',
				message: '',
			});
			component.submit();

			expect(component.form.controls.expression.errors?.[SERVER_ERROR_KEY]).toBe('Bad expression');
			expect(component.saveError()).toBeNull();
		});

		it('should set saveError when the server error is not field-scoped', () => {
			api.createDependency.mockReturnValue(throwError(() => apiError(500, 'Server down')));

			component.form.setValue({
				targetFieldKey: 'city_id',
				ruleType: 'REQUIRED_IF',
				expression: 'true',
				message: '',
			});
			component.submit();

			expect(component.saveError()).toBe('Server down');
		});

		it('should close with null on cancel', () => {
			component.cancel();
			expect(modalRef.close).toHaveBeenCalledWith(null);
		});
	});

	describe('edit mode', () => {
		const dependency: FieldDependencyAdmin = {
			id: 100,
			targetFieldKey: 'global_name',
			ruleType: 'VISIBLE_IF',
			expression: 'true',
			message: null,
		};

		beforeEach(() => {
			setup({ step: step(), dependency });
		});

		it('should prefill the form and not disable the rule type of the edited dependency', () => {
			expect(component.isEdit).toBe(true);
			expect(component.form.getRawValue()).toEqual({
				targetFieldKey: 'global_name',
				ruleType: 'VISIBLE_IF',
				expression: 'true',
				message: '',
			});
			expect(component.ruleTypeOptions().find(option => option.key === 'VISIBLE_IF')?.disabled).toBe(false);
		});

		it('should update the dependency on submit', () => {
			const updated = { ...dependency, expression: 'false' };
			api.updateDependency.mockReturnValue(of(updated));

			component.form.controls.expression.setValue('false');
			component.submit();

			expect(api.updateDependency).toHaveBeenCalledWith(100, {
				targetFieldKey: 'global_name',
				ruleType: 'VISIBLE_IF',
				expression: 'false',
				message: null,
			});
			expect(modalRef.close).toHaveBeenCalledWith(updated);
			expect(api.createDependency).not.toHaveBeenCalled();
		});
	});
});
