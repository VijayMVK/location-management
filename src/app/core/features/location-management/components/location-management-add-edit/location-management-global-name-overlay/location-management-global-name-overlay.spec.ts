import {ComponentFixture, TestBed} from '@angular/core/testing';
import {LocationManagementGlobalNameOverlayComponent} from './location-management-global-name-overlay.component';

describe('LocationManagementGlobalNameOverlayComponent', () => {
    let component: LocationManagementGlobalNameOverlayComponent;
    let fixture: ComponentFixture<LocationManagementGlobalNameOverlayComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [LocationManagementGlobalNameOverlayComponent]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationManagementGlobalNameOverlayComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
