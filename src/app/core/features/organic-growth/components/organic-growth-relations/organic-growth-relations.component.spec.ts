import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganicGrowthRelationsComponent } from './organic-growth-relations.component';

describe('OrganicGrowthRelationsComponent', () => {
  let component: OrganicGrowthRelationsComponent;
  let fixture: ComponentFixture<OrganicGrowthRelationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrganicGrowthRelationsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrganicGrowthRelationsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('relations', {});
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
