import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogModule } from '@angular/material/dialog';
import { LocationSizeIncludePaxDialogComponent } from './location-size-include-pax-dialog.component';
import { MatButtonModule } from '@angular/material/button';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faBan, faCheck } from '@fortawesome/free-solid-svg-icons';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('LocationSizeIncludePaxDialogComponent', () => {
    let component: LocationSizeIncludePaxDialogComponent;
    let fixture: ComponentFixture<LocationSizeIncludePaxDialogComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [LocationSizeIncludePaxDialogComponent, MatButtonModule, MatDialogModule, FontAwesomeModule],
            schemas: [NO_ERRORS_SCHEMA]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faBan, faCheck);

        fixture = TestBed.createComponent(LocationSizeIncludePaxDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
