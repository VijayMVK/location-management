import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OperationConfirmationDialogComponent } from './operation-confirmation-dialog.component';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faBan, faCheck } from '@fortawesome/free-solid-svg-icons';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('OperationConfirmationDialogComponent', () => {
    let component: OperationConfirmationDialogComponent;
    let fixture: ComponentFixture<OperationConfirmationDialogComponent>;

    const baseData = {
        row: { globalCode: 'GS001', globalName: 'Global Shop' },
        isIncludeAction: true
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            schemas: [NO_ERRORS_SCHEMA],
            imports: [OperationConfirmationDialogComponent, MatDialogModule, FontAwesomeModule],
            providers: [
                { provide: MAT_DIALOG_DATA, useValue: baseData }
            ]
        }).compileComponents();

        const faLibrary = TestBed.inject(FaIconLibrary);
        faLibrary.addIcons(faBan, faCheck);

        fixture = TestBed.createComponent(OperationConfirmationDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should have confirm checkbox required (invalid by default)', () => {
        expect(component.form.invalid).toBe(true);
        component?.form?.get('confirm')?.setValue(true);
        expect(component.form.valid).toBe(true);
    });

    it('should render inclusion title and message when isIncludeAction=true', () => {
        const titleEl: HTMLElement = fixture.nativeElement.querySelector('h1');
        expect(titleEl?.textContent?.trim()).toContain('Operation  Inclusion  Confirmation');
        const p: HTMLElement = fixture.nativeElement.querySelector('mat-dialog-content p');
        expect(p.textContent).toContain('GS001 - Global Shop');
        expect(p.textContent).toContain(' You are about to Include the operation GS001 - Global Shop in the organic growth data. Are you sure you want to proceed? ');
    });
});


