import { ChangeDetectorRef, ErrorHandler } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNgLibraryConfig } from '@avolta-ag/ng-library/providers';
import { LocationWorkingDay } from '../../../models';
import { WeekTimeSettingComponent } from './week-time-setting.component';

describe('WeekTimeSettingComponent', () => {
	let fixture: ComponentFixture<WeekTimeSettingComponent>;
	let component: WeekTimeSettingComponent;
	let handleError: jest.SpyInstance;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [WeekTimeSettingComponent],
			providers: [provideNgLibraryConfig({ theme: 'purple', inputVariant: 'solid' })],
		}).compileComponents();

		handleError = jest.spyOn(TestBed.inject(ErrorHandler), 'handleError');
		fixture = TestBed.createComponent(WeekTimeSettingComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	afterEach(() => {
		handleError.mockRestore();
	});

	it('disables unified time inputs initially without reporting Angular errors', () => {
		expect(component.unifiedFromTime.disabled).toBe(true);
		expect(component.unifiedToTime.disabled).toBe(true);
		expect(handleError).not.toHaveBeenCalled();
	});

	it.each(['fromTime', 'toTime'] as const)(
		'requires %s for an open day and emits an empty time instead of midnight when cleared',
		field => {
			const scheduleChange = jest.fn();
			component.workingDaysChange.subscribe(scheduleChange);
			const monday = component.rows[0];
			monday[field].setValue(null);

			expect(monday[field].hasError('required')).toBe(true);
			expect(scheduleChange).toHaveBeenLastCalledWith(
				expect.arrayContaining([
					expect.objectContaining({
						workingDay: 'Monday',
						[field === 'fromTime' ? 'openingHour' : 'closingHour']: '',
						nextDay: false,
					}),
				]),
			);
			monday.open.setValue(false);
			expect(monday[field].disabled).toBe(true);
			monday.open.setValue(true);
			expect(monday[field].hasError('required')).toBe(true);
			monday[field].setValue(new Date('2026-11-05T00:00:00Z'));
			expect(monday[field].valid).toBe(true);
			expect(scheduleChange).toHaveBeenLastCalledWith(
				expect.arrayContaining([
					expect.objectContaining({
						workingDay: 'Monday',
						[field === 'fromTime' ? 'openingHour' : 'closingHour']: '00:00:00',
					}),
				]),
			);
		},
	);

	it('shows a decorative calendar icon beside each daily time picker', () => {
		const icons = fixture.nativeElement.querySelectorAll('.week-time-setting__calendar-icon');

		expect(icons).toHaveLength(14);
		for (const icon of icons) {
			expect(icon.getAttribute('aria-hidden')).toBe('true');
		}
	});

	it('defaults an empty saved schedule to daily business hours while 24/7 keeps the editor disabled', () => {
		const scheduleChange = jest.fn();
		component.workingDaysChange.subscribe(scheduleChange);
		fixture.componentRef.setInput('locationWorkingDays', []);
		fixture.componentRef.setInput('disabled', true);
		fixture.detectChanges();

		expect(scheduleChange).toHaveBeenLastCalledWith(
			component.rows.map((row, index) => ({
				workingDay: row.dayName,
				open: index < 5,
				openingHour: '09:00:00',
				closingHour: '17:00:00',
				nextDay: false,
			})),
		);
		for (const [index, row] of component.rows.entries()) {
			expect(row.open.disabled).toBe(true);
			expect(row.fromTime.disabled).toBe(true);
			expect(row.toTime.disabled).toBe(true);
			expect(row.fromTime.value?.getUTCHours()).toBe(9);
			expect(row.toTime.value?.getUTCHours()).toBe(17);
			expect(row.open.value).toBe(index < 5);
		}
		fixture.componentRef.setInput('disabled', false);
		fixture.detectChanges();
		expect(component.rows[0].fromTime.enabled).toBe(true);
		expect(component.rows[5].fromTime.disabled).toBe(true);
	});

	it('initializes closed weekends with business hours and retains them when opened', () => {
		for (const row of component.rows.slice(5)) {
			expect(row.open.value).toBe(false);
			expect(row.fromTime.value?.getUTCHours()).toBe(9);
			expect(row.toTime.value?.getUTCHours()).toBe(17);
			expect(row.fromTime.disabled).toBe(true);
			row.open.setValue(true);
			expect(row.fromTime.enabled).toBe(true);
			expect(row.toTime.enabled).toBe(true);
			expect(row.fromTime.value?.getUTCHours()).toBe(9);
			expect(row.toTime.value?.getUTCHours()).toBe(17);
		}
	});

	it('preserves a nonempty saved schedule instead of applying weekday defaults', () => {
		fixture.componentRef.setInput('locationWorkingDays', [{
			workingDay: 'Saturday',
			open: true,
			openingHour: '22:00:00',
			closingHour: '02:00:00',
			nextDay: true,
		}]);
		fixture.componentRef.setInput('disabled', true);
		fixture.detectChanges();

		expect(component.rows[0].open.value).toBe(false);
		expect(component.rows[0].fromTime.value).toBeNull();
		expect(component.rows[5].open.value).toBe(true);
		expect(component.rows[5].fromTime.value?.getUTCHours()).toBe(22);
		expect(component.rows[5].toTime.value?.getUTCHours()).toBe(2);
		expect(component.rows[5].nextDay).toBe(true);
	});

	it('updates the datepicker availability when unified hours change without reporting Angular errors', () => {
		component.unifiedHoursControl.setValue(true);
		fixture.detectChanges();

		expect(component.unifiedFromTime.enabled).toBe(true);
		expect(component.unifiedToTime.enabled).toBe(true);

		component.unifiedHoursControl.setValue(false);
		fixture.detectChanges();

		expect(component.unifiedFromTime.disabled).toBe(true);
		expect(component.unifiedToTime.disabled).toBe(true);
		expect(handleError).not.toHaveBeenCalled();
	});

	it('shows the next-day icon when an open day closes after midnight', () => {
		const wednesday = component.rows.find(row => row.dayName === 'Wednesday');
		const scheduleChange = jest.fn();
		component.workingDaysChange.subscribe(scheduleChange);
		expect(wednesday).toBeDefined();
		wednesday!.open.setValue(true);
		wednesday!.fromTime.setValue(new Date('2026-11-05T22:00:00Z'));
		wednesday!.toTime.setValue(new Date('2026-11-05T02:00:00Z'));
		fixture.debugElement.query(By.css('av-grid')).injector.get(ChangeDetectorRef).markForCheck();
		fixture.detectChanges();

		expect(wednesday!.nextDay).toBe(true);
		expect(fixture.nativeElement.querySelector('.week-time-setting__overnight-icon')).not.toBeNull();
		expect(scheduleChange).toHaveBeenLastCalledWith(
			expect.arrayContaining([
				expect.objectContaining({
					workingDay: 'Wednesday',
					openingHour: '22:00:00',
					closingHour: '02:00:00',
					nextDay: true,
				}),
			]),
		);
	});

	it('keeps day toggles editable while unified hours locks the daily time pickers', () => {
		component.unifiedHoursControl.setValue(true);
		fixture.detectChanges();

		for (const row of component.rows) {
			expect(row.open.enabled).toBe(true);
			expect(row.fromTime.disabled).toBe(true);
			expect(row.toTime.disabled).toBe(true);
		}
		const grid = fixture.nativeElement.querySelector('.week-time-setting__grid-container');
		expect(grid.classList.contains('week-time-setting__grid-container--disabled')).toBe(false);
		expect(grid.getAttribute('aria-disabled')).toBe('false');
	});

	it('applies draft hours only on confirmation to all days while preserving closed days', () => {
		let schedule: LocationWorkingDay[] = [];
		component.workingDaysChange.subscribe(value => (schedule = value));
		component.startUnifyingHours();
		component.unifiedFromTime.setValue(new Date('2026-11-05T22:00:00Z'));
		component.unifiedToTime.setValue(new Date('2026-11-05T02:00:00Z'));
		fixture.detectChanges();

		expect(schedule).toEqual([]);
		expect(component.rows[0].fromTime.value?.getUTCHours()).toBe(9);
		expect(component.totalWeeklyMinutes()).toBe(2400);
		const saturday = component.rows[5];
		saturday.open.setValue(true);
		fixture.detectChanges();
		expect(schedule[5].openingHour).toBe('09:00:00');

		component.confirmUnifiedHours();
		fixture.detectChanges();

		expect(schedule.filter(day => day.open)).toHaveLength(6);
		for (const day of schedule.filter(day => day.open)) {
			expect(day).toEqual(expect.objectContaining({
				openingHour: '22:00:00', closingHour: '02:00:00', nextDay: true,
			}));
		}
		expect(schedule[6]).toEqual(expect.objectContaining({
			open: false, openingHour: '22:00:00', closingHour: '02:00:00', nextDay: false,
		}));
		expect(component.rows[6].fromTime.value?.getUTCHours()).toBe(22);
		expect(component.rows[6].toTime.value?.getUTCHours()).toBe(2);
		expect(component.rows[6].fromTime.disabled).toBe(true);
		expect(component.rows[6].toTime.disabled).toBe(true);
		expect(component.totalWeeklyMinutes()).toBe(1440);
		expect(component.unifiedHoursEnabled()).toBe(false);
		expect(saturday.fromTime.enabled).toBe(true);
		expect(saturday.toTime.enabled).toBe(true);
	});

	it('cancels the unified draft without changing or emitting any schedule data', () => {
		const scheduleChange = jest.fn();
		component.workingDaysChange.subscribe(scheduleChange);
		const originalTimes = component.rows.map(row => [row.fromTime.value, row.toTime.value]);
		component.startUnifyingHours();
		component.unifiedFromTime.setValue(new Date('2026-11-05T10:00:00Z'));
		component.cancelUnifiedHours();
		fixture.detectChanges();

		expect(component.rows.map(row => [row.fromTime.value, row.toTime.value])).toEqual(originalTimes);
		expect(scheduleChange).not.toHaveBeenCalled();
		expect(component.unifiedHoursEnabled()).toBe(false);
		expect(component.rows[0].fromTime.enabled).toBe(true);
		expect(component.rows[0].toTime.enabled).toBe(true);
		expect(component.rows[5].fromTime.disabled).toBe(true);
		expect(component.rows[5].open.enabled).toBe(true);
		component.startUnifyingHours();
		expect(component.unifiedFromTime.value?.getUTCHours()).toBe(9);
	});

	it('switches between Unify Hours and the draft controls through the buttons', () => {
		const findButton = (label: string): HTMLButtonElement => {
			const hosts = Array.from(fixture.nativeElement.querySelectorAll('av-button')) as HTMLElement[];
			return hosts.find(host => host.textContent?.trim() === label)!.querySelector('button')!;
		};
		expect(fixture.nativeElement.querySelectorAll('.week-time-setting__unified-hours av-form-field')).toHaveLength(0);
		findButton('Unify Hours').click();
		fixture.detectChanges();
		expect(component.unifiedHoursEnabled()).toBe(true);
		expect(fixture.nativeElement.querySelectorAll('.week-time-setting__unified-hours av-form-field')).toHaveLength(2);
		findButton('Cancel').click();
		fixture.detectChanges();
		expect(findButton('Unify Hours')).toBeDefined();
		findButton('Unify Hours').click();
		fixture.detectChanges();
		component.unifiedToTime.setValue(null);
		fixture.detectChanges();
		expect(findButton('Confirm').disabled).toBe(true);
		component.unifiedToTime.setValue(new Date('2026-11-05T18:00:00Z'));
		fixture.detectChanges();
		findButton('Confirm').click();
		fixture.detectChanges();
		expect(component.rows[0].toTime.value?.getUTCHours()).toBe(18);
		expect(findButton('Unify Hours')).toBeDefined();
	});

	it('disables the whole editor for 24/7 and restores only day toggles and unified pickers afterwards', () => {
		component.unifiedHoursControl.setValue(true);
		fixture.componentRef.setInput('disabled', true);
		fixture.detectChanges();

		expect(component.unifiedHoursControl.disabled).toBe(true);
		expect(component.unifiedFromTime.disabled).toBe(true);
		expect(component.unifiedToTime.disabled).toBe(true);
		for (const row of component.rows) {
			expect(row.open.disabled).toBe(true);
			expect(row.fromTime.disabled).toBe(true);
			expect(row.toTime.disabled).toBe(true);
		}
		fixture.componentRef.setInput('disabled', false);
		fixture.detectChanges();

		expect(component.unifiedFromTime.enabled).toBe(true);
		expect(component.unifiedToTime.enabled).toBe(true);
		for (const row of component.rows) {
			expect(row.open.enabled).toBe(true);
			expect(row.fromTime.disabled).toBe(true);
			expect(row.toTime.disabled).toBe(true);
		}
	});

	it('does not show the next-day icon when the closing time is later on the same day', () => {
		const wednesday = component.rows.find(row => row.dayName === 'Wednesday');
		expect(wednesday).toBeDefined();
		wednesday!.open.setValue(true);
		wednesday!.fromTime.setValue(new Date('2026-11-05T09:00:00Z'));
		wednesday!.toTime.setValue(new Date('2026-11-05T17:00:00Z'));
		fixture.detectChanges();

		expect(wednesday!.nextDay).toBe(false);
		expect(fixture.nativeElement.querySelector('.week-time-setting__overnight-icon')).toBeNull();
	});
});
