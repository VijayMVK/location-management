import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { HelperService } from 'app/core/services/helper.service';
import { LOCATION_STATUS } from 'app/shared/constants/location-management-form.constants';
import { moment } from 'app/shared/services/moment-util';
import { LOCATION_STATUS_FIELD } from '../../costants/location-management-form-sections/location-schedule-section';
import { LocationFormService } from '../../services/location-form.service';
import { LocationManagementApplicabilityService } from '../../services/location-management-applicability.service';
import { LocationManagementFormDataService } from '../../services/location-management-form-data.service';
import { LocationManagementTrackByService } from '../../services/location-management-track-by.service';
import { LocationManagementVisibilityService } from '../../services/location-management-visibility.service';
import { WorkingDaysService } from '../../services/working-days.service';
import { LocationManagementAddEditStoreService } from '../location-management-add-edit/location-management-add-edit.store.service';
import { TransitionWarningDialogComponent } from '../transition-warning-dialog/transition-warning-dialog.component';
import { WorkingDaysWarningDialogComponent } from '../working-days-warning-dialog/working-days-warning-dialog.component';
import { LocationScheduleSectionComponent } from './location-schedule-section.component';

describe('LocationScheduleSectionComponent', () => {
	let component: LocationScheduleSectionComponent;
	let fixture: ComponentFixture<LocationScheduleSectionComponent>;

	let dialogMock: any;
	let formDataServiceMock: any;
	let helperServiceMock: any;
	let applicabilityServiceMock: any;

	beforeEach(async () => {
		dialogMock = {
			open: jest.fn().mockReturnValue({}),
		};

		formDataServiceMock = {
			loadLocationStatuses: jest.fn(),
			loadStatusChangeReasons: jest.fn(),
		};

		applicabilityServiceMock = {
			isLocationStatusApplicable: jest.fn(),
			isOpeningDateApplicable: jest.fn(),
			isClosingDateApplicable: jest.fn(),
			isTemporaryClosingDateApplicable: jest.fn(),
		};

		helperServiceMock = {
			getCode: jest.fn((value: any) => (typeof value === 'object' ? value?.code : value)),
		};

		await TestBed.configureTestingModule({
			imports: [LocationScheduleSectionComponent, NoopAnimationsModule],
			providers: [
				provideHttpClient(),
				provideHttpClientTesting(),
				WorkingDaysService,
				{ provide: MatDialog, useValue: dialogMock },
				{ provide: HelperService, useValue: helperServiceMock },
				{ provide: LocationManagementFormDataService, useValue: formDataServiceMock },
				{ provide: LocationManagementApplicabilityService, useValue: applicabilityServiceMock },
				{ provide: LocationManagementVisibilityService, useValue: {} },
				{ provide: LocationManagementTrackByService, useValue: {} },
				{ provide: LocationFormService, useValue: {} },
				LocationManagementAddEditStoreService,
			],
		}).compileComponents();

		fixture = TestBed.createComponent(LocationScheduleSectionComponent);
		component = fixture.componentInstance;

		// Setup store with initial requestData
		component.store.setRequestData({
			fixedAttributes: [],
			locationStatus: LOCATION_STATUS.OPEN,
			lastLocationStatus: LOCATION_STATUS.PLANNED,
			locationWorkingDays: [],
		} as any);
		component.store.setProfile(undefined);
		component.store.setFormErrors([]);

		component.fields = [
			{ field: 'is24HoursValue', defaultValue: 'No' } as any,
			{ field: LOCATION_STATUS_FIELD } as any,
			{ field: 'openingDate' } as any,
			{ field: 'temporaryClosingDate' } as any,
		];

		component.addEditForm = new FormGroup({
			[LOCATION_STATUS_FIELD]: new FormControl({ code: LOCATION_STATUS.OPEN }),
			openingDate: new FormControl(moment('2023-01-01').toDate()),
			closingDate: new FormControl(moment('2023-01-02').toDate()),
			reopeningDate: new FormControl(null),
			temporaryClosingDate: new FormControl(null),
			locationStatusReason: new FormControl(null),
			is24HoursValue: new FormControl('No'),
			workingDays: new FormArray([
				new FormGroup({
					open: new FormControl(false),
					openingHour: new FormControl('09:00'),
					closingHour: new FormControl('18:00'),
				}),
			]),
		});

		component.workingDaysTableRef = {
			isLocationStatusClosed: () => false,
			setTimePickersEditability: jest.fn(),
		} as any;
		component.store.setIsLocationSupervisor(false);
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	it('should return true if field has table property', () => {
		expect(component.isFieldTable({ table: true } as any)).toBe(true);
	});

	it('should return false if field has no table', () => {
		expect(component.isFieldTable({} as any)).toBe(false);
	});

	it('should return undefined if value is null', () => {
		const result = component.closingDateFilter(null);
		expect(result).toBeUndefined();
	});

	it('should test openingDateFilter', () => {
		const testDate = moment('2023-01-01');

		const result = component.openingDateFilter(testDate);

		expect(typeof result).toBe('boolean');
	});

	it('should test closingDateFilter', () => {
		const testDate = moment('2023-01-01');

		const result = component.closingDateFilter(testDate);

		expect(typeof result).toBe('boolean');
	});

	it('should test openTransitionWarningDialog', () => {
		const dialogOpenSpy = jest.spyOn((component as any).dialog, 'open').mockReturnValue({} as any);

		(component as any).openTransitionWarningDialog();

		expect(dialogOpenSpy).toHaveBeenCalled();
	});

	it('should open all working days when location status set to open', () => {
		const locationStatusCtrl: FormControl = component.addEditForm.get(
			LOCATION_STATUS_FIELD,
		) as FormControl;

		locationStatusCtrl.setValue({ code: LOCATION_STATUS.OPEN });
		component.onLocationStatusChange(LOCATION_STATUS.OPEN);

		const workingDays: FormArray = component.addEditForm.get('workingDays') as FormArray;

		workingDays.controls.forEach((workingDay: FormGroup) => {
			const openCtrl = workingDay.controls['open'];
			expect(openCtrl.value).toBe(true);
		});
	});

	it('should call onLocationStatusSearch and call associated formDataMethod', () => {
		const loadLocationStatusesSpy: jest.SpyInstance = jest.spyOn(
			component.locationManagementFormDataService,
			'loadLocationStatuses',
		);

		const event = { target: { value: 'test' } };

		const field = { field: 'locationStatus', formControlName: 'locationStatus' } as any;
		component.onLocationStatusSearch(field, event);
		expect(loadLocationStatusesSpy).toHaveBeenCalled();
	});

	describe('onAutocompleteSearch', () => {
		let consoleErrorSpy: jest.SpyInstance;

		beforeEach(() => {
			consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
		});

		afterEach(() => {
			consoleErrorSpy.mockRestore();
		});

		it('should call mapped onSearch handler when present', () => {
			const payload = {
				field: { onSearch: 'onLocationStatusSearch' },
				event: { target: { value: 'test' } },
			} as any;
			const handlerSpy = jest.spyOn(component, 'onLocationStatusSearch');

			component.onAutocompleteSearch(payload);

			expect(handlerSpy).toHaveBeenCalledWith(payload.field, payload.event);
		});

		it('should do nothing when onSearch is not provided', () => {
			const payload = {
				field: {},
				event: { target: { value: 'test' } },
			} as any;
			const handlerSpy = jest.spyOn(component, 'onLocationStatusSearch');

			component.onAutocompleteSearch(payload);

			expect(handlerSpy).not.toHaveBeenCalled();
		});

		it('should not throw and should log error when onSearch points to a missing component method', () => {
			const payload = {
				field: { onSearch: 'missingSearchHandler' },
				event: { target: { value: 'test' } },
			} as any;

			expect(() => component.onAutocompleteSearch(payload)).not.toThrow();
			expect(consoleErrorSpy).toHaveBeenCalledWith(
				'[LocationScheduleSectionComponent] Missing onSearch handler: missingSearchHandler',
			);
		});

		it('should not throw and should log error when onSearch handler throws', () => {
			const payload = {
				field: { onSearch: 'onLocationStatusSearch' },
				event: { target: { value: 'test' } },
			} as any;
			const testError = new Error('handler failed');
			jest.spyOn(component, 'onLocationStatusSearch').mockImplementation(() => {
				throw testError;
			});

			expect(() => component.onAutocompleteSearch(payload)).not.toThrow();
			expect(consoleErrorSpy).toHaveBeenCalledWith(
				'[LocationScheduleSectionComponent] Error while executing onSearch handler: onLocationStatusSearch',
				testError,
			);
		});
	});

	describe('should prevent update if fixed attribute', () => {
		beforeEach(() => {
			component.store.setIsLocationSupervisor(false);
		});

		const tests: { field: string; method: () => void }[] = [
			{ field: 'is24HoursValue', method: () => (component as any).setIs24HoursEditability() },
		];

		tests.forEach(testCase => {
			it(`should prevent update if ${testCase.field} is a fixed attribute`, () => {
				const ctrl =
					component.addEditForm.controls[testCase.field] ||
					component.addEditForm.get(testCase.field as any);
				const enableSpy = jest.spyOn(ctrl, 'enable');
				const disableSpy = jest.spyOn(ctrl, 'disable');

				component.store.updateRequestData({ fixedAttributes: [testCase.field] });
				testCase.method();

				expect(enableSpy).not.toHaveBeenCalled();
				expect(disableSpy).not.toHaveBeenCalled();
			});
		});
	});

	describe('openTransitionWarningDialog', () => {
		it('should open the TransitionWarningDialogComponent with correct config', () => {
			component.store.setRequestData({} as any);
			(component as any).openTransitionWarningDialog();
			expect(dialogMock.open).toHaveBeenCalledWith(TransitionWarningDialogComponent, {
				width: '700px',
				autoFocus: false,
				restoreFocus: false,
			});
		});
	});

	describe('checkTransitionWarning', () => {
		it('should open warning dialog if status transitioned from TEMPORARY_CLOSED to OPEN', () => {
			component.store.setRequestData({
				locationStatus: LOCATION_STATUS.OPEN,
				lastLocationStatus: LOCATION_STATUS.TEMPORARY_CLOSED,
			});
			const openDialogSpy = jest.spyOn((component as any), 'openTransitionWarningDialog');
			(component as any).checkTransitionWarning(LOCATION_STATUS.OPEN);
			expect(openDialogSpy).toHaveBeenCalled();
		});

		it('should NOT open dialog if the transition condition is not met', () => {
			component.store.setRequestData({
				locationStatus: LOCATION_STATUS.EVENT_SHOP,
				lastLocationStatus: LOCATION_STATUS.TEMPORARY_CLOSED,
			});
			const openDialogSpy = jest.spyOn((component as any), 'openTransitionWarningDialog');
			(component as any).checkTransitionWarning(LOCATION_STATUS.EVENT_SHOP);
			expect(openDialogSpy).not.toHaveBeenCalled();
		});

		it('onLocationStatusChange should call checkTransitionWarning', () => {
			const checkSpy = jest.spyOn((component as any), 'checkTransitionWarning');
			component.onLocationStatusChange('locationStatus');
			expect(checkSpy).toHaveBeenCalled();
		});
	});

	describe('displayWorkingDaysWarningDialog', () => {
		beforeEach(() => {
			dialogMock.open.mockClear();
		});

		it('should open warning dialog when location becomes OPEN and last status is CLOSED', () => {
			component.store.updateRequestData({ lastLocationStatus: LOCATION_STATUS.CLOSED });

			(component as any).displayWorkingDaysWarningDialog(LOCATION_STATUS.OPEN);

			expect(dialogMock.open).toHaveBeenCalledWith(WorkingDaysWarningDialogComponent, {
				width: '640px',
				autoFocus: false,
				restoreFocus: false,
			});
		});

		it('should open warning dialog when location becomes OPEN and last status is PLANNED', () => {
			component.store.updateRequestData({ lastLocationStatus: LOCATION_STATUS.PLANNED });

			(component as any).displayWorkingDaysWarningDialog(LOCATION_STATUS.OPEN);

			expect(dialogMock.open).toHaveBeenCalled();
		});

		it('should not open warning dialog when location status is not OPEN', () => {
			component.store.updateRequestData({ lastLocationStatus: LOCATION_STATUS.CLOSED });

			(component as any).displayWorkingDaysWarningDialog(LOCATION_STATUS.EVENT_SHOP);

			expect(dialogMock.open).not.toHaveBeenCalled();
		});

		it('should not open warning dialog when last status is not CLOSED or PLANNED', () => {
			component.store.updateRequestData({ lastLocationStatus: LOCATION_STATUS.TEMPORARY_CLOSED });

			(component as any).displayWorkingDaysWarningDialog(LOCATION_STATUS.OPEN);

			expect(dialogMock.open).not.toHaveBeenCalled();
		});
	});

	describe('setTemporaryClosingDateEditability', () => {
		it('should enable temporaryClosingDate when applicable', () => {
			const ctrl = component.addEditForm.controls['temporaryClosingDate'];
			ctrl.disable();
			applicabilityServiceMock.isTemporaryClosingDateApplicable.mockReturnValue(true);

			(component as any).setTemporaryClosingDateEditability();

			expect(ctrl.enabled).toBe(true);
		});

		it('should reset and disable temporaryClosingDate when not applicable', () => {
			const ctrl = component.addEditForm.controls['temporaryClosingDate'];
			ctrl.setValue(moment('2023-01-03').toDate());
			applicabilityServiceMock.isTemporaryClosingDateApplicable.mockReturnValue(false);

			(component as any).setTemporaryClosingDateEditability();

			expect(ctrl.value).toBeNull();
			expect(ctrl.disabled).toBe(true);
		});

		it('should disable and not evaluate applicability when field is disabled in profile', () => {
			component.store.setProfile({ disabledFields: ['temporaryClosingDate'] } as any);
			applicabilityServiceMock.isTemporaryClosingDateApplicable.mockReturnValue(true);

			(component as any).setTemporaryClosingDateEditability();

			expect(component.addEditForm.controls['temporaryClosingDate'].disabled).toBe(true);
			expect(applicabilityServiceMock.isTemporaryClosingDateApplicable).not.toHaveBeenCalled();
		});

		it('should return early when temporaryClosingDate is fixed attribute', () => {
			component.store.updateRequestData({ fixedAttributes: ['temporaryClosingDate'] });
			const ctrl = component.addEditForm.controls['temporaryClosingDate'];
			const disableSpy = jest.spyOn(ctrl, 'disable');
			const resetSpy = jest.spyOn(ctrl, 'reset');
			applicabilityServiceMock.isTemporaryClosingDateApplicable.mockReturnValue(false);

			(component as any).setTemporaryClosingDateEditability();

			expect(disableSpy).not.toHaveBeenCalled();
			expect(resetSpy).not.toHaveBeenCalled();
			expect(applicabilityServiceMock.isTemporaryClosingDateApplicable).not.toHaveBeenCalled();
		});
	});

	describe('setOpeningDateEditability', () => {
		it('should enable openingDate when applicable', () => {
			const ctrl = component.addEditForm.controls['openingDate'];
			ctrl.disable();
			applicabilityServiceMock.isOpeningDateApplicable.mockReturnValue(true);

			(component as any).setOpeningDateEditability();

			expect(ctrl.enabled).toBe(true);
		});

		it('should disable openingDate when not applicable', () => {
			const ctrl = component.addEditForm.controls['openingDate'];
			ctrl.enable();
			applicabilityServiceMock.isOpeningDateApplicable.mockReturnValue(false);

			(component as any).setOpeningDateEditability();

			expect(ctrl.disabled).toBe(true);
		});

		it('should disable and not evaluate applicability when openingDate is disabled in profile', () => {
			component.store.setProfile({ disabledFields: ['openingDate'] } as any);
			applicabilityServiceMock.isOpeningDateApplicable.mockReturnValue(true);

			(component as any).setOpeningDateEditability();

			expect(component.addEditForm.controls['openingDate'].disabled).toBe(true);
			expect(applicabilityServiceMock.isOpeningDateApplicable).not.toHaveBeenCalled();
		});

		it('should return early when openingDate is fixed attribute', () => {
			component.store.updateRequestData({ fixedAttributes: ['openingDate'] });
			const ctrl = component.addEditForm.controls['openingDate'];
			const enableSpy = jest.spyOn(ctrl, 'enable');
			const disableSpy = jest.spyOn(ctrl, 'disable');
			applicabilityServiceMock.isOpeningDateApplicable.mockReturnValue(true);

			(component as any).setOpeningDateEditability();

			expect(enableSpy).not.toHaveBeenCalled();
			expect(disableSpy).not.toHaveBeenCalled();
			expect(applicabilityServiceMock.isOpeningDateApplicable).not.toHaveBeenCalled();
		});
	});

	describe('setLocationStatusEditability', () => {
		it('should enable locationStatus when applicable', () => {
			const ctrl = component.addEditForm.controls[LOCATION_STATUS_FIELD];
			ctrl.disable();
			applicabilityServiceMock.isLocationStatusApplicable.mockReturnValue(true);

			(component as any).setLocationStatusEditability();

			expect(ctrl.enabled).toBe(true);
		});

		it('should disable locationStatus when not applicable', () => {
			const ctrl = component.addEditForm.controls[LOCATION_STATUS_FIELD];
			ctrl.enable();
			applicabilityServiceMock.isLocationStatusApplicable.mockReturnValue(false);

			(component as any).setLocationStatusEditability();

			expect(ctrl.disabled).toBe(true);
		});

		it('should disable and not evaluate applicability when locationStatus is disabled in profile', () => {
			component.store.setProfile({ disabledFields: [LOCATION_STATUS_FIELD] } as any);
			applicabilityServiceMock.isLocationStatusApplicable.mockReturnValue(true);

			(component as any).setLocationStatusEditability();

			expect(component.addEditForm.controls[LOCATION_STATUS_FIELD].disabled).toBe(true);
			expect(applicabilityServiceMock.isLocationStatusApplicable).not.toHaveBeenCalled();
		});

		it('should remain enabled when fixed attribute but still applicable', () => {
			component.store.updateRequestData({ fixedAttributes: [LOCATION_STATUS_FIELD] });
			const ctrl = component.addEditForm.controls[LOCATION_STATUS_FIELD];
			ctrl.enable();
			applicabilityServiceMock.isLocationStatusApplicable.mockReturnValue(true);

			(component as any).setLocationStatusEditability();

			expect(ctrl.enabled).toBe(true);
		});
	});

	describe('setTimePickersByLocationStatus', () => {
		it('should trigger toggleWorkingDaysOnClosed when status is CLOSED', () => {
			component.addEditForm.get(LOCATION_STATUS_FIELD)?.setValue({ code: LOCATION_STATUS.CLOSED });
			const closedSpy = jest.spyOn(component as any, 'toggleWorkingDaysOnClosed');
			const openSpy = jest.spyOn(component as any, 'toggleWorkingDaysOnOpen');

			(component as any).setTimePickersByLocationStatus();

			expect(closedSpy).toHaveBeenCalled();
			expect(openSpy).not.toHaveBeenCalled();
		});

		it('should close each working day when status is CLOSED', () => {
			const workingDays = component.addEditForm.get('workingDays') as FormArray;
			workingDays.push(
				new FormGroup({
					open: new FormControl(true),
					openingHour: new FormControl('10:00'),
					closingHour: new FormControl('19:00'),
				}),
			);
			component.addEditForm.get(LOCATION_STATUS_FIELD)?.setValue({ code: LOCATION_STATUS.CLOSED });

			(component as any).setTimePickersByLocationStatus();

			workingDays.controls.forEach((day: FormGroup) => {
				expect(day.get('open')?.value).toBe(false);
			});
		});
	});

	describe('buildWorkingDaysForSave', () => {
		it('should return only open working days with converted hours', () => {
			const convertTo24Spy = jest
				.spyOn((component as any).workingDaysService, 'convertTo24')
				.mockImplementation((value: string) => `converted-${value}`);
			const dataForm = {
				workingDays: [
					{
						workingDay: 'MONDAY',
						open: true,
						openingHour: '09:00 AM',
						closingHour: '06:00 PM',
					},
					{
						workingDay: 'TUESDAY',
						open: false,
						openingHour: '10:00 AM',
						closingHour: '07:00 PM',
					},
				],
			} as any;

			const result = component.buildWorkingDaysForSave(dataForm);

			expect(result).toEqual([
				{
					workingDay: 'MONDAY',
					open: true,
					openingHour: 'converted-09:00 AM',
					closingHour: 'converted-06:00 PM',
				},
			]);
			expect(convertTo24Spy).toHaveBeenCalledTimes(2);
		});

		it('should keep existing ids by matching workingDay from requestData.locationWorkingDays', () => {
			jest.spyOn((component as any).workingDaysService, 'convertTo24').mockImplementation((value: string) => value);
			component.store.updateRequestData({ 
				locationWorkingDays: [
					{ id: 11, workingDay: 'MONDAY' },
					{ id: 22, workingDay: 'WEDNESDAY' },
				] as any
			});
			const dataForm = {
				workingDays: [
					{
						workingDay: 'MONDAY',
						open: true,
						openingHour: '09:00',
						closingHour: '18:00',
					},
					{
						workingDay: 'FRIDAY',
						open: true,
						openingHour: '08:00',
						closingHour: '17:00',
					},
				],
			} as any;

			const result = component.buildWorkingDaysForSave(dataForm);

			expect(result).toEqual([
				{
					id: 11,
					workingDay: 'MONDAY',
					open: true,
					openingHour: '09:00',
					closingHour: '18:00',
				},
				{
					workingDay: 'FRIDAY',
					open: true,
					openingHour: '08:00',
					closingHour: '17:00',
				},
			]);
		});
	});

	describe('computeRemainingWorkingDaysErrors', () => {
		it('should return original formErrors for non-working-day field when mandatory field has no value', () => {
				component.store.setFormErrors([
				{ fieldName: 'openingDate', errorMessage: 'Required' },
				{ fieldName: 'workingDays', errorMessage: 'Working days error' },
				] as any);
			const fieldCtrl = new FormControl(null);

			const result = component.computeRemainingWorkingDaysErrors('openingDate', fieldCtrl, true);

				expect(result).toEqual(component.store.formErrors());
		});

		it('should remove matching field error for non-working-day field with value', () => {
				component.store.setFormErrors([
				{ fieldName: 'openingDate', errorMessage: 'Required' },
				{ fieldName: 'closingDate', errorMessage: 'Invalid' },
				] as any);
			const fieldCtrl = new FormControl('2023-01-01');

			const result = component.computeRemainingWorkingDaysErrors('openingDate', fieldCtrl, true);

			expect(result).toEqual([{ fieldName: 'closingDate', errorMessage: 'Invalid' }]);
		});

		it('should filter out working-days related errors for working-day subfields', () => {
				component.store.setFormErrors([
				{ fieldName: 'workingDays', errorMessage: 'Working days error' },
				{ fieldName: 'locationWorkingDays', errorMessage: 'Location working days error' },
				{ fieldName: 'workingDays[0].openingHour', errorMessage: 'Opening hour error' },
				{ fieldName: 'closingDate', errorMessage: 'Other error' },
				] as any);
			const workingDayCtrl = (component.addEditForm.get('workingDays') as FormArray).at(0).get('openingHour') as FormControl;

			const result = component.computeRemainingWorkingDaysErrors('openingHour', workingDayCtrl, true);

			expect(result).toEqual([{ fieldName: 'closingDate', errorMessage: 'Other error' }]);
		});
	});

	describe('listenToLocationStatusChanges', () => {
		it('should unsubscribe previous subscription before creating a new one', () => {
			const unsubscribe = jest.fn();
			(component as any).locationStatusSubscription = { unsubscribe };

			component.listenToLocationStatusChanges();

			expect(unsubscribe).toHaveBeenCalled();
		});

		it('should update controls validity, emit fieldChange and call dependent handlers on status change', () => {
			const openingDateCtrl = component.addEditForm.controls['openingDate'];
			const closingDateCtrl = component.addEditForm.controls['closingDate'];
			const reopeningDateCtrl = component.addEditForm.controls['reopeningDate'];
			const temporaryClosingDateCtrl = component.addEditForm.controls['temporaryClosingDate'];
			const openingDateSpy = jest.spyOn(openingDateCtrl, 'updateValueAndValidity');
			const closingDateSpy = jest.spyOn(closingDateCtrl, 'updateValueAndValidity');
			const reopeningDateSpy = jest.spyOn(reopeningDateCtrl, 'updateValueAndValidity');
			const temporaryClosingDateSpy = jest.spyOn(temporaryClosingDateCtrl, 'updateValueAndValidity');
			const emitSpy = jest.spyOn(component.fieldChange, 'emit');
			const onLocationStatusChangeSpy = jest.spyOn(component, 'onLocationStatusChange');
			const displayWorkingDaysWarningDialogSpy = jest.spyOn(component as any, 'displayWorkingDaysWarningDialog');
			component.fields = [
				...component.fields.filter(field => field.field !== LOCATION_STATUS_FIELD),
				{ field: LOCATION_STATUS_FIELD } as any,
			];

			component.listenToLocationStatusChanges();
			component.addEditForm.controls[LOCATION_STATUS_FIELD].setValue({ code: LOCATION_STATUS.CLOSED });

			expect(openingDateSpy).toHaveBeenCalled();
			expect(closingDateSpy).toHaveBeenCalled();
			expect(reopeningDateSpy).toHaveBeenCalled();
			expect(temporaryClosingDateSpy).toHaveBeenCalled();
			expect(emitSpy).toHaveBeenCalledWith({
				field: expect.objectContaining({ field: LOCATION_STATUS_FIELD }),
				eventValue: { code: LOCATION_STATUS.CLOSED },
			});
			expect(onLocationStatusChangeSpy).toHaveBeenCalledWith(LOCATION_STATUS.CLOSED);
			expect(displayWorkingDaysWarningDialogSpy).toHaveBeenCalledWith(LOCATION_STATUS.CLOSED);
		});

		it('should keep saved working days when the status code is resolved to its lookup option', () => {
			const locationStatusCtrl = component.addEditForm.controls[LOCATION_STATUS_FIELD];
			locationStatusCtrl.setValue(LOCATION_STATUS.OPEN, { emitEvent: false });
			const workingDays = component.addEditForm.get('workingDays') as FormArray;
			workingDays.at(0).get('open')?.setValue(false);
			const onLocationStatusChangeSpy = jest.spyOn(component, 'onLocationStatusChange');
			const emitSpy = jest.spyOn(component.fieldChange, 'emit');

			component.listenToLocationStatusChanges();
			locationStatusCtrl.setValue({ code: LOCATION_STATUS.OPEN, label: 'OPEN - Open' });
			locationStatusCtrl.disable();
			locationStatusCtrl.enable();

			expect(onLocationStatusChangeSpy).not.toHaveBeenCalled();
			expect(emitSpy).not.toHaveBeenCalled();
			expect(workingDays.at(0).get('open')?.value).toBe(false);
		});

		it('should react again once the status code actually changes', () => {
			const locationStatusCtrl = component.addEditForm.controls[LOCATION_STATUS_FIELD];
			const onLocationStatusChangeSpy = jest.spyOn(component, 'onLocationStatusChange');

			component.listenToLocationStatusChanges();
			locationStatusCtrl.setValue({ code: LOCATION_STATUS.OPEN });
			locationStatusCtrl.setValue({ code: LOCATION_STATUS.CLOSED });
			locationStatusCtrl.setValue({ code: LOCATION_STATUS.OPEN });

			expect(onLocationStatusChangeSpy).toHaveBeenCalledTimes(2);
			expect(onLocationStatusChangeSpy).toHaveBeenNthCalledWith(1, LOCATION_STATUS.CLOSED);
			expect(onLocationStatusChangeSpy).toHaveBeenNthCalledWith(2, LOCATION_STATUS.OPEN);
		});

		it('should return early when addEditForm is not set', () => {
			component.addEditForm = null as any;

			expect(() => component.listenToLocationStatusChanges()).not.toThrow();
		});
	});

	describe('ngOnChanges', () => {
		it('should return early when changes is falsy', () => {
			const setFieldEditabilitySpy = jest.spyOn(component, 'setFieldEditability');

			component.ngOnChanges(null as any);

			expect(setFieldEditabilitySpy).not.toHaveBeenCalled();
		});

		it('should initialize editability and status listener when addEditForm changes and form exists', () => {
			const setFieldEditabilitySpy = jest.spyOn(component, 'setFieldEditability').mockImplementation();
			const listenToLocationStatusChangesSpy = jest.spyOn(component, 'listenToLocationStatusChanges').mockImplementation();

			component.ngOnChanges({ addEditForm: {} } as any);

			expect(setFieldEditabilitySpy).toHaveBeenCalled();
			expect(listenToLocationStatusChangesSpy).toHaveBeenCalled();
		});

		it('should keep the persisted is24HoursValue value when the form is rebuilt from loaded location data', () => {
			jest.spyOn(component, 'setFieldEditability').mockImplementation();
			jest.spyOn(component, 'listenToLocationStatusChanges').mockImplementation();
			component.addEditForm.controls['is24HoursValue'].setValue('Yes');

			component.ngOnChanges({ addEditForm: {} } as any);

			expect(component.addEditForm.controls['is24HoursValue'].value).toBe('Yes');
		});

		it('should apply the is24HoursValue default value when the loaded location has no value', () => {
			jest.spyOn(component, 'setFieldEditability').mockImplementation();
			jest.spyOn(component, 'listenToLocationStatusChanges').mockImplementation();
			component.addEditForm.controls['is24HoursValue'].setValue(undefined);

			component.ngOnChanges({ addEditForm: {} } as any);

			expect(component.addEditForm.controls['is24HoursValue'].value).toBe('No');
		});

		it('should handle requestData changes without error', () => {
			const testData = { id: 123 } as any;

			expect(() => component.ngOnChanges({ requestData: { currentValue: testData } } as any)).not.toThrow();
		});

		it('should not update store when requestData change exists but value is falsy', () => {
			component.store.setRequestData(null as any);

			expect(() => component.ngOnChanges({ requestData: {} } as any)).not.toThrow();
		});
	});
});
