import { TestBed } from '@angular/core/testing';
import { BulkCloseWarningDialogComponent } from './bulk-close-warning-dialog.component';
import { MatDialogModule } from '@angular/material/dialog';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { faBan, faCheck } from '@fortawesome/free-solid-svg-icons';

describe('BulkCloseWarningDialogComponent', () => {
    let component: BulkCloseWarningDialogComponent;

    beforeEach(() => {
        TestBed.configureTestingModule({
            schemas: [NO_ERRORS_SCHEMA],
            imports: [BulkCloseWarningDialogComponent, MatDialogModule, FontAwesomeModule],
        });
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faBan);
        library.addIcons(faCheck);
        component = TestBed.createComponent(BulkCloseWarningDialogComponent).componentInstance;
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });
});
