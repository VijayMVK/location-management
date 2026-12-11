import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReopenConfirmationDialogComponent } from './reopen-confirmation-dialog.component';
import {FaIconLibrary, FontAwesomeModule} from '@fortawesome/angular-fontawesome';
import {faBan, faCheck} from '@fortawesome/free-solid-svg-icons';

describe('ReopenConfirmationDialogComponent', () => {
    let component: ReopenConfirmationDialogComponent;
    let fixture: ComponentFixture<ReopenConfirmationDialogComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ReopenConfirmationDialogComponent, FontAwesomeModule]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faBan);
        library.addIcons(faCheck);

        fixture = TestBed.createComponent(ReopenConfirmationDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });
});
