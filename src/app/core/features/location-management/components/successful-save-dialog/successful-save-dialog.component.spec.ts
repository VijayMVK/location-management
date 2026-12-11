import { ComponentFixture, TestBed } from "@angular/core/testing";
import { SuccessfulSaveDialogComponent } from "./successful-save-dialog.component";
import { MAT_DIALOG_DATA } from "@angular/material/dialog";
import { ISuccessFullSaveDialogData } from "./successful-save-dialog.data";
import { provideHttpClientTesting } from "@angular/common/http/testing";
import { provideHttpClient } from "@angular/common/http";
import { LocationManagementPermissionsService } from 'app/core/features/location-management/services/location-management-permissions.service';
import { UserOptions } from "app/shared/models/user-selection.model";
import { USER_ROLE_TYPES } from "app/shared/constants/user-types.constants";

describe('SuccessfulSaveDialogComponent', () => {
    let component: SuccessfulSaveDialogComponent;
    let fixture: ComponentFixture<SuccessfulSaveDialogComponent>;
    let locationManagementPermissionsService: LocationManagementPermissionsService;

    const CONTRIBUTOR_ROLE: UserOptions = {
        label: 'Location Contributor',
        value: USER_ROLE_TYPES.LOCATION_CONTRIBUTOR
    };

    const MANAGER_ROLE: UserOptions = {
        label: 'Location Manager',
        value: USER_ROLE_TYPES.LOCATION_MANAGER
    };

    const SUPERVISOR_ROLE: UserOptions = {
        label: 'Location Supervisor',
        value: USER_ROLE_TYPES.LOCATION_SUPERVISOR
    };


    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [SuccessfulSaveDialogComponent],
            providers: [
                { provide: MAT_DIALOG_DATA, useValue: {} },
                provideHttpClient(),
                provideHttpClientTesting()
            ]
        }).compileComponents();
    });

    describe('General Tests', () => {
        beforeEach(() => {
            TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: {} });
            fixture = TestBed.createComponent(SuccessfulSaveDialogComponent);
            component = fixture.componentInstance;
        });

        it('Should create', () => {
            expect(component).toBeTruthy();
        });
    });

    describe('Form Is Invalid', () => {
        const INVALID_FORM_DATA_OBJECT: ISuccessFullSaveDialogData = {
            isFormValid: false,
        };

        beforeEach(() => {
            TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: INVALID_FORM_DATA_OBJECT });
            fixture = TestBed.createComponent(SuccessfulSaveDialogComponent);
            component = fixture.componentInstance;
        });

        it('formIsValid should have value', () => {
            expect(component.isFormValid).toBe(false);
        });

        it('action should be null when form is invalid', () => {
            component.ngOnInit();

            expect(component.action).toBeUndefined();
        });
    });

    describe('Form Is Valid', () => {
        const VALID_FORM_DATA_OBJECT: ISuccessFullSaveDialogData = {
            isFormValid: true,
        };
        beforeEach(() => {
            TestBed.overrideProvider(MAT_DIALOG_DATA, { useValue: VALID_FORM_DATA_OBJECT });
            fixture = TestBed.createComponent(SuccessfulSaveDialogComponent);
            component = fixture.componentInstance;
            locationManagementPermissionsService = TestBed.inject(LocationManagementPermissionsService);
        });

        it('formIsValid should have value', () => {
            expect(component.isFormValid).toBe(true);
        });

        it('mostPermissiveRole should be fetched when form is valid', () => {
            const mostPermissiveRoleAvailableSpy: jest.SpyInstance = jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable');

            component.ngOnInit();

            expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();
        });

        it('action should be submit for approval when user is contributor', () => {
            const mostPermissiveRoleAvailableSpy: jest.SpyInstance = jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue(CONTRIBUTOR_ROLE);

            component.ngOnInit();

            expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();
            expect(component.action).toEqual(component.SUBMIT_FOR_APPROVAL_ACTION);
        });

        it('action should be approve when user is manager', () => {
            const mostPermissiveRoleAvailableSpy: jest.SpyInstance = jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue(MANAGER_ROLE);

            component.ngOnInit();

            expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();
            expect(component.action).toEqual(component.APPROVE_ACTION);
        });

        it('action should be approve when user is supervisor', () => {
            const mostPermissiveRoleAvailableSpy: jest.SpyInstance = jest.spyOn(locationManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue(SUPERVISOR_ROLE);

            component.ngOnInit();

            expect(mostPermissiveRoleAvailableSpy).toHaveBeenCalled();
            expect(component.action).toEqual(component.APPROVE_ACTION);
        });
    });
});