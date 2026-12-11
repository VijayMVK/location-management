import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MODAL_DATA, ModalRef } from '@avolta-ag/ng-library/components/modal';
import { of, throwError } from 'rxjs';
import {
	FieldDefinitionAdmin,
	FieldFormDialogData,
	StepDefinitionDetail,
} from '../../../models/site-creation-admin.model';
import { SiteCreationAdminApiService } from '../../../services/site-creation-admin-api.service';
import { SERVER_ERROR_KEY } from '../../../utils/server-error.utils';
import { FieldFormDialogComponent } from './field-form-dialog.component';

function step(overrides: Partial<StepDefinitionDetail> = {}): StepDefinitionDetail {
	return {
		id: 10,
		sequenceNo: 1,
		stepKey: 'STEP_1',
		handlerKey: 'MANUAL_INPUT',
		required: true,
		config: null,
		fields: [
			{ id: 1, fieldKey: 'city_id', label: 'City', dataType: 'NUMBER', required: true, displayOrder: 3 },
			{ id: 2, fieldKey: 'global_name', label: 'Name', dataType: 'STRING', required: true, displayOrder: 1 },
		],
		dependencies: [],
		...overrides,
	};
}

function dialogData(overrides: Partial<FieldFormDialogData> = {}): FieldFormDialogData {
	return {
		step: step(),
		field: null,
		processFieldKeys: ['city_id', 'global_name', 'region_id'],
		lookupSources: [{ key: 'city', filterKeys: ['_region'] }],
		processRules: [
			{
				id: 50,
				targetFieldKey: 'city_id',
				ruleType: 'VISIBLE_IF',
				expression: "#values['global_name'] != null",
				message: null,
			},
		],
		isLocked: false,
		isProtected: false,
		...overrides,
	};
}

function apiError(status: number, message: string, fieldKey = ''): HttpErrorResponse {
	return new HttpErrorResponse({ status, error: { timestamp: '', status, message, fieldKey } });
}

describe('FieldFormDialogComponent', () => {
	let fixture: ComponentFixture<FieldFormDialogComponent>;
	let component: FieldFormDialogComponent;
	let api: jest.Mocked<Pick<SiteCreationAdminApiService, 'createField' | 'updateField'>>;
	let modalRef: { close: jest.Mock };

	function setup(data: FieldFormDialogData): void {
		api = {
			createField: jest.fn(),
			updateField: jest.fn(),
		};
		modalRef = { close: jest.fn() };

		TestBed.configureTestingModule({
			imports: [ReactiveFormsModule, FieldFormDialogComponent],
			providers: [
				{ provide: SiteCreationAdminApiService, useValue: api },
				{ provide: ModalRef, useValue: modalRef },
				{ provide: MODAL_DATA, useValue: data },
			],
		})
			.overrideComponent(FieldFormDialogComponent, { set: { template: '' } })
			.compileComponents();

		fixture = TestBed.createComponent(FieldFormDialogComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	}

	describe('create mode', () => {
		beforeEach(() => {
			setup(dialogData());
		});

		it('should default displayOrder to next after the highest field', () => {
			expect(component.isEdit).toBe(false);
			expect(component.form.controls.displayOrder.value).toBe(4);
			expect(component.form.controls.lookupFilterFieldKeys.disabled).toBe(true);
		});

		it('should toggle text vs numeric format and unmapped target state', () => {
			expect(component.showsTextFormat()).toBe(true);
			expect(component.showsNumericFormat()).toBe(false);
			expect(component.isUnmapped()).toBe(true);

			component.form.controls.dataType.setValue('NUMBER');
			expect(component.showsTextFormat()).toBe(false);
			expect(component.showsNumericFormat()).toBe(true);

			component.form.controls.targetTable.setValue('CITY');
			component.form.controls.targetColumn.setValue('ID');
			expect(component.isUnmapped()).toBe(false);
		});

		it('should enable and clear lookupFilterFieldKeys when lookupSource changes', () => {
			component.form.controls.lookupSource.setValue('city');
			expect(component.form.controls.lookupFilterFieldKeys.disabled).toBe(false);
			expect(component.sourceFilterKeys()).toEqual(['_region']);

			component.form.controls.lookupFilterFieldKeys.setValue(['region_id']);
			component.form.controls.lookupSource.setValue(null);
			expect(component.form.controls.lookupFilterFieldKeys.value).toEqual([]);
			expect(component.form.controls.lookupFilterFieldKeys.disabled).toBe(true);
		});

		it('should return error helpers for touched invalid controls', () => {
			component.form.controls.fieldKey.setValue('');
			component.form.controls.label.setValue('');
			component.form.controls.displayOrder.setValue(null);
			component.form.controls.maxLength.setValue(0);
			component.form.controls.pattern.setValue('p'.repeat(201));
			component.form.controls.minValue.setValue(10);
			component.form.controls.maxValue.setValue(5);
			component.form.controls.maxScale.setValue(-1);
			component.form.controls.maxPrecision.setValue(300);
			component.form.controls.lookupFilterFieldKeys.enable();
			component.form.controls.lookupFilterFieldKeys.setValue(Array.from({ length: 21 }, (_, i) => `k${i}`));
			component.form.controls.targetTable.setValue('1bad');
			component.form.markAllAsTouched();

			expect(component.fieldKeyError()).toBe('Field key is required.');
			expect(component.labelError()).toBe('Label is required.');
			expect(component.dataTypeError()).toBe('');
			expect(component.displayOrderError()).toBe('Display order is required.');
			expect(component.maxLengthError()).toBe('Max length must be 1 or higher.');
			expect(component.patternError()).toContain('at most');
			expect(component.minValueError()).toBe('Min value cannot be greater than max value.');
			expect(component.scaleError('maxScale')).toContain('between 0 and');
			expect(component.scaleError('maxPrecision')).toContain('between 0 and');
			expect(component.lookupFilterError()).toContain('at most');
			expect(component.targetError('targetTable')).toContain('letters, digits');
			expect(component.lookupSourceError()).toBe('');

			component.form.controls.fieldKey.setValue('_secret');
			expect(component.fieldKeyError()).toContain('reserved');

			component.form.controls.targetTable.setValue('CITY');
			component.form.controls.targetColumn.setValue('');
			component.form.controls.targetColumn.updateValueAndValidity();
			expect(component.targetError('targetColumn')).toContain('both the table and the column');
		});

		it('should mark the form touched and skip the API when invalid', () => {
			component.submit();
			expect(component.form.touched).toBe(true);
			expect(api.createField).not.toHaveBeenCalled();
		});

		it('should create a field and clear lookupFilterFieldKeys when there is no lookupSource', () => {
			const created: FieldDefinitionAdmin = {
				id: 99,
				fieldKey: 'region_id',
				label: 'Region',
				dataType: 'STRING',
				required: false,
				displayOrder: 4,
			};
			api.createField.mockReturnValue(of(created));

			component.form.patchValue({
				fieldKey: '  region_id  ',
				label: '  Region  ',
				dataType: 'STRING',
				required: false,
				displayOrder: 4,
				lookupSource: null,
				lookupFilterFieldKeys: ['city_id'],
				targetTable: '',
				targetColumn: '',
			});
			component.form.controls.lookupFilterFieldKeys.enable({ emitEvent: false });
			component.form.controls.lookupFilterFieldKeys.setValue(['city_id']);
			component.submit();

			expect(api.createField).toHaveBeenCalledWith(
				10,
				expect.objectContaining({
					fieldKey: 'region_id',
					label: 'Region',
					lookupSource: null,
					lookupFilterFieldKeys: [],
					targetTable: null,
					targetColumn: null,
				}),
			);
			expect(modalRef.close).toHaveBeenCalledWith(created);
		});

		it('should keep lookupFilterFieldKeys when a lookupSource is set', () => {
			api.createField.mockReturnValue(
				of({
					id: 100,
					fieldKey: 'city_id2',
					label: 'City 2',
					dataType: 'NUMBER',
					required: true,
					displayOrder: 5,
				}),
			);

			component.form.patchValue({
				fieldKey: 'city_id2',
				label: 'City 2',
				dataType: 'NUMBER',
				required: true,
				displayOrder: 5,
				lookupSource: 'city',
			});
			component.form.controls.lookupFilterFieldKeys.setValue(['region_id']);
			component.submit();

			expect(api.createField).toHaveBeenCalledWith(
				10,
				expect.objectContaining({
					lookupSource: 'city',
					lookupFilterFieldKeys: ['region_id'],
				}),
			);
		});

		it('should apply a field-scoped server error without setting saveError', () => {
			api.createField.mockReturnValue(throwError(() => apiError(400, 'Duplicate key', 'fieldKey')));

			component.form.patchValue({
				fieldKey: 'region_id',
				label: 'Region',
				displayOrder: 4,
			});
			component.submit();

			expect(component.form.controls.fieldKey.errors?.[SERVER_ERROR_KEY]).toBe('Duplicate key');
			expect(component.saveError()).toBeNull();
		});

		it('should set saveError when the server error is not field-scoped', () => {
			api.createField.mockReturnValue(throwError(() => apiError(500, 'Boom')));

			component.form.patchValue({
				fieldKey: 'region_id',
				label: 'Region',
				displayOrder: 4,
			});
			component.submit();

			expect(component.saveError()).toBe('Boom');
		});

		it('should close with null on cancel', () => {
			component.cancel();
			expect(modalRef.close).toHaveBeenCalledWith(null);
		});
	});

	describe('edit mode', () => {
		const field: FieldDefinitionAdmin = {
			id: 2,
			fieldKey: 'global_name',
			label: 'Name',
			dataType: 'STRING',
			required: true,
			displayOrder: 1,
			lookupSource: 'city',
			lookupFilterFieldKeys: ['region_id'],
			targetTable: 'LOC',
			targetColumn: 'NAME',
		};

		it('should disable fieldKey when locked and report renameAffectedRules when the key changes', () => {
			setup(dialogData({ field, isLocked: true }));

			expect(component.isEdit).toBe(true);
			expect(component.form.controls.fieldKey.disabled).toBe(true);
			expect(component.renameAffectedRules()).toEqual([]);

			component.form.controls.fieldKey.enable({ emitEvent: false });
			component.form.controls.fieldKey.setValue('renamed_name');
			expect(component.renameAffectedRules().map(rule => rule.id)).toEqual([50]);
		});

		it('should update the field on submit', () => {
			setup(dialogData({ field, isLocked: false }));
			const updated = { ...field, label: 'Global name' };
			api.updateField.mockReturnValue(of(updated));

			component.form.controls.label.setValue('Global name');
			component.submit();

			expect(api.updateField).toHaveBeenCalledWith(
				2,
				expect.objectContaining({
					fieldKey: 'global_name',
					label: 'Global name',
					lookupSource: 'city',
					lookupFilterFieldKeys: ['region_id'],
				}),
			);
			expect(modalRef.close).toHaveBeenCalledWith(updated);
			expect(api.createField).not.toHaveBeenCalled();
		});

		it('should leave fieldKey enabled when not locked', () => {
			setup(dialogData({ field, isLocked: false }));
			expect(component.form.controls.fieldKey.disabled).toBe(false);
		});
	});
});
