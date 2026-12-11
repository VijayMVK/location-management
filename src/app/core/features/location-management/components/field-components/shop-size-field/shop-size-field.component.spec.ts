import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MAX_SQFT_VALUE, MAX_SQM_VALUE } from 'app/shared/constants/units-of-measure.constants';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { SQFT_VALUE, SQM_VALUE } from 'app/shared/constants/units-of-measure.constants';
import { LocationFormService } from '../../../services/location-form.service';
import { LocationManagementTrackByService } from '../../../services/location-management-track-by.service';
import { ShopSizeFieldComponent } from './shop-size-field.component';
import { BaseLocationManagementAddEditStoreService, LocationManagementAddEditStoreService } from '../../location-management-add-edit/location-management-add-edit.store.service';

describe('ShopSizeFieldComponent', () => {
	let component: ShopSizeFieldComponent;
	let fixture: ComponentFixture<ShopSizeFieldComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [ShopSizeFieldComponent, NoopAnimationsModule],
			providers: [
				provideHttpClient(),
				provideHttpClientTesting(),
				{
					provide: LocationFormService,
					useValue: {
						hasErrorOnCell: jest.fn().mockReturnValue(false),
						getFieldError: jest.fn().mockReturnValue(null),
						handleNegativeValue: jest.fn().mockImplementation((value) => value),
					},
				},
				{
					provide: LocationManagementTrackByService,
					useValue: {
						trackByField: jest.fn().mockReturnValue(0),
					},
				},
				{ provide: LocationManagementAddEditStoreService, useClass: BaseLocationManagementAddEditStoreService },
			],
		}).compileComponents();

		fixture = TestBed.createComponent(ShopSizeFieldComponent);
		component = fixture.componentInstance;
		const shopSizeGroup = new FormGroup({
			totalCommercialSpace: new FormControl(''),
			totalContractualSpace: new FormControl(''),
			totalSqm: new FormControl(''),
		});
		component.field = {
			subFields: [
				{
					field: 'totalCommercialSpace',
					formControlName: 'totalCommercialSpace',
					inputType: 'number',
					formControl: shopSizeGroup.get('totalCommercialSpace'),
				},
				{
					field: 'totalContractualSpace',
					formControlName: 'totalContractualSpace',
					inputType: 'number',
					formControl: shopSizeGroup.get('totalContractualSpace'),
				},
				{
					field: 'totalSqm',
					formControlName: 'totalSqm',
					inputType: 'dialogInput',
					formControl: shopSizeGroup.get('totalSqm'),
				},
			],
		} as any;
		(component.store as any).isHistoryVisible = jest.fn().mockReturnValue(false);
		(component.store as any).isMandatoryStarDisplayed = jest.fn().mockReturnValue(false);
		(component.store as any).isLocationExistent = jest.fn().mockReturnValue(false);
		(component.store as any).isFixedAttributeField = jest.fn().mockReturnValue(false);
		(component.store as any).isShopSizeDisabled = jest.fn().mockReturnValue(false);
		component.addEditForm = new FormGroup({ shopSize: shopSizeGroup }) as any;
		component.isFieldDisabled = jest.fn().mockReturnValue(false);
		component.store.setRequestData({
			shopSize: {},
			locationOperationalSize: { totalOperationalSpace: 0 },
		} as any);
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should project BE SQF values into the form on unit change without converting', () => {
		component.store.setRequestData({
			shopSize: {
				totalCommercialSpace: 100.25,
				totalCommercialSpaceSqf: 1079.08,
				totalContractualSpace: 200,
				totalContractualSpaceSqf: 2152.78,
				totalSqm: 100.25,
				totalSqmSqf: 1079.08,
			},
			locationOperationalSize: {
				totalOperationalSpace: 100.25,
				totalOperationalSpaceSqf: 1079.08,
			},
		} as any);

		component.onUnitOfMeasureChange(SQFT_VALUE);

		const shopSizeGroup = component.addEditForm.get('shopSize');
		expect(shopSizeGroup.get('totalCommercialSpace').value).toBe('1079.08');
		expect(shopSizeGroup.get('totalContractualSpace').value).toBe('2152.78');
		expect(shopSizeGroup.get('totalSqm').value).toBe('1079.08');
		expect(component.store.requestData().shopSize.totalCommercialSpace).toBe(100.25);
		expect(component.store.requestData().shopSize.totalContractualSpace).toBe(200);
	});

	it('should keep SQF companions in the store after projecting display values', () => {
		component.store.setRequestData({
			shopSize: {
				totalCommercialSpace: 100.25,
				totalCommercialSpaceSqf: 1079.08,
				totalContractualSpace: 200,
				totalContractualSpaceSqf: 2152.78,
				totalSqm: 100.25,
				totalSqmSqf: 1079.08,
			},
		} as any);

		component.onUnitOfMeasureChange(SQFT_VALUE);

		expect(component.store.requestData().shopSize.totalCommercialSpaceSqf).toBe(1079.08);
		expect(component.store.requestData().shopSize.totalContractualSpaceSqf).toBe(2152.78);
		expect(component.store.requestData().shopSize.totalSqmSqf).toBe(1079.08);
	});

	it('should mark contractual space as SQF-edited and keep the loaded SQM value', () => {
		component.unitOfMeasure = SQFT_VALUE;
		component.store.setRequestData({
			shopSize: {
				totalContractualSpace: 200,
				totalContractualSpaceSqf: 2152.78,
			},
		} as any);

		component.onTotalContractualSpaceChange(10);

		expect(component.store.requestData().shopSize.totalContractualSpaceSqf).toBe(10);
		expect(component.store.requestData().shopSize.totalContractualSpace).toBe(200);
		expect(component.store.requestData().shopSize.totalContractualSpaceEditedIn).toBe(SQFT_VALUE);
	});

	describe('ngOnChanges', () => {
		it('should call onUnitOfMeasureChange when unitOfMeasure input changes', () => {
			const onUnitChangeSpy = jest.spyOn(component, 'onUnitOfMeasureChange');
			component.unitOfMeasure = 'sqft';

			const changes: any = {
				unitOfMeasure: {
					currentValue: 'sqft',
					previousValue: 'sqm',
					firstChange: false,
					isFirstChange: () => false,
				},
			};

			component.ngOnChanges(changes);

			expect(onUnitChangeSpy).toHaveBeenCalledWith('sqft');
		});

		it('should not process changes if changes is null', () => {
			const onUnitChangeSpy = jest.spyOn(component, 'onUnitOfMeasureChange');

			component.ngOnChanges(null);

			expect(onUnitChangeSpy).not.toHaveBeenCalled();
		});

		it('should ignore undefined unitOfMeasure value', () => {
			const onUnitChangeSpy = jest.spyOn(component, 'onUnitOfMeasureChange');

			const changes: any = {
				unitOfMeasure: {
					currentValue: undefined,
					previousValue: 'sqm',
					firstChange: false,
					isFirstChange: () => false,
				},
			};

			component.ngOnChanges(changes);

			expect(onUnitChangeSpy).not.toHaveBeenCalled();
		});
	});

	describe('onTotalContractualSpaceBlur', () => {
		it('should set value to 0.00 when control is empty', () => {
			const totalContractualSpaceCtrl = component.addEditForm.get('shopSize.totalContractualSpace');
			totalContractualSpaceCtrl.setValue('');

			component.onTotalContractualSpaceBlur();

			expect(totalContractualSpaceCtrl.value).toBe('0.00');
		});

		it('should set value to 0.00 when control value is null', () => {
			const totalContractualSpaceCtrl = component.addEditForm.get('shopSize.totalContractualSpace');
			totalContractualSpaceCtrl.setValue(null);

			component.onTotalContractualSpaceBlur();

			expect(totalContractualSpaceCtrl.value).toBe('0.00');
		});

		it('should set 0 to 0.00 when control value is 0 (falsy but valid)', () => {
			const totalContractualSpaceCtrl = component.addEditForm.get('shopSize.totalContractualSpace');
			totalContractualSpaceCtrl.setValue(0);

			component.onTotalContractualSpaceBlur();

			expect(totalContractualSpaceCtrl.value).toBe('0.00');
		});

		it('should not modify control value if it has a non-zero value', () => {
			const totalContractualSpaceCtrl = component.addEditForm.get('shopSize.totalContractualSpace');
			totalContractualSpaceCtrl.setValue(100);

			component.onTotalContractualSpaceBlur();

			expect(totalContractualSpaceCtrl.value).toBe(100);
		});
	});

	describe('onTotalContractualSpaceChange', () => {
		it('should return early if value is falsy', () => {
			const fieldChangeSpy = jest.spyOn(component.fieldChange, 'emit');

			component.onTotalContractualSpaceChange(null);

			expect(fieldChangeSpy).not.toHaveBeenCalled();
		});

		it('should return early if value is 0', () => {
			const fieldChangeSpy = jest.spyOn(component.fieldChange, 'emit');

			component.onTotalContractualSpaceChange(0);

			expect(fieldChangeSpy).toHaveBeenCalled();
		});

		it('should emit fieldChange event when valid value is provided', () => {
			const fieldChangeSpy = jest.spyOn(component.fieldChange, 'emit');

			component.onTotalContractualSpaceChange(50);

			expect(fieldChangeSpy).toHaveBeenCalled();
		});

		it('should format value to 2 decimal places in emitted event', () => {
			const fieldChangeSpy = jest.spyOn(component.fieldChange, 'emit');

			component.onTotalContractualSpaceChange(50.5);

			expect(fieldChangeSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					event: '50.50',
				}),
			);
		});
	});

	describe('onTotalCommercialSpaceChange', () => {
		it('should return early if value is falsy or 0', () => {
			const fieldChangeSpy = jest.spyOn(component.fieldChange, 'emit');

			component.onTotalCommercialSpaceChange(null);

			expect(fieldChangeSpy).not.toHaveBeenCalled();
		});

		it('should format value to 2 decimal places', () => {
			const fieldChangeSpy = jest.spyOn(component.fieldChange, 'emit');

			component.onTotalCommercialSpaceChange(123.456);

			expect(fieldChangeSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					subfield: expect.objectContaining({ field: 'totalCommercialSpace' }),
					event: '123.46',
				}),
			);
		});

		it('should emit fieldChange event with correct subfield', () => {
			const fieldChangeSpy = jest.spyOn(component.fieldChange, 'emit');

			component.onTotalCommercialSpaceChange(75.5);

			expect(fieldChangeSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					subfield: expect.objectContaining({ field: 'totalCommercialSpace' }),
					event: '75.50',
				}),
			);
		});

		it('should handle rounding correctly', () => {
			const fieldChangeSpy = jest.spyOn(component.fieldChange, 'emit');

			component.onTotalCommercialSpaceChange(99.999);

			expect(fieldChangeSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					event: '100.00',
				}),
			);
		});
	});

	describe('onUnitOfMeasureChange', () => {
		it('should return early if unitOfMeasure is not provided', () => {
			const projectSpy = jest.spyOn(component as any, 'projectAllDisplayValues');

			component.onUnitOfMeasureChange(null);

			expect(projectSpy).not.toHaveBeenCalled();
		});

		it('should return early if unitOfMeasure is empty string', () => {
			const projectSpy = jest.spyOn(component as any, 'projectAllDisplayValues');

			component.onUnitOfMeasureChange('');

			expect(projectSpy).not.toHaveBeenCalled();
		});

		it('should update unitOfMeasure and set max validators', () => {
			const setMaxSpy = jest.spyOn(component as any, 'setMaxValidatorsForShopSizeFields');
			component.unitOfMeasure = SQM_VALUE;

			component.onUnitOfMeasureChange(SQFT_VALUE);

			expect(component.unitOfMeasure).toBe(SQFT_VALUE);
			expect(setMaxSpy).toHaveBeenCalled();
		});

		it('should keep required validators when applying the unit max', () => {
			const commercial = component.addEditForm.get('shopSize.totalCommercialSpace');
			const contractual = component.addEditForm.get('shopSize.totalContractualSpace');
			commercial.setValidators(Validators.required);
			contractual.setValidators(Validators.required);
			commercial.updateValueAndValidity({ emitEvent: false });
			contractual.updateValueAndValidity({ emitEvent: false });

			component.onUnitOfMeasureChange(SQFT_VALUE);

			commercial.setValue('');
			contractual.setValue('');
			expect(commercial.hasError('required')).toBe(true);
			expect(contractual.hasError('required')).toBe(true);

			commercial.setValue(MAX_SQFT_VALUE + 1);
			expect(commercial.hasError('max')).toBe(true);

			component.onUnitOfMeasureChange(SQM_VALUE);
			commercial.setValue('');
			expect(commercial.hasError('required')).toBe(true);
			commercial.setValue(MAX_SQM_VALUE + 1);
			expect(commercial.hasError('max')).toBe(true);
		});

		it('should switch display back to loaded SQM values without converting', () => {
			component.store.setRequestData({
				shopSize: {
					totalCommercialSpace: 100.25,
					totalCommercialSpaceSqf: 1079.08,
					totalContractualSpace: 200,
					totalContractualSpaceSqf: 2152.78,
					totalSqm: 100.25,
					totalSqmSqf: 1079.08,
				},
			} as any);

			component.onUnitOfMeasureChange(SQFT_VALUE);
			component.onUnitOfMeasureChange(SQM_VALUE);

			const shopSizeGroup = component.addEditForm.get('shopSize');
			expect(shopSizeGroup.get('totalContractualSpace').value).toBe('200.00');
			expect(shopSizeGroup.get('totalCommercialSpace').value).toBe('100.25');
		});
	});
});
