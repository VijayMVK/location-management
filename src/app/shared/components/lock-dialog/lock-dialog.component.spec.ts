import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { LockDialog } from './lock-dialog.component';
import { MatButtonModule } from '@angular/material/button';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('LockDialog', () => {
    let component: LockDialog;
    let fixture: ComponentFixture<LockDialog>;
    let mockData: {message: string};

    beforeEach(async () => {
        mockData = { message: 'Test message' };

        await TestBed.configureTestingModule({
            imports: [LockDialog, MatDialogModule, MatButtonModule, FontAwesomeModule],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: MAT_DIALOG_DATA, useValue: mockData }
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faCheck);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LockDialog);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize message from data', () => {
        expect(component.message).toBe('Test message');
    });
});
