import { TestBed, ComponentFixture } from '@angular/core/testing';
import { MatDialogModule } from '@angular/material/dialog';
import { SaveConfirmationDialogComponent } from './save-confirmation-dialog.component';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { MatButtonModule } from '@angular/material/button';
import { faBan, faCheck } from '@fortawesome/free-solid-svg-icons';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('SaveConfirmationDialogComponent', () => {
    let component: SaveConfirmationDialogComponent;
    let fixture: ComponentFixture<SaveConfirmationDialogComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [SaveConfirmationDialogComponent, FontAwesomeModule, MatDialogModule, MatButtonModule],
            schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faBan, faCheck);
        fixture = TestBed.createComponent(SaveConfirmationDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

});
