import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { Toast } from '@avolta-ag/ng-library/overlays/toast';
import { of, throwError } from 'rxjs';
import { GRID_EMPTY_HEIGHT_PX, GRID_ROW_HEIGHT_PX } from '../../constants/site-creation-admin.constants';
import { ProcessDefinitionSummary } from '../../models/site-creation-admin.model';
import { SiteCreationAdminApiService } from '../../services/site-creation-admin-api.service';
import { SiteCreationAdminDialogService } from '../../services/site-creation-admin-dialog.service';
import { CreateProcessDefinitionDialogComponent } from './create-process-definition-dialog/create-process-definition-dialog.component';
import { PROCESS_DEFINITION_COLUMNS, PROCESS_DEFINITION_MAX_VISIBLE_ROWS } from './process-definitions.constants';
import { ProcessDefinitionsComponent } from './process-definitions.component';

const DEFINITIONS: ProcessDefinitionSummary[] = [
	{ id: 2, name: 'zeta', version: 1 },
	{ id: 1, name: 'alpha', version: 2 },
	{ id: 3, name: 'alpha', version: 1 },
];

describe('ProcessDefinitionsComponent', () => {
	let component: ProcessDefinitionsComponent;
	let api: jest.Mocked<Pick<SiteCreationAdminApiService, 'getProcessDefinitions'>>;
	let dialogs: jest.Mocked<Pick<SiteCreationAdminDialogService, 'openDialog'>>;
	let toast: { positive: jest.Mock };
	let router: { navigate: jest.Mock };
	const route = {} as ActivatedRoute;

	beforeEach(async () => {
		api = {
			getProcessDefinitions: jest.fn().mockReturnValue(of(DEFINITIONS)),
		};
		dialogs = {
			openDialog: jest.fn().mockReturnValue(of(null)),
		};
		toast = { positive: jest.fn() };
		router = { navigate: jest.fn().mockResolvedValue(true) };

		await TestBed.configureTestingModule({
			imports: [ProcessDefinitionsComponent],
			providers: [
				{ provide: SiteCreationAdminApiService, useValue: api },
				{ provide: SiteCreationAdminDialogService, useValue: dialogs },
				{ provide: Toast, useValue: toast },
				{ provide: Router, useValue: router },
				{ provide: ActivatedRoute, useValue: route },
			],
		})
			.overrideComponent(ProcessDefinitionsComponent, { set: { template: '', imports: [] } })
			.compileComponents();

		component = TestBed.createComponent(ProcessDefinitionsComponent).componentInstance;
	});

	it('should expose process definition columns from constants', () => {
		expect(PROCESS_DEFINITION_COLUMNS).toHaveLength(3);
		expect(PROCESS_DEFINITION_COLUMNS.map(column => column.field)).toEqual(['name', 'version', 'actions']);
		expect(component.columns).toBe(PROCESS_DEFINITION_COLUMNS);
	});

	it('should load definitions on init', () => {
		component.ngOnInit();

		expect(api.getProcessDefinitions).toHaveBeenCalled();
		expect(component.definitions()).toEqual(DEFINITIONS);
		expect(component.loading()).toBe(false);
		expect(component.loadError()).toBeNull();
	});

	it('should set loadError when definitions fail to load', () => {
		api.getProcessDefinitions.mockReturnValue(
			throwError(() => new HttpErrorResponse({ status: 500, error: { message: 'Backend down' } })),
		);

		component.loadDefinitions();

		expect(component.definitions()).toEqual([]);
		expect(component.loadError()).toBe('Backend down');
		expect(component.loading()).toBe(false);
	});

	it('should sort rows by name then version and append an actions column', () => {
		component.definitions.set(DEFINITIONS);

		expect(component.rows()).toEqual([
			{ id: 3, name: 'alpha', version: 1, actions: '' },
			{ id: 1, name: 'alpha', version: 2, actions: '' },
			{ id: 2, name: 'zeta', version: 1, actions: '' },
		]);
	});

	it('should compute scrollHeight from row count', () => {
		expect(component.scrollHeight()).toBe(`${GRID_EMPTY_HEIGHT_PX}px`);

		component.definitions.set(DEFINITIONS);
		expect(component.scrollHeight()).toBe(`${DEFINITIONS.length * GRID_ROW_HEIGHT_PX + 2}px`);

		component.definitions.set(
			Array.from({ length: PROCESS_DEFINITION_MAX_VISIBLE_ROWS + 5 }, (_, index) => ({
				id: index,
				name: `n-${index}`,
				version: 1,
			})),
		);
		expect(component.scrollHeight()).toBe(`${PROCESS_DEFINITION_MAX_VISIBLE_ROWS * GRID_ROW_HEIGHT_PX + 2}px`);
	});

	it('should toast and open the editor when create dialog returns a definition', () => {
		const created = { id: 9, name: 'new-process', version: 1 };
		dialogs.openDialog.mockReturnValue(of(created));
		jest.spyOn(component, 'openEditor');

		component.openCreateDialog();

		expect(dialogs.openDialog).toHaveBeenCalledWith(
			CreateProcessDefinitionDialogComponent,
			'New Process Definition',
			expect.any(String),
			null,
		);
		expect(toast.positive).toHaveBeenCalledWith({ message: 'Process definition "new-process" created.' });
		expect(component.openEditor).toHaveBeenCalledWith(9);
	});

	it('should ignore a null create dialog result', () => {
		dialogs.openDialog.mockReturnValue(of(null));
		jest.spyOn(component, 'openEditor');

		component.openCreateDialog();

		expect(toast.positive).not.toHaveBeenCalled();
		expect(component.openEditor).not.toHaveBeenCalled();
	});

	it('should navigate to the editor relative to the current route', () => {
		component.openEditor(42);

		expect(router.navigate).toHaveBeenCalledWith([42], { relativeTo: route });
	});
});
