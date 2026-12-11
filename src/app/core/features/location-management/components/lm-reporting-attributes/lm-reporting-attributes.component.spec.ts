import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LmReportingAttributesComponent } from './lm-reporting-attributes.component';
import { FormGroup, FormControl, UntypedFormGroup } from '@angular/forms';
import { SimpleChange } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('LmReportingAttributesComponent', () => {
	let component: LmReportingAttributesComponent;
	let fixture: ComponentFixture<LmReportingAttributesComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [LmReportingAttributesComponent],
			providers: [provideHttpClient(), provideHttpClientTesting()],
		}).compileComponents();

		fixture = TestBed.createComponent(LmReportingAttributesComponent);
		component = fixture.componentInstance;
		component.store.setProfile({} as any);
		component.store.setIsLocationSupervisor(false);
		component.store.setRequestData({} as any);
		component.store.setFormErrors([]);
		component.isFieldDisabled = () => false;
		component.fields = [
			{ field: 'wsrl1' },
			{ field: 'wsrl2' },
			{ field: 'contractEndDate' },
			{ field: 'isFranchise', defaultValue: false },
		] as any;
		component.addEditForm = new UntypedFormGroup({
			wsrl1: new FormControl(''),
			wsrl2: new FormControl(''),
			contractEndDate: new FormControl(''),
			isFranchise: new FormControl(null),
			reportingActiveStatus: new FormControl(null),
			locationMisCode: new FormControl(''),
			countryMisCode: new FormControl(null),
			branchMisCode: new FormControl(null),
			backofficeMisCode: new FormControl(null),
			country: new FormControl(null),
			branch: new FormControl(null),
			backOffice: new FormControl(null),
			wsrl3: new FormGroup({
				wsrl3Main: new FormControl(''),
				wsrl3_1: new FormControl(''),
				wsrl3_2: new FormControl(''),
				wsrl3_3: new FormControl(''),
			}),
		});
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should toggle wsrl3 field visibility and update value validity', () => {
		component.locationManagementVisibilityService.wsrl3FieldsVisible = false;
		const wsrl3Group = new FormGroup({
			wsrl3Main: new FormControl(''),
			wsrl3_1: new FormControl('test'),
			wsrl3_2: new FormControl(''),
			wsrl3_3: new FormControl(''),
		});
		component.addEditForm.setControl('wsrl3', wsrl3Group);

		const spy = jest.spyOn(wsrl3Group.get('wsrl3_1'), 'updateValueAndValidity');

		component.toggleWsrl3FieldsVisibility();

		expect(component.locationManagementVisibilityService.wsrl3FieldsVisible).toBe(true);
		expect(spy).toHaveBeenCalled();
	});

	it('should disable contractEndDate control when field is disabled in profile', () => {
		jest.spyOn(component.store, 'isFixedAttributeField').mockReturnValue(false);
		jest.spyOn(component.store, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

		component.setContractEndDateEditability();

		expect(component.addEditForm.controls['contractEndDate'].disabled).toBe(true);
	});

	it('should enable contractEndDate control when applicable', () => {
		jest.spyOn(component.store, 'isFixedAttributeField').mockReturnValue(false);
		jest.spyOn(component.store, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
		jest.spyOn((component as any).locationManagementApplicabilityService, 'isContractEndDateApplicable').mockReturnValue(true);

		component.setContractEndDateEditability();

		expect(component.addEditForm.controls['contractEndDate'].enabled).toBe(true);
	});

	it('should disable wsrl1 control when field is disabled in profile', () => {
		jest.spyOn(component.store, 'isFixedAttributeField').mockReturnValue(false);
		jest.spyOn(component.store, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

		component.setWsrl1Editability();

		expect(component.addEditForm.get('wsrl1').disabled).toBe(true);
	});

	it('should enable wsrl1 control when applicable', () => {
		jest.spyOn(component.store, 'isFixedAttributeField').mockReturnValue(false);
		jest.spyOn(component.store, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
		jest.spyOn((component as any).locationManagementApplicabilityService, 'isWsrl1Applicable').mockReturnValue(true);

		component.setWsrl1Editability();

		expect(component.addEditForm.get('wsrl1').enabled).toBe(true);
	});

	it('should disable wsrl2 control when field is disabled in profile', () => {
		jest.spyOn(component.store, 'isFixedAttributeField').mockReturnValue(false);
		jest.spyOn(component.store, 'isMarkedAsDisabledInProfile').mockReturnValue(true);

		component.setWsrl2Editability();

		expect(component.addEditForm.get('wsrl2').disabled).toBe(true);
	});

	it('should enable wsrl2 control when applicable', () => {
		jest.spyOn(component.store, 'isFixedAttributeField').mockReturnValue(false);
		jest.spyOn(component.store, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
		jest.spyOn((component as any).locationManagementApplicabilityService, 'isWsrl2Applicable').mockReturnValue(true);

		component.setWsrl2Editability();

		expect(component.addEditForm.get('wsrl2').enabled).toBe(true);
	});

	it('should set franchise default value when field is not fixed', () => {
		component.fields = [{ field: 'isFranchise', defaultValue: true }] as any;
		jest.spyOn(component.store, 'isFixedAttributeField').mockReturnValue(false);

		component.setFranchiseDefaultValue();

		expect(component.addEditForm.get('isFranchise').value).toBe(true);
	});

	it('should disable franchise field when not applicable and reset to default', () => {
		component.fields = [{ field: 'isFranchise', defaultValue: false }] as any;
		jest.spyOn(component.store, 'isFixedAttributeField').mockReturnValue(false);
		jest.spyOn(component.store, 'isMarkedAsDisabledInProfile').mockReturnValue(false);
		jest.spyOn((component as any).locationManagementApplicabilityService, 'isFranchiseApplicable').mockReturnValue(false);

		component.setFranchiseEditability();

		expect(component.addEditForm.controls['isFranchise'].disabled).toBe(true);
		expect(component.addEditForm.get('isFranchise').value).toBe(false);
	});

	it('should set reporting active status if control is disabled and empty', () => {
		component.store.setRequestData({ reportingActiveStatus: 'ACTIVE' } as any);
		component.addEditForm.controls['reportingActiveStatus'].disable();

		component.updateActiveStatusValue();

		expect(component.addEditForm.controls['reportingActiveStatus'].value).toBe('ACTIVE');
	});

	it('should update mis code controls from requestData.misCodes', () => {
		component.store.setRequestData({
			misCodes: {
				locationMisCode: 'LOC1',
				countryMisCode: 'CTR1',
				branchMisCode: 'BRN1',
				backofficeMisCode: 'BO1',
			},
		} as any);

		component.updateMisCodes();

		expect(component.addEditForm.get('locationMisCode').value).toBe('LOC1');
		expect(component.addEditForm.get('countryMisCode').value).toBe('CTR1');
		expect(component.addEditForm.get('branchMisCode').value).toBe('BRN1');
		expect(component.addEditForm.get('backofficeMisCode').value).toBe('BO1');
	});

	it('should concatenate wsrl3 fields into wsrl3Main', () => {
		const wsrl3Group = component.addEditForm.get('wsrl3') as FormGroup;
		wsrl3Group.get('wsrl3_1').setValue('A');
		wsrl3Group.get('wsrl3_2').setValue('B');
		wsrl3Group.get('wsrl3_3').setValue('C');

		(component as any).updateWSRL3MainField();

		expect(wsrl3Group.get('wsrl3Main').value).toBe('A;B;C');
	});

	it('should react to wsrl3 changes and update wsrl3Main', () => {
		component.ngOnChanges({
			addEditForm: new SimpleChange(null, component.addEditForm, true),
		} as any);

		const wsrl3Group = component.addEditForm.get('wsrl3') as FormGroup;
		wsrl3Group.get('wsrl3_1').setValue('X');
		wsrl3Group.get('wsrl3_2').setValue('Y');
		wsrl3Group.get('wsrl3_3').setValue('Z');

		expect(wsrl3Group.get('wsrl3Main').value).toBe('X;Y;Z');
	});

	it('should populate MIS dependent fields when locationMisCode changes', () => {
		component.ngOnChanges({
			addEditForm: new SimpleChange(null, component.addEditForm, true),
		} as any);

		component.addEditForm.get('country').setValue({ codeAlternative: 'CTRY' });
		component.addEditForm.get('branch').setValue({ code: 'BR' });
		component.addEditForm.get('backOffice').setValue({ codeSmall: 'BO' });
		component.addEditForm.get('locationMisCode').setValue('LOC');

		expect(component.addEditForm.get('countryMisCode').value).toBe('CTRY');
		expect(component.addEditForm.get('branchMisCode').value).toBe('BR');
		expect(component.addEditForm.get('backofficeMisCode').value).toBe('BO');
	});

	it('should return reporting attributes payload for save', () => {
		const result = component.getReportingAttributesForSave({
			wsrl1: 'W1',
			wsrl2: 'W2',
			wsrl3: { wsrl3Main: 'A;B;C' },
			reportingActiveStatus: 'ACTIVE',
			contractEndDate: '2026-01-01',
			isFranchise: true,
		} as any);

		expect(result).toEqual({
			wsrl1: 'W1',
			wsrl2: 'W2',
			wsrl3: 'A;B;C',
			reportingActiveStatus: 'ACTIVE',
			contractEndDate: '2026-01-01',
			isFranchise: true,
		});
	});
});
