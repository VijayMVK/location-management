import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationManagementActionsDialogComponent } from './location-management-actions-dialog.component';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { LOCATION_ACTIONS } from 'app/shared/constants/location-management-general.constants';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faBan, faSave } from '@fortawesome/free-solid-svg-icons';

describe('LocationManagementActionsDialogComponent', () => {
    let component: LocationManagementActionsDialogComponent;
    let fixture: ComponentFixture<LocationManagementActionsDialogComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [LocationManagementActionsDialogComponent, FormsModule, MatDialogModule, MatInputModule, NoopAnimationsModule, FontAwesomeModule],
            providers: [
                { provide: MAT_DIALOG_DATA, useValue: { actionType: LOCATION_ACTIONS.RETURN } }
            ],
            schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();

        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faBan, faSave);

        fixture = TestBed.createComponent(LocationManagementActionsDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should initialize with provided actionType', () => {
        expect(component.actionType).toBe(LOCATION_ACTIONS.RETURN);
    });


    it('isSubmitDisabled should return true if reason is empty', () => {
        component.reason = '';
        expect(component.isSubmitDisabled()).toBe(true);
        component.reason = '   ';
        expect(component.isSubmitDisabled()).toBe(true);
    });

    it('isSubmitDisabled should return false if reason is valid', () => {
        component.reason = 'Valid reason';
        expect(component.isSubmitDisabled()).toBe(false);
    });
});
