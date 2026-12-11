import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompanyManagementStatusComponent } from './company-management-status.component';

describe('CompanyManagementStatusComponent', () => {
  let component: CompanyManagementStatusComponent;
  let fixture: ComponentFixture<CompanyManagementStatusComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CompanyManagementStatusComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(CompanyManagementStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should expand panels', () => {
    component.expandedTabs = [false, false];

    component.togglePanels(true);

    const allPanelsExpanded = component.expandedTabs.every(tab => !!tab);
    expect(allPanelsExpanded).toBe(true);
  });
});
