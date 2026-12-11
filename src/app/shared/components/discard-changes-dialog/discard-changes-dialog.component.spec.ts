import {ComponentFixture, TestBed} from '@angular/core/testing';
import {DiscardChangesDialogComponent} from './discard-changes-dialog.component';
import {NO_ERRORS_SCHEMA} from '@angular/core';
import { faBan, faCheck } from '@fortawesome/free-solid-svg-icons';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';

describe('DiscardChangesDialogComponent', () => {
    let component: DiscardChangesDialogComponent;
    let fixture: ComponentFixture<DiscardChangesDialogComponent>;

    beforeEach(() => {

        TestBed.configureTestingModule({
            schemas: [NO_ERRORS_SCHEMA],
            imports: [DiscardChangesDialogComponent, MatDialogModule, MatButtonModule, FontAwesomeModule]
        }).compileComponents();
    });

    beforeEach(() => {
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faBan, faCheck);

        fixture = TestBed.createComponent(DiscardChangesDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });
});
