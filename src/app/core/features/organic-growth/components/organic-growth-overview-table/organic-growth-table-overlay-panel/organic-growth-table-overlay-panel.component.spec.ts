import {ComponentFixture, TestBed} from '@angular/core/testing';
import {OrganicGrowthTableOverlayPanelComponent} from './organic-growth-table-overlay-panel.component';
import {DISCREPANCIES_DESCRIPTION} from 'app/shared/constants/location-management-messages.constants';

describe('OrganicGrowthTableOverlayPanelComponent', () => {
    let component: OrganicGrowthTableOverlayPanelComponent;
    let fixture: ComponentFixture<OrganicGrowthTableOverlayPanelComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [OrganicGrowthTableOverlayPanelComponent]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(OrganicGrowthTableOverlayPanelComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should have DISCREPANCIES_DESCRIPTION assigned correctly', () => {
        expect(component.DISCREPANCIES_DESCRIPTION).toBe(DISCREPANCIES_DESCRIPTION);
    });
});
