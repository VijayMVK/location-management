import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ModalRef } from '@avolta-ag/ng-library/components/modal';
import { of, throwError } from 'rxjs';
import { PROCESS_NAME_MAX_LENGTH } from '../../../constants/site-creation-admin.constants';
import { SiteCreationAdminApiService } from '../../../services/site-creation-admin-api.service';
import { SERVER_ERROR_KEY } from '../../../utils/server-error.utils';
import { CreateProcessDefinitionDialogComponent } from './create-process-definition-dialog.component';

describe('CreateProcessDefinitionDialogComponent', () => {
	let component: CreateProcessDefinitionDialogComponent;
	let api: { createProcessDefinition: jest.Mock };
	let modalRef: { close: jest.Mock };

	beforeEach(async () => {
		api = { createProcessDefinition: jest.fn().mockReturnValue(of({ id: 1, name: 'proc', version: 1 })) };
		modalRef = { close: jest.fn() };

		await TestBed.configureTestingModule({
			imports: [CreateProcessDefinitionDialogComponent],
			providers: [
				{ provide: SiteCreationAdminApiService, useValue: api },
				{ provide: ModalRef, useValue: modalRef },
			],
		})
			.overrideComponent(CreateProcessDefinitionDialogComponent, { set: { template: '', imports: [] } })
			.compileComponents();

		component = TestBed.createComponent(CreateProcessDefinitionDialogComponent).componentInstance;
	});

	it('should report name and version validation errors', () => {
		component.form.controls.name.setValue('');
		component.form.controls.name.markAsTouched();
		component.form.controls.version.setValue(null);
		component.form.controls.version.markAsTouched();

		expect(component.nameError()).toBe('Name is required.');
		expect(component.versionError()).toBe('Version is required.');

		component.form.controls.name.setValue('x'.repeat(PROCESS_NAME_MAX_LENGTH + 1));
		component.form.controls.version.setValue(0);

		expect(component.nameError()).toContain('at most');
		expect(component.versionError()).toBe('Version must be 1 or higher.');
	});

	it('should mark the form touched and skip the API when invalid', () => {
		component.form.controls.name.setValue('');
		component.submit();

		expect(component.form.touched).toBe(true);
		expect(api.createProcessDefinition).not.toHaveBeenCalled();
	});

	it('should create a process definition and close with the result', () => {
		component.form.setValue({ name: '  My Process  ', version: 2 });
		component.submit();

		expect(api.createProcessDefinition).toHaveBeenCalledWith({ name: 'My Process', version: 2 });
		expect(modalRef.close).toHaveBeenCalledWith({ id: 1, name: 'proc', version: 1 });
		expect(component.saving()).toBe(false);
	});

	it('should put a 409 conflict on the name control', () => {
		api.createProcessDefinition.mockReturnValue(
			throwError(
				() =>
					new HttpErrorResponse({
						status: 409,
						error: { timestamp: '', status: 409, message: 'Duplicate name', fieldKey: '' },
					}),
			),
		);
		component.form.setValue({ name: 'dup', version: 1 });
		component.submit();

		expect(component.form.controls.name.errors?.[SERVER_ERROR_KEY]).toBe('Duplicate name');
		expect(component.saveError()).toBeNull();
	});

	it('should set saveError for a generic API failure', () => {
		api.createProcessDefinition.mockReturnValue(
			throwError(
				() =>
					new HttpErrorResponse({
						status: 500,
						error: { timestamp: '', status: 500, message: 'Server down', fieldKey: '' },
					}),
			),
		);
		component.form.setValue({ name: 'proc', version: 1 });
		component.submit();

		expect(component.saveError()).toBe('Server down');
	});

	it('should apply a field-targeted server error without a banner', () => {
		api.createProcessDefinition.mockReturnValue(
			throwError(
				() =>
					new HttpErrorResponse({
						status: 400,
						error: { timestamp: '', status: 400, message: 'Bad version', fieldKey: 'version' },
					}),
			),
		);
		component.form.setValue({ name: 'proc', version: 1 });
		component.submit();

		expect(component.form.controls.version.errors?.[SERVER_ERROR_KEY]).toBe('Bad version');
		expect(component.saveError()).toBeNull();
	});

	it('should close without a result on cancel', () => {
		component.cancel();
		expect(modalRef.close).toHaveBeenCalledWith(null);
	});
});
