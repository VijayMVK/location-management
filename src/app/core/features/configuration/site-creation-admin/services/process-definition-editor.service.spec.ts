import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ProcessDefinitionDetail } from '../models/site-creation-admin.model';
import { ProcessDefinitionEditorService } from './process-definition-editor.service';
import { SiteCreationAdminApiService } from './site-creation-admin-api.service';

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

describe('ProcessDefinitionEditorService', () => {
	let service: ProcessDefinitionEditorService;
	let api: jest.Mocked<Pick<SiteCreationAdminApiService, 'getProcessDefinition' | 'getHandlers' | 'getLookupSources' | 'getProcessDefinitions'>>;

	beforeEach(() => {
		api = {
			getProcessDefinition: jest.fn().mockReturnValue(of(DETAIL)),
			getHandlers: jest.fn().mockReturnValue(throwError(() => new Error('down'))),
			getLookupSources: jest.fn().mockReturnValue(of([{ key: 'city', filterKeys: ['_region'] }])),
			getProcessDefinitions: jest.fn().mockReturnValue(
				of([
					{ id: 2, name: 'site-creation-wizard-v1', version: 1 },
					{ id: 3, name: 'child', version: 1 },
				]),
			),
		};
		TestBed.configureTestingModule({
			providers: [ProcessDefinitionEditorService, { provide: SiteCreationAdminApiService, useValue: api }],
		});
		service = TestBed.inject(ProcessDefinitionEditorService);
	});

	it('should load the tree and fall back to empty reference lists on failure', () => {
		service.load(2).subscribe();

		expect(service.detail()).toEqual(DETAIL);
		expect(service.handlers()).toEqual([]);
		expect(service.lookupSources()).toEqual([{ key: 'city', filterKeys: ['_region'] }]);
		expect(service.loading()).toBe(false);
	});

	it('should derive lock state, process keys, rules and the other definitions', () => {
		service.load(2).subscribe();

		expect(service.isLocked()).toBe(true);
		expect(service.processFieldKeys()).toEqual(['city_id', 'global_name']);
		expect(service.processRules().map(rule => rule.id)).toEqual([501]);
		expect(service.otherDefinitions().map(definition => definition.id)).toEqual([3]);
	});

	it('should reload only the tree', () => {
		service.load(2).subscribe();
		api.getProcessDefinition.mockReturnValue(of({ ...DETAIL, instanceCount: 0 }));

		service.reload().subscribe();

		expect(api.getProcessDefinition).toHaveBeenCalledTimes(2);
		expect(api.getHandlers).toHaveBeenCalledTimes(1);
		expect(service.isLocked()).toBe(false);
	});

	it('should map handlers by key and no-op reload when nothing is loaded', () => {
		api.getHandlers.mockReturnValue(of([{ key: 'MANUAL_INPUT', async: false, configHint: null }]));
		service.load(2).subscribe();

		expect(service.handlerByKey().get('MANUAL_INPUT')).toEqual({
			key: 'MANUAL_INPUT',
			async: false,
			configHint: null,
		});

		service.detail.set(null);
		const emissions: unknown[] = [];
		service.reload().subscribe({ next: value => emissions.push(value), complete: () => emissions.push('done') });

		expect(emissions).toEqual(['done']);
		expect(api.getProcessDefinition).toHaveBeenCalledTimes(1);
	});

	it('should fall back to empty definitions when the list call fails', () => {
		api.getProcessDefinitions.mockReturnValue(throwError(() => new Error('down')));
		api.getLookupSources.mockReturnValue(throwError(() => new Error('down')));

		service.load(2).subscribe();

		expect(service.definitions()).toEqual([]);
		expect(service.lookupSources()).toEqual([]);
		expect(service.otherDefinitions()).toEqual([]);
	});
});
