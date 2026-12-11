import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganicGrowthReasonsListComponent } from './organic-growth-reasons-list.component';
import { IReason } from 'app/shared/models/organic-growth-general-info.model';
import { ReasonDirection } from 'app/shared/enums/organic-growth-reason-direction.enum';

describe('OrganicGrowthReasonsListComponent', () => {
  let component: OrganicGrowthReasonsListComponent;
  let fixture: ComponentFixture<OrganicGrowthReasonsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrganicGrowthReasonsListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrganicGrowthReasonsListComponent);
    fixture.componentRef.setInput('reasons', []);
    fixture.componentRef.setInput('direction', ReasonDirection.COUNTRY);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should select', () => {
    const emitSpy: jest.SpyInstance = jest.spyOn(component.reasonSelect,'emit');
    const reason: IReason = {id: 1, adjustmentReasonCode: 'code', adjustmentReasonDescription: 'desc', direction: ReasonDirection.GROUP};

    component.onSelect(reason);

    expect(emitSpy).toHaveBeenCalledWith(reason);
  });

  it('should display direction label from input', () => {
    fixture.componentRef.setInput('direction', ReasonDirection.COUNTRY);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(ReasonDirection.COUNTRY);
  });
});
