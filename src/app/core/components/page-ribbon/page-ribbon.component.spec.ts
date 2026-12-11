import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PageRibbonComponent } from './page-ribbon.component';

jest.mock('src/environments/environment', () => ({
    environment: { ribbonActiveProfile: 'UAT' }
}));

describe('PageRibbonComponent', () => {
    let component: PageRibbonComponent;
    let fixture: ComponentFixture<PageRibbonComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PageRibbonComponent]
        }).compileComponents();

        fixture = TestBed.createComponent(PageRibbonComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should set ribbonEnv from environment on init', () => {
        expect(component.ribbonEnv).toBeUndefined();
        component.ngOnInit();
        expect(component.ribbonEnv).toBe('UAT');
    });
});
