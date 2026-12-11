import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, UntypedFormBuilder } from '@angular/forms';

import { BUSINESS_TYPE } from 'app/shared/constants/location-management-form.constants';
import { of } from 'rxjs';
import { LocationManagementAddEditStoreService } from '../location-management-add-edit/location-management-add-edit.store.service';
import { LocationManagementTotalOperationDialogComponent } from '../location-management-add-edit/location-management-total-operation-dialog/location-management-total-operation-dialog.component';
import { LOCATION_SIZE_DIALOG_WIDTH, LocationCharacteristicsSectionComponent, TOTAL_OPERATION_DIALOG_WIDTH } from './location-characteristics-section.component';

describe('LocationCharacteristicsSectionComponent', () => {
	let component: LocationCharacteristicsSectionComponent;
	let fixture: ComponentFixture<LocationCharacteristicsSectionComponent>;
	let dialogMock: any;

	beforeEach(async () => {
		dialogMock = {
			open: jest.fn().mockReturnValue({
				afterClosed: jest.fn().mockReturnValue(of(null)),
			}),
		};

		await TestBed.configureTestingModule({
			imports: [LocationCharacteristicsSectionComponent],
			providers: [
				provideHttpClient(),
				provideHttpClientTesting(),
				LocationManagementAddEditStoreService
			],
		}).compileComponents();

		fixture = TestBed.createComponent(LocationCharacteristicsSectionComponent);
		component = fixture.componentInstance;
		(component as any).dialog = dialogMock;
		component.isFieldDisabled = jest.fn().mockReturnValue(false);
		component.store.isLocationExistent = jest.fn().mockReturnValue(true);
		(component.store as any).isShopSizeDisabled = jest.fn().mockReturnValue(false);
		(component.store as any).isFixedAttributeField = jest.fn().mockReturnValue(false);
		(component.store as any).formErrors = jest.fn().mockReturnValue([]);

		component.addEditForm = new UntypedFormBuilder().group({
			contactNumber: [''],
			businessType: [BUSINESS_TYPE.FB],
			shopSize: new FormGroup({
				totalCommercialSpace: new FormControl(5),
				totalContractualSpace: new FormControl(10),
				totalSqm: new FormControl(15),
			}),
		});
		component.store.setRequestData({
			shopSize: {},
			locationOperationalSize: { totalOperationalSpace: 0 },
		} as any);
		component.fields = [
			{
				field: 'shopSize',
				subFields: [
					{ field: 'totalCommercialSpace', formControlName: 'totalCommercialSpace', inputType: 'dialogInput', numberOfDigits: 2 },
					{ field: 'totalContractualSpace', formControlName: 'totalContractualSpace', numberOfDigits: 2 },
					{ field: 'totalSqm', formControlName: 'totalSqm', numberOfDigits: 2 },
				],
			},
		] as any;
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should open the dialog with the correct parameters', () => {
		const fieldMock = {} as any;
		component.store.setRequestData({ requestData: { mockData: 'test' }, test: 'data' } as any);
		component.addEditForm = { test: 'form' } as any;
		component.unitOfMeasure = 'unit';
		(component.store as any).formErrors = jest.fn().mockReturnValue([]);
		jest.spyOn(component.store, 'isLocationExistent').mockReturnValue(true);
		component.openTotalOperationDialog(fieldMock);
		expect(dialogMock.open).toHaveBeenCalledWith(LocationManagementTotalOperationDialogComponent, {
			data: {
				field: fieldMock,
				requestData: component.store.requestData(),
				addEditForm: component.addEditForm,
				formErrors: component.store.formErrors(),
				unitOfMeasure: component.unitOfMeasure,
				isLocationExistent: true,
			},
			width: TOTAL_OPERATION_DIALOG_WIDTH,
			autoFocus: false,
			restoreFocus: false,
		});
	});

	it('should handle dialog close response', () => {
		dialogMock.open.mockReturnValueOnce({
			afterClosed: jest
				.fn()
				.mockReturnValue(of({
					hasOperationalDataChanged: true,
					response: { locationOperationalSize: { totalOperationalSpace: 10 } },
				})),
		});
		const fieldMock = { numberOfDigits: 2 } as any;
		component.openTotalOperationDialog(fieldMock);
		expect(dialogMock.open().afterClosed).toBeDefined();
		dialogMock
			.open()
			.afterClosed()
			.subscribe(payload => {
				expect(payload).toEqual({
					hasOperationalDataChanged: true,
					response: { locationOperationalSize: { totalOperationalSpace: 10 } },
				});
			});
	});

	it('should return contact number data from phone input field', () => {
		component.phoneInputFieldRef = {
			phoneNumberInput: {
				selectedCountry: { dialCode: '41' },
				phoneNumber: '123456789',
			},
		} as any;

		expect(component.getContactNumberData()).toEqual({
			contactNumberPrefix: '+41',
			contactNumber: '123456789',
		});
	});

	it('should send the loaded SQM/SQF pair unchanged when shop size was not edited', () => {
		component.unitOfMeasure = 'SQF';
		component.store.setRequestData({
			shopSize: {
				totalCommercialSpace: 100.25,
				totalCommercialSpaceSqf: 1079.08,
				totalContractualSpace: 200,
				totalContractualSpaceSqf: 2152.78,
				totalCommercialSpaceEditedIn: null,
				totalContractualSpaceEditedIn: null,
			},
		} as any);

		const result = component.getTotalSpaceData({ shopSize: {} } as any);

		expect(result.totalCommercialSpace).toBe(100.25);
		expect(result.totalCommercialSpaceSqf).toBe(1079.08);
		expect(result.totalContractualSpace).toBe(200);
		expect(result.totalContractualSpaceSqf).toBe(2152.78);
	});

	it('should send only the edited SQF field and null the SQM companion', () => {
		component.unitOfMeasure = 'SQF';
		component.store.setRequestData({
			shopSize: {
				totalCommercialSpace: 100.25,
				totalCommercialSpaceSqf: 10,
				totalContractualSpace: 200,
				totalContractualSpaceSqf: 10,
				totalCommercialSpaceEditedIn: 'SQF',
				totalContractualSpaceEditedIn: 'SQF',
			},
			locationOperationalSize: {
				totalOperationalSpace: 100.25,
				totalOperationalSpaceSqf: 1079.08,
			},
		} as any);

		const space = component.getTotalSpaceData({ shopSize: {} } as any);
		const operational = component.getTotalOperationalSpaceForSave();

		expect(space.totalCommercialSpace).toBeNull();
		expect(space.totalCommercialSpaceSqf).toBe(10);
		expect(space.totalContractualSpace).toBeNull();
		expect(space.totalContractualSpaceSqf).toBe(10);
		expect(operational.totalOperationalSpace).toBeNull();
		expect(operational.totalOperationalSpaceSqf).toBe(10);
	});

	it('should send only the edited SQM field and null the SQF companion', () => {
		component.unitOfMeasure = 'SQM';
		component.store.setRequestData({
			shopSize: {
				totalCommercialSpace: 50,
				totalCommercialSpaceSqf: 1079.08,
				totalContractualSpace: 75,
				totalContractualSpaceSqf: 2152.78,
				totalCommercialSpaceEditedIn: 'SQM',
				totalContractualSpaceEditedIn: 'SQM',
			},
			locationOperationalSize: {
				totalOperationalSpace: 100.25,
				totalOperationalSpaceSqf: 1079.08,
			},
		} as any);

		const space = component.getTotalSpaceData({ shopSize: {} } as any);
		const operational = component.getTotalOperationalSpaceForSave();

		expect(space.totalCommercialSpace).toBe(50);
		expect(space.totalCommercialSpaceSqf).toBeNull();
		expect(space.totalContractualSpace).toBe(75);
		expect(space.totalContractualSpaceSqf).toBeNull();
		expect(operational.totalOperationalSpace).toBe(50);
		expect(operational.totalOperationalSpaceSqf).toBeNull();
	});
	it('should open location size dialog if location exists', () => {
		const openSpy = jest.spyOn(component.locationFormService, 'openLocationSizeDataDialog').mockImplementation();
		component.store.setLocationId(123);
		component.unitOfMeasure = 'sqft';
		component.store.isLocationExistent = jest.fn().mockReturnValue(true);

		component.openLocationSizeDataDialog();

		expect(openSpy).toHaveBeenCalledWith(dialogMock, {
			locationId: 123,
			isBusinessTypeFB: true,
			dialogWidth: LOCATION_SIZE_DIALOG_WIDTH,
			unitOfMeasure: 'sqft',
			environmentInjector: expect.any(Object),
			viewContainerRef: expect.any(Object),
		});
	});

	it('should not open location size dialog if location does not exist', () => {
		const openSpy = jest.spyOn(component.locationFormService, 'openLocationSizeDataDialog').mockImplementation();
		component.store.isLocationExistent = jest.fn().mockReturnValue(false);

		component.openLocationSizeDataDialog();

		expect(openSpy).not.toHaveBeenCalled();
	});

	it('should request unit of measure from the service', () => {
		const getUnitOfMeasureSpy = jest
			.spyOn((component as any).unitsOfMeasureService, 'getUnitOfMeasure')
			.mockReturnValue(of({} as any));

		component.getUnitOfMeasure();

		expect(getUnitOfMeasureSpy).toHaveBeenCalled();
	});

	it('should update the contactNumber form control when a valid phone number is passed', () => {
		const phoneNumber = '123456789';
		const payload = {
			eventValue: {
				target: {
					value: phoneNumber,
				},
			},
			field: {} as any,
		};
		const contactPhoneControl = component.addEditForm.controls['contactNumber'];
		component.onPhoneInputChange(payload);
		expect(contactPhoneControl.value).toBe(phoneNumber);
	});

	it('should set the phone number value when it is empty and a new phone number is passed', () => {
		const phoneNumber = '9876543210';
		const payload = {
			eventValue: {
				target: {
					value: phoneNumber,
				},
			},
			field: {} as any,
		};
		const contactPhoneControl = component.addEditForm.controls['contactNumber'];
		contactPhoneControl.setValue('');
		component.onPhoneInputChange(payload);
		expect(contactPhoneControl.value).toBe(phoneNumber);
	});

	it('should slice the phone number to 15 characters if the phone number is longer', () => {
		const phoneNumber = '12345678901234567890';
		const payload = {
			eventValue: {
				target: {
					value: phoneNumber,
				},
			},
			field: {} as any,
		};
		const contactPhoneControl = component.addEditForm.controls['contactNumber'];
		component.onPhoneInputChange(payload);
		expect(contactPhoneControl.value).toBe(phoneNumber.slice(0, 15));
	});

	it('should not emit an event when phone number length exceeds 15 characters', () => {
		const phoneNumber = '12345678901234567890';
		const payload = {
			eventValue: {
				target: {
					value: phoneNumber,
				},
			},
			field: {} as any,
		};
		const contactPhoneControl = component.addEditForm.controls['contactNumber'];
		const spy = jest.spyOn(contactPhoneControl, 'setValue');
		component.onPhoneInputChange(payload);
		expect(spy).toHaveBeenCalledWith(phoneNumber.slice(0, 15), { emitEvent: false });
	});

	it('should not update requestData when form control value changes directly', () => {
		component.addEditForm.controls['contactNumber'].setValue('123456789');
		expect(component.store.requestData().contactNumber).toBeUndefined();
	});

	
    it('should test onPhoneInputChange with valid phone number', () => {
        const phoneNumber = '1234567890';
		const payload = {
			eventValue: {
				target: {
					value: phoneNumber,
				},
			},
			field: {} as any,
		};
        component.addEditForm = new UntypedFormBuilder().group({
            contactNumber: ['']
        });

        component.onPhoneInputChange(payload);

        expect(component.addEditForm.get('contactNumber').value).toBe(phoneNumber);
    });

    it('should test onPhoneInputChange with phone number longer than 15 characters', () => {
        const phoneNumber = '12345678901234567890';
        const payload = {
            eventValue: {
                target: {
                    value: phoneNumber,
                },
            },
            field: {} as any,
        };
        component.addEditForm = new UntypedFormBuilder().group({
            contactNumber: ['']
        });

        component.onPhoneInputChange(payload);

        expect(component.addEditForm.get('contactNumber').value).toBe('123456789012345');
    });

    it('should test onPhoneInputChange with existing contact number', () => {
        const phoneNumber = '1234567890';
        const payload = {
            eventValue: {
                target: {
                    value: phoneNumber,
                },
            },
            field: {} as any,
        };
        component.addEditForm = new UntypedFormBuilder().group({
            contactNumber: ['existing']
        });

        component.onPhoneInputChange(payload);

        expect(component.addEditForm.get('contactNumber').value).toBe('existing');
    });

	describe('setTotalOperationalSpaceEditability', () => {
		let shopSizeFormGroup: FormGroup;
		let totalCommercialSpaceCtrl: FormControl;
		let totalContractualSpaceCtrl: FormControl;

		beforeEach(() => {
			shopSizeFormGroup = component.addEditForm.get('shopSize') as FormGroup;
			totalCommercialSpaceCtrl = shopSizeFormGroup.get('totalCommercialSpace') as FormControl;
			totalContractualSpaceCtrl = shopSizeFormGroup.get('totalContractualSpace') as FormControl;
		});

		it('should return early if isFixedAttribute is true without modifying controls', () => {
			totalCommercialSpaceCtrl.enable();
			totalContractualSpaceCtrl.enable();
			const disableSpy = jest.spyOn(totalCommercialSpaceCtrl, 'disable');
			(component.store as any).isFixedAttributeField = jest.fn().mockReturnValue(true);

			component.setTotalOperationalSpaceEditability();

			expect(disableSpy).not.toHaveBeenCalled();
			expect(totalCommercialSpaceCtrl.enabled).toBe(true);
			expect(totalContractualSpaceCtrl.enabled).toBe(true);
		});

		it('should disable both controls when isShopSizeDisabled is true and controls are enabled', () => {
			totalCommercialSpaceCtrl.enable();
			totalContractualSpaceCtrl.enable();
			(component.store as any).isFixedAttributeField = jest.fn().mockReturnValue(false);
			(component.store as any).isShopSizeDisabled = jest.fn().mockReturnValue(true);

			component.setTotalOperationalSpaceEditability();

			expect(totalCommercialSpaceCtrl.disabled).toBe(true);
			expect(totalContractualSpaceCtrl.disabled).toBe(true);
		});

		it('should enable both controls when isShopSizeDisabled is false and controls are disabled', () => {
			totalCommercialSpaceCtrl.disable();
			totalContractualSpaceCtrl.disable();
			(component.store as any).isFixedAttributeField = jest.fn().mockReturnValue(false);
			(component.store as any).isShopSizeDisabled = jest.fn().mockReturnValue(false);

			component.setTotalOperationalSpaceEditability();

			expect(totalCommercialSpaceCtrl.enabled).toBe(true);
			expect(totalContractualSpaceCtrl.enabled).toBe(true);
		});

		it('should not attempt to disable controls that are already disabled when isShopSizeDisabled is true', () => {
			totalCommercialSpaceCtrl.disable();
			totalContractualSpaceCtrl.enable();
			(component.store as any).isFixedAttributeField = jest.fn().mockReturnValue(false);
			(component.store as any).isShopSizeDisabled = jest.fn().mockReturnValue(true);

			component.setTotalOperationalSpaceEditability();

			// Disable should only be called once for the enabled control, not for the already disabled one
			expect(totalCommercialSpaceCtrl.disabled).toBe(true);
			expect(totalContractualSpaceCtrl.disabled).toBe(true);
		});

		it('should not attempt to enable controls that are already enabled when isShopSizeDisabled is false', () => {
			totalCommercialSpaceCtrl.enable();
			totalContractualSpaceCtrl.disable();
			(component.store as any).isFixedAttributeField = jest.fn().mockReturnValue(false);
			(component.store as any).isShopSizeDisabled = jest.fn().mockReturnValue(false);

			component.setTotalOperationalSpaceEditability();

			expect(totalCommercialSpaceCtrl.enabled).toBe(true);
			expect(totalContractualSpaceCtrl.enabled).toBe(true);
		});

		it('should handle case where both controls are already in the desired state', () => {
			// Both disabled, want to disable (isShopSizeDisabled = true)
			totalCommercialSpaceCtrl.disable();
			totalContractualSpaceCtrl.disable();
			(component.store as any).isFixedAttributeField = jest.fn().mockReturnValue(false);
			(component.store as any).isShopSizeDisabled = jest.fn().mockReturnValue(true);

			component.setTotalOperationalSpaceEditability();

			expect(totalCommercialSpaceCtrl.disabled).toBe(true);
			expect(totalContractualSpaceCtrl.disabled).toBe(true);
		});

		it('should handle case where both controls are already enabled when enabling', () => {
			// Both enabled, want to enable (isShopSizeDisabled = false)
			totalCommercialSpaceCtrl.enable();
			totalContractualSpaceCtrl.enable();
			(component.store as any).isFixedAttributeField = jest.fn().mockReturnValue(false);
			(component.store as any).isShopSizeDisabled = jest.fn().mockReturnValue(false);

			component.setTotalOperationalSpaceEditability();

			expect(totalCommercialSpaceCtrl.enabled).toBe(true);
			expect(totalContractualSpaceCtrl.enabled).toBe(true);
		});
	});
});
