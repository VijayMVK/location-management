import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxConfigurationSaveRuleDialogComponent } from './pax-configuration-save-rule-dialog.component';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { PaxPermissionsService } from 'app/core/features/pax/services/pax-permissions.service';
import { PaxConfigurationService } from '../../../../services/pax-configuration.service';
import { HelperService } from 'app/core/services/helper.service';
import { AlertService } from 'app/core/services/alert.service';
import { ChangeDetectorRef, NO_ERRORS_SCHEMA } from '@angular/core';
import { DatePipe } from '@angular/common';
import { USER_ROLE_TYPES } from 'app/shared/constants/user-types.constants';
import { of, Subject, throwError } from 'rxjs';
import { CalendarModule } from 'primeng/calendar';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonModule } from '@angular/material/button';
import { IVersion } from 'app/shared/models/version.model';
import { IPaxConfigurationSelection } from 'app/shared/models/pax-configuration-selection.model';
import { PaxLowerYearPipe } from 'app/shared/pipes/pax-lower-year.pipe';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { PaxOverviewParamsService } from 'app/core/features/pax/services/pax-overview-params.service';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faBan, faExclamation, faSave } from '@fortawesome/free-solid-svg-icons';

describe('PaxConfigurationSaveRuleDialogComponent', () => {
    let component: PaxConfigurationSaveRuleDialogComponent;
    let fixture: ComponentFixture<PaxConfigurationSaveRuleDialogComponent>;
    let dialogRefMock: MatDialogRef<PaxConfigurationSaveRuleDialogComponent>;
    let paxConfigServiceMock: any;
    let helperServiceMock: any;
    let changeDetectorRefMock: ChangeDetectorRef;
    let alertServiceMock: any;

    beforeEach(async () => {
        dialogRefMock = { close: jest.fn() } as any;
        alertServiceMock = { error: jest.fn() };
        paxConfigServiceMock = { saveVersion: jest.fn() };
        helperServiceMock = {
            detectChanges: jest.fn(),
            sort: jest.fn().mockReturnValue('id,desc'),
            gridHasHorizontalScrollbar: jest.fn(),
            gridHasVerticalScrollbar: jest.fn()
        };
        changeDetectorRefMock = {} as any;

        await TestBed.configureTestingModule({
            imports: [PaxConfigurationSaveRuleDialogComponent, PaxLowerYearPipe, CalendarModule, MatDialogModule, MatCheckboxModule, MatTooltipModule, MatButtonModule, FontAwesomeModule],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                provideHttpClient(),
                provideHttpClientTesting(),
                DatePipe,
                { provide: MAT_DIALOG_DATA, useValue: {} },
                { provide: MatDialogRef, useValue: dialogRefMock },
                PaxOverviewParamsService,
                PaxPermissionsService,
                { provide: PaxConfigurationService, useValue: paxConfigServiceMock },
                { provide: HelperService, useValue: helperServiceMock },
                { provide: AlertService, useValue: alertServiceMock },
                { provide: ChangeDetectorRef, useValue: changeDetectorRefMock }
            ]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faBan, faSave, faExclamation);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(PaxConfigurationSaveRuleDialogComponent);
        component = fixture.componentInstance;
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should compute version number correctly', () => {
        component.isNewRule = false;
        component.version = { name: '1_v1' } as IVersion;
        component.computeVersionNumber();
        expect(component.currentVersionNumber).toBe(1);
        expect(component.incrementedVersionNumber).toBe(2);
    });

    it('should create new rule name when creating a new rule', () => {
        component.incrementedVersionNumber = 1;
        component.isNewRule = true;
        component.configuration = { operation: { name: 'TestOperation' } } as IPaxConfigurationSelection;
        const newName = component.createNewRuleName();
        expect(newName).toBe('TestOperation_v1');
    });

    it('should update the model correctly', () => {
        const mockDate = new Date();
        const mockDatepicker = { close: jest.fn() } as any;
        component.updateModel(mockDate, mockDatepicker);
        expect(component.startDate).toBe(mockDate);
        expect(mockDatepicker.close).toHaveBeenCalled();
    });

    it('should save rule', () => {
        component.isNewRule = false;
        component.currentVersionNumber = 1;
        component.incrementedVersionNumber = 1;
        component.version = { id: 1, name: 'v1_0', startDate: '2024-01-01' } as any;
        component.startDate = new Date();
        component.granularity = 'MONTHLY';
        component.aggregation = 'STORE';
        component.changedAggregations = [];
        component.configuration = { subregion: { id: 1 }, country: { id: 1 } } as any;

        paxConfigServiceMock.saveVersion.mockReturnValue(of({}));

        component.save();

        expect(paxConfigServiceMock.saveVersion).toHaveBeenCalled();
        expect(dialogRefMock.close).toHaveBeenCalledWith(true);
    });

    describe('save() spam protection', () => {
        beforeEach(() => {
            component.isNewRule = true;
            component.incrementedVersionNumber = 1;
            component.startDate = new Date('2016-01-01');
            component.changedAggregations = [];
            component.configuration = { subregion: { id: 9 }, country: { id: 41 }, company: { id: 1110, name: 'Company' } } as any;
        });

        it('should call saveVersion only once when save is clicked multiple times while a request is pending', () => {
            const pending$ = new Subject<any>();
            paxConfigServiceMock.saveVersion.mockReturnValue(pending$.asObservable());

            component.save();
            component.save();
            component.save();

            expect(component.isSaving).toBe(true);
            expect(paxConfigServiceMock.saveVersion).toHaveBeenCalledTimes(1);

            pending$.next({});
            pending$.complete();

            expect(dialogRefMock.close).toHaveBeenCalledTimes(1);
            expect(dialogRefMock.close).toHaveBeenCalledWith(true);
        });

        it('should show an error alert and allow saving again after the request fails', () => {
            paxConfigServiceMock.saveVersion.mockReturnValueOnce(throwError(() => new Error('fail')));

            component.save();

            expect(alertServiceMock.error).toHaveBeenCalledWith('An error occurred while saving the pax configuration version.');
            expect(component.isSaving).toBe(false);
            expect(dialogRefMock.close).not.toHaveBeenCalled();

            paxConfigServiceMock.saveVersion.mockReturnValueOnce(of({}));
            component.save();

            expect(paxConfigServiceMock.saveVersion).toHaveBeenCalledTimes(2);
            expect(dialogRefMock.close).toHaveBeenCalledWith(true);
        });

        it('should disable the Save button while saving', () => {
            fixture.detectChanges();
            component.isSaving = true;
            fixture.detectChanges();

            const saveButton: HTMLButtonElement = fixture.nativeElement.querySelector('[mat-dialog-actions] button[color="primary"]');
            expect(saveButton.disabled).toBe(true);
        });
    });

    it('should return the correct min date for new rule', () => {
        component.isNewRule = true;
        const minDate = component.getMinDate();
        expect(minDate).toBeUndefined();
    });

    it('should return the correct min date for existing rule with supervisor role', () => {
        component.isNewRule = false;
        jest.spyOn(component.paxPermissionService, 'getMostPermissiveRoleAvailable').mockReturnValueOnce({ value: USER_ROLE_TYPES.PAX_SUPERVISOR });
        component.previousVersion = { startDate: '2024-01-01' } as any;
        const minDate = component.getMinDate();
        expect(minDate).toBeInstanceOf(Date);
    });

    it('should handle selection change correctly', () => {
        const mockDate = new Date();
        component.startDate = mockDate;
        component.version = { startDate: '2024-01-01' } as any;
        jest.spyOn(component.paxPermissionService, 'getMostPermissiveRoleAvailable').mockReturnValueOnce({ value: USER_ROLE_TYPES.PAX_SUPERVISOR });

        component.onSelectionChange();

        expect(component.historicalAggregation).toBe(false);
        expect(component.displayedVersionNumber).toBe(component.incrementedVersionNumber);
    });

    it('should check if the current year is the lowest year', () => {
        const mockMinDate = new Date('2025-05-01');
        jest.spyOn(component, 'getMinDate').mockReturnValue(mockMinDate);
        const calendarMock = { currentYear: 2025 } as any;
        const isLowestYear = component.isLowestYear(calendarMock);
        expect(isLowestYear).toBe(true);
    });

    it('should return undefined minDate for new rule', () => {
        component.isNewRule = true;
        expect(component.getMinDate()).toBeUndefined();
    });

    it('should return minDate for supervisor role', () => {
        component.isNewRule = false;
        component.previousVersion = { startDate: '2024-01-01' } as any;
        jest.spyOn(component.paxPermissionService, 'getMostPermissiveRoleAvailable').mockReturnValueOnce({ value: USER_ROLE_TYPES.PAX_SUPERVISOR });

        const minDate = component.getMinDate();
        expect(minDate).toBeInstanceOf(Date);
    });

    it('should handle onSelectionChange() where selected startDate is before version startDate', () => {
        const mockDate = new Date('2023-01-01');
        component.startDate = mockDate;
        component.version = { startDate: '2024-01-01' } as any;
        component.currentVersionNumber = 1;
        component.incrementedVersionNumber = 2;
        const spy = jest.spyOn((component as any).helperService, 'detectChanges');

        component.onSelectionChange();

        expect(component.historicalAggregation).toBe(true);
        expect(component.displayedVersionNumber).toBe(1);
        expect(spy).toHaveBeenCalled();
    });

    it('should handle onSelectionChange() for supervisor role', () => {
        const mockDate = new Date('2025-01-01');
        component.startDate = mockDate;
        component.version = { startDate: '2024-01-01' } as any;
        component.currentVersionNumber = 1;
        component.incrementedVersionNumber = 2;
        jest.spyOn(component.paxPermissionService, 'getMostPermissiveRoleAvailable').mockReturnValueOnce({ value: USER_ROLE_TYPES.PAX_SUPERVISOR });
        const spy = jest.spyOn((component as any).helperService, 'detectChanges');

        component.onSelectionChange();

        expect(component.historicalAggregation).toBe(false);
        expect(component.displayedVersionNumber).toBe(2);
        expect(spy).toHaveBeenCalled();
    });

    it('should handle onSelectionChange() for non-supervisor role', () => {
        const mockDate = new Date('2025-01-01');
        component.startDate = mockDate;
        component.version = { startDate: '2024-01-01' } as any;
        component.currentVersionNumber = 1;
        component.incrementedVersionNumber = 2;
        jest.spyOn(component.paxPermissionService, 'getMostPermissiveRoleAvailable').mockReturnValueOnce({ value: 'PAX_VIEWER' });
        const spy = jest.spyOn((component as any).helperService, 'detectChanges');

        component.onSelectionChange();

        expect(component.displayedVersionNumber).toBe(2);
        expect(spy).toHaveBeenCalled();
    });

    it('should return false in isLowestYear when minDate is undefined', () => {
        component.minDate = undefined;
        component.version = { startDate: new Date('2024-01-01') };
        const calendar = { currentYear: 2025 } as any;
        expect(component.isLowestYear(calendar)).toBe(false);
    });

    it('should return false in isLowestYear when getMinDate is undefined', () => {
        component.getMinDate = jest.fn().mockReturnValue(false);
        const calendar = { currentYear: 2025 } as any;
        expect(component.isLowestYear(calendar)).toBe(false);
    });

    it('should return minimum date by actual version', () => {
        const mockDate = new Date('2023-01-01');
        component['version'] = { startDate: mockDate } as any;
        const result = (component as any).getMinDateByActualVersion();
        expect(result).toEqual(mockDate);
    });

    it('should return the startDate from the actual version when user is PAX_SUPERVISOR and no previous version exists', () => {
        const mockStartDate = new Date('2024-01-01');
        component.isNewRule = false;
        component.version = { startDate: mockStartDate } as any;
        component.previousVersion = null;
        const mockRole = { value: 'ROLE_LM_PAX_SUPERVISOR' };
        jest.spyOn(component.paxPermissionService, 'getMostPermissiveRoleAvailable').mockReturnValueOnce(mockRole);
        const result = component.getMinDate();
        expect(result.getTime()).toEqual(mockStartDate.getTime());
    });

    it('should return new rule name with country name and incremented version number', () => {
        component['configuration'] = { country: { name: 'Germany' } } as any;
        component['incrementedVersionNumber'] = 3;
        const result = component.createNewRuleName();
        expect(result).toBe('Germany_v3');
    });
});
