import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { LocationManagementAddEditStoreService } from '../../location-management-add-edit/location-management-add-edit.store.service';
import { WorkingDaysService } from '../../../services/working-days.service';
import { WorkingDaysTableComponent } from './working-days-table.component';

describe('WorkingDaysTableComponent', () => {
	let component: WorkingDaysTableComponent;
	let fixture: ComponentFixture<WorkingDaysTableComponent>;
	let workingDaysService: WorkingDaysService;

	const createWorkingDaysForm = (fb: FormBuilder) =>
		fb.group({
			is24HoursValue: false,
			workingDays: fb.array([
				fb.group({
					workingDay: 'Monday',
					open: true,
					openingHour: '1:00 PM',
					closingHour: '12:00 AM',
					nextDay: false,
				}),
				fb.group({
					workingDay: 'Tuesday',
					open: true,
					openingHour: '08:00',
					closingHour: '18:00',
					nextDay: false,
				}),
				fb.group({
					workingDay: 'Wednesday',
					open: false,
					openingHour: '',
					closingHour: '',
					nextDay: false,
				}),
			]),
		});

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [WorkingDaysTableComponent],
			providers: [
				WorkingDaysService,
				{
					provide: LocationManagementAddEditStoreService,
					useValue: {
						isLocationStatusClosed: signal(false),
						isControlFixed: jest.fn().mockReturnValue(false),
					},
				},
			],
		}).compileComponents();

		fixture = TestBed.createComponent(WorkingDaysTableComponent);
		component = fixture.componentInstance;
		workingDaysService = TestBed.inject(WorkingDaysService);
		component.addEditForm = createWorkingDaysForm(new FormBuilder()) as any;
		component.store.isLocationStatusClosed.set(false);
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});

	describe('workingDaysTable logic', () => {
		describe('checkOpeningHourToBeLowerThanCloseHour', () => {
			it('should correctly set nextDay to true when closing is before opening', () => {
				const formArray = component.addEditForm.get('workingDays') as FormArray;
				const mondayGroup = formArray.at(0) as FormGroup;

				(component as any).checkOpeningHourToBeLowerThanCloseHour();

				expect(mondayGroup.get('nextDay')?.value).toBe(true);
			});

			it('should correctly set nextDay to false when closing is after opening', () => {
				const formArray = component.addEditForm.get('workingDays') as FormArray;
				const tuesdayGroup = formArray.at(1) as FormGroup;

				(component as any).checkOpeningHourToBeLowerThanCloseHour();

				expect(tuesdayGroup.get('nextDay')?.value).toBe(false);
			});

			it('should skip non-open working days', () => {
				const formArray = component.addEditForm.get('workingDays') as FormArray;
				const wednesdayGroup = formArray.at(2) as FormGroup;
				wednesdayGroup.patchValue({
					openingHour: '10:00',
					closingHour: '12:00',
				});

				(component as any).checkOpeningHourToBeLowerThanCloseHour();

				expect(wednesdayGroup.get('nextDay')?.value).toBe(false);
			});
		});

		describe('onCheckBoxChange', () => {
			it('should trigger both checkOpeningHourToBeLowerThanCloseHour and setTimePickersEditabilityForRow on checkbox change', () => {
				const spyCheck = jest
					.spyOn(component as any, 'checkOpeningHourToBeLowerThanCloseHour')
					.mockImplementation(() => {});
				const spySetTimePicker = jest
					.spyOn(component as any, 'setTimePickersEditabilityForRow')
					.mockImplementation(() => {});

				(component as any).onCheckBoxChange(1);

				expect(spyCheck).toHaveBeenCalled();
				expect(spySetTimePicker).toHaveBeenCalledWith(1);
			});

			it('should disable working day time pickers when day is closed, 24/7 is enabled, or main toggler is active', () => {
				const workingDaysField = { field: 'workingDays', inputType: 'workingDaysTable' } as any;
				const closedRow = new FormGroup({
					open: new FormControl(false),
					openingHour: new FormControl('08:00'),
					closingHour: new FormControl('17:00'),
				});
				const openRow = new FormGroup({
					open: new FormControl(true),
					openingHour: new FormControl('08:00'),
					closingHour: new FormControl('17:00'),
				});
				const workingDaysArray = new FormArray([closedRow, openRow]);
				const is24HoursCtrl = new FormControl('No');
				component.addEditForm = {
					get: (name: string) => {
						if (name === 'workingDays') {
							return workingDaysArray;
						}
						if (name === 'is24HoursValue') {
							return is24HoursCtrl;
						}
						return null;
					},
					controls: {
						is24HoursValue: is24HoursCtrl,
						locationStatus: { value: { code: 'OPEN' } },
					},
				} as any;
				component.isFieldDisabled = jest.fn().mockReturnValue(false);
				component.store.isLocationStatusClosed.set(false);
				component.isWorkingDaysFixedAttribute = false;
				(component as any).workingDaysMainTogglerActive = false;

				expect(component.isWorkingDayTimePickerDisabled(0, workingDaysField)).toBe(true);
				expect(component.isWorkingDayTimePickerDisabled(1, workingDaysField)).toBe(false);

				is24HoursCtrl.setValue('Yes');
				expect(component.isWorkingDayTimePickerDisabled(1, workingDaysField)).toBe(true);

				is24HoursCtrl.setValue('Airport Operating hours');
				expect(component.isWorkingDayTimePickerDisabled(1, workingDaysField)).toBe(true);

				is24HoursCtrl.setValue('No');
				openRow.get('openingHour')?.disable();
				openRow.get('closingHour')?.disable();
				expect(component.isWorkingDayTimePickerDisabled(1, workingDaysField)).toBe(true);

				openRow.get('openingHour')?.enable();
				openRow.get('closingHour')?.enable();
				expect(component.isWorkingDayTimePickerDisabled(1, workingDaysField)).toBe(false);
			});
		});

		describe('setTimePickersEditabilityForRow', () => {
			it('should enable time pickers and format their values if open is true', () => {
				const mockOpeningHourCtrl = {
					value: '08:30:00',
					enable: jest.fn(),
					disable: jest.fn(),
					setValue: jest.fn(),
				};
				const mockClosingHourCtrl = {
					value: '18:00:00',
					enable: jest.fn(),
					disable: jest.fn(),
					setValue: jest.fn(),
				};
				const mockIsEnabledCtrl = {
					value: true,
					setValue: jest.fn(),
					enable: jest.fn(),
					disable: jest.fn(),
				};
				const mockNextDayCtrl = {
					setValue: jest.fn(),
				};
				const mockRowCtrl = {
					controls: {
						openingHour: mockOpeningHourCtrl,
						closingHour: mockClosingHourCtrl,
						open: mockIsEnabledCtrl,
						nextDay: mockNextDayCtrl,
					},
				};
				const mockWorkingDaysCtrl = {
					controls: [mockRowCtrl],
				};

				component.addEditForm = {
					controls: {
						is24HoursValue: { value: false },
						workingDays: mockWorkingDaysCtrl,
					},
				} as any;
				component.store.isLocationStatusClosed.set(false);

				(component as any).setTimePickersEditabilityForRow(0);

				expect(mockIsEnabledCtrl.enable).toHaveBeenCalled();
				expect(mockOpeningHourCtrl.enable).toHaveBeenCalled();
				expect(mockClosingHourCtrl.enable).toHaveBeenCalled();
				expect(mockOpeningHourCtrl.setValue).toHaveBeenCalledWith('08:30');
				expect(mockClosingHourCtrl.setValue).toHaveBeenCalledWith('18:00');
			});

			it('should format times for closed days before disabling their pickers', () => {
				const closedRow = new FormGroup({
					open: new FormControl(false),
					openingHour: new FormControl('09:00:00'),
					closingHour: new FormControl('17:00:00'),
					nextDay: new FormControl(false),
				});
				component.addEditForm = new FormGroup({
					is24HoursValue: new FormControl(false),
					workingDays: new FormArray([closedRow]),
				}) as any;
				component.store.isLocationStatusClosed.set(false);

				(component as any).setTimePickersEditabilityForRow(0);

				expect(closedRow.get('openingHour')?.value).toBe('09:00');
				expect(closedRow.get('closingHour')?.value).toBe('17:00');
				expect(closedRow.get('openingHour')?.disabled).toBe(true);
				expect(closedRow.get('closingHour')?.disabled).toBe(true);
			});
		});

		describe('formatTime', () => {
			it('should return empty string if value is empty', () => {
				expect((component as any).formatTime('')).toBe('');
			});

			it('should return empty string if value is null', () => {
				expect((component as any).formatTime(null as any)).toBe('');
			});

			it('should return empty string if value is undefined', () => {
				expect((component as any).formatTime(undefined as any)).toBe('');
			});

			it('should return HH:mm from HH:mm:ss format', () => {
				expect((component as any).formatTime('08:30:15')).toBe('08:30');
			});

			it('should return HH:mm if already in HH:mm format', () => {
				expect((component as any).formatTime('08:30')).toBe('08:30');
			});

			it('should return original value if format is invalid (no colon)', () => {
				expect((component as any).formatTime('0830')).toBe('0830');
			});

			it('should return original value if only one part exists after split', () => {
				expect((component as any).formatTime('invalid')).toBe('invalid');
			});
		});

		describe('setTimePickersEditability fixed attribute', () => {
			it('should set isWorkingDaysFixedAttribute to true when workingDays is fixed', () => {
				(component.store.isControlFixed as jest.Mock).mockReturnValue(true);

				component.setTimePickersEditability();

				expect(component.store.isControlFixed).toHaveBeenCalledWith('workingDays');
				expect(component.isWorkingDaysFixedAttribute).toBe(true);
			});

			it('should set isWorkingDaysFixedAttribute to false when workingDays is not fixed', () => {
				(component.store.isControlFixed as jest.Mock).mockReturnValue(false);

				component.setTimePickersEditability();

				expect(component.store.isControlFixed).toHaveBeenCalledWith('workingDays');
				expect(component.isWorkingDaysFixedAttribute).toBe(false);
			});
		});

		it('should delegate next-day calculation to WorkingDaysService for open rows', () => {
			const setNextDayByPickersSpy = jest.spyOn(workingDaysService, 'setNextDayByPickers');

			(component as any).checkOpeningHourToBeLowerThanCloseHour();

			expect(setNextDayByPickersSpy).toHaveBeenCalledTimes(2);
		});

		it('should set working days editability by main toggler', () => {
			const workingDays = component.addEditForm.get('workingDays') as FormArray;

			const monday = workingDays.controls[0];
			monday.get('open').setValue(true);
			component.setPickersAvailabilityByMainToggler(true);

			expect(monday.get('openingHour').disabled).toBe(true);
			expect(monday.get('closingHour').disabled).toBe(true);

			component.setPickersAvailabilityByMainToggler(false);

			expect(monday.get('openingHour').disabled).toBe(false);
			expect(monday.get('closingHour').disabled).toBe(false);
		});

		it('should set workingDays by main picker values', () => {
			const setNextDayByPickersSpy = jest.spyOn(workingDaysService, 'setNextDayByPickers');
			const workingDays = component.addEditForm.get('workingDays') as FormArray;

			const monday = workingDays.controls[0];
			monday.get('open').setValue(true);

			component.setOpenedWorkingDaysByMainPickerValues({
				openingHour: '12:00 AM',
				closingHour: '12:00 PM',
			});

			expect(setNextDayByPickersSpy).toHaveBeenCalled();
		});
	});
});
